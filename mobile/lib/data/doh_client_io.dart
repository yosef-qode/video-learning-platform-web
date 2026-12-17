import 'dart:async';
import 'dart:convert';
import 'dart:developer' as developer;
import 'dart:io';

import 'package:http/http.dart' as http;
import 'package:http/io_client.dart';

/// Resolvers to try, in order. The first three are reached by IP, so they work
/// when the system resolver is the broken part; the last two are hostnames and
/// cover the case where only the Supabase host fails to resolve.
const List<String> _dohResolvers = <String>[
  'https://1.1.1.1/dns-query',
  'https://1.0.0.1/dns-query',
  'https://8.8.8.8/resolve',
  'https://cloudflare-dns.com/dns-query',
  'https://dns.google/resolve',
];

const Duration _dohTimeout = Duration(seconds: 10);
const Duration _connectTimeout = Duration(seconds: 20);
const Duration _addressTimeout = Duration(seconds: 8);
const Duration _requestTimeout = Duration(seconds: 90);

/// A client for Supabase that tries the normal resolver first and only steps in
/// when that lookup fails: then it asks a DNS-over-HTTPS resolver for the IPv4
/// and IPv6 addresses and connects to one of them while keeping the hostname for
/// TLS SNI and the Host header. Every other request behaves exactly as before.
http.Client createSupabaseClient(String host) {
  final HttpClient inner = HttpClient()
    ..connectionTimeout = _connectTimeout
    ..connectionFactory = (Uri uri, String? proxyHost, int? proxyPort) =>
        _connect(uri, host, proxyHost, proxyPort);
  return _TimeoutClient(IOClient(inner), _requestTimeout);
}

Future<ConnectionTask<Socket>> _connect(
  Uri uri,
  String supabaseHost,
  String? proxyHost,
  int? proxyPort,
) async {
  final String host = uri.host;
  final int port = uri.port != 0 ? uri.port : (uri.scheme == 'https' ? 443 : 80);
  final bool secure = uri.scheme == 'https';
  final List<String> failures = <String>[];

  final List<InternetAddress> addresses = <InternetAddress>[];
  try {
    addresses.addAll(await InternetAddress.lookup(host).timeout(_dohTimeout));
  } on SocketException catch (failure) {
    failures.add('system resolver: ${failure.message}');
    developer.log('system resolver failed for $host: ${failure.message}', name: 'doh');
  } on TimeoutException {
    failures.add('system resolver: timed out');
    developer.log('system resolver timed out for $host', name: 'doh');
  }

  if (addresses.isEmpty) {
    addresses.addAll(await _addressesOverDoh(host, failures));
  }
  if (addresses.isEmpty) {
    final String joined = _summarize(failures);
    final String tlsHint = _looksLikeTlsProblem(failures)
        ? ' Every resolver failed during TLS, which usually means the VPN is inspecting HTTPS and its certificate is not trusted by the app.'
        : '';
    throw SocketException(
      'Failed host lookup: $host. DNS over HTTPS also failed: $joined.$tlsHint',
      osError: const OSError('no address associated with hostname', 7),
    );
  }

  Object? lastFailure;
  for (final InternetAddress address in addresses) {
    try {
      final Socket socket = await Socket.connect(address, port, timeout: _addressTimeout);
      if (!secure) {
        return ConnectionTask.fromSocket(Future<Socket>.value(socket), socket.destroy);
      }
      // SecureSocket.secure does the handshake against the hostname, so the
      // certificate and SNI still match the host even though we dialled an IP.
      final SecureSocket tls = await SecureSocket.secure(socket, host: host);
      developer.log('connected to $host via ${address.address}', name: 'doh');
      return ConnectionTask.fromSocket(Future<Socket>.value(tls), socket.destroy);
    } catch (failure) {
      lastFailure = failure;
      failures.add('${address.address}: ${_short(failure)}');
      developer.log('connect to ${address.address}:$port failed: $failure', name: 'doh');
    }
  }
  throw SocketException(
    'Failed to connect to $host. Tried ${addresses.map((InternetAddress a) => a.address).join(', ')}: ${failures.join('; ')}',
    osError: OSError('connection failed: $lastFailure', 7),
  );
}

/// Asks each resolver in turn for A and AAAA records and returns every address
/// it learns. Every attempt is logged with its outcome, and the failures come
/// back so the caller can put a real reason in front of the user.
Future<List<InternetAddress>> _addressesOverDoh(String host, List<String> failures) async {
  for (final String resolver in _dohResolvers) {
    final String label = Uri.parse(resolver).host;
    // A and AAAA in parallel, so a slow tunnel pays one round trip, not two.
    final List<_DohAnswer> answers = await Future.wait(<Future<_DohAnswer>>[
      _query(resolver, host, 'A'),
      _query(resolver, host, 'AAAA'),
    ]);
    final List<InternetAddress> found = <InternetAddress>[];
    bool answered = false;
    for (int index = 0; index < answers.length; index += 1) {
      final _DohAnswer answer = answers[index];
      final String type = index == 0 ? 'A' : 'AAAA';
      if (answer.error != null) {
        failures.add('$label $type: ${answer.error}');
        developer.log('DoH $label $type for $host failed: ${answer.error}', name: 'doh');
        continue;
      }
      answered = true;
      found.addAll(answer.addresses);
    }
    if (found.isNotEmpty) {
      developer.log('DoH $label resolved $host to ${found.map((InternetAddress a) => a.address).join(', ')}', name: 'doh');
      return found;
    }
    if (answered) {
      failures.add('$label: no A or AAAA record');
    }
  }
  return <InternetAddress>[];
}

Future<_DohAnswer> _query(String resolver, String host, String type) async {
  final HttpClient client = HttpClient()
    ..connectionTimeout = _dohTimeout
    ..findProxy = ((Uri _) => 'DIRECT')
    ..autoUncompress = true;
  try {
    final Uri uri = Uri.parse('$resolver?name=$host&type=$type');
    final HttpClientRequest request = await client.getUrl(uri).timeout(_dohTimeout);
    request.headers.set(HttpHeaders.acceptHeader, 'application/dns-json');
    request.headers.set(HttpHeaders.userAgentHeader, 'minhaj-app/0.1');
    request.followRedirects = true;
    final HttpClientResponse response = await request.close().timeout(_dohTimeout);
    final String body = await response.transform(utf8.decoder).join().timeout(_dohTimeout);
    if (response.statusCode != 200) {
      return _DohAnswer.error('HTTP ${response.statusCode}');
    }
    return _DohAnswer(_addressesIn(body));
  } on TimeoutException {
    return _DohAnswer.error('timed out');
  } catch (failure) {
    return _DohAnswer.error(_short(failure));
  } finally {
    client.close(force: true);
  }
}

List<InternetAddress> _addressesIn(String body) {
  final List<InternetAddress> addresses = <InternetAddress>[];
  try {
    final Object? decoded = jsonDecode(body);
    if (decoded is! Map<String, dynamic>) return addresses;
    final Object? answers = decoded['Answer'];
    if (answers is! List) return addresses;
    for (final Object? entry in answers) {
      if (entry is! Map<String, dynamic>) continue;
      final Object? data = entry['data'];
      if (data is! String) continue;
      final InternetAddress? address = InternetAddress.tryParse(data);
      if (address != null) addresses.add(address);
    }
  } catch (_) {
    return addresses;
  }
  return addresses;
}

/// Collapses the per-type attempts into one short line per resolver, so the
/// sentence a student sees stays readable on a phone.
String _summarize(List<String> failures) {
  final List<String> parts = <String>[];
  final Map<String, String> seen = <String, String>{};
  for (final String entry in failures) {
    final int split = entry.indexOf(':');
    if (split <= 0) {
      parts.add(entry);
      continue;
    }
    String label = entry.substring(0, split).trim();
    if (label.endsWith(' AAAA')) {
      label = label.substring(0, label.length - 5);
    } else if (label.endsWith(' A')) {
      label = label.substring(0, label.length - 2);
    }
    final String short = entry.substring(split + 1).trim();
    final String? previous = seen[label];
    if (previous == null) {
      seen[label] = short;
      parts.add('$label $short');
    } else if (previous != short) {
      parts[parts.indexOf('$label $previous')] = '$label $previous/$short';
      seen[label] = '$previous/$short';
    }
  }
  final String joined = parts.join(' · ');
  return joined.length <= 200 ? joined : '${joined.substring(0, 200)}…';
}

/// True when nothing failed for a network reason and everything failed while
/// setting up TLS, which points at HTTPS inspection rather than at DNS.
bool _looksLikeTlsProblem(List<String> failures) {
  if (failures.isEmpty) return false;
  final String all = failures.join(' ').toLowerCase();
  final bool tls = all.contains('handshake') || all.contains('certificate') || all.contains('tls');
  final bool network = all.contains('timed out') || all.contains('http 4') || all.contains('http 5');
  return tls && !network;
}

/// Keeps the reason short enough to show in a sentence on a phone.
String _short(Object failure) {
  final String text = failure.toString().toLowerCase();
  if (text.contains('connection refused')) return 'refused';
  if (text.contains('failed host lookup')) return 'no dns';
  if (text.contains('timed out') || text.contains('timeout')) return 'timeout';
  if (text.contains('handshake')) return 'tls handshake';
  if (text.contains('certificate')) return 'tls certificate';
  if (text.contains('network is unreachable') || text.contains('network unreachable')) return 'no route';
  final String plain = failure.toString().replaceAll('\n', ' ');
  return plain.length <= 40 ? plain : '${plain.substring(0, 40)}…';
}

class _DohAnswer {
  _DohAnswer(this.addresses) : error = null;
  _DohAnswer.error(this.error) : addresses = const <InternetAddress>[];

  final List<InternetAddress> addresses;
  final String? error;
}

/// Turns a stalled request into a timeout instead of a spinner that never stops,
/// so the screens can say what happened.
class _TimeoutClient extends http.BaseClient {
  _TimeoutClient(this._inner, this._timeout);

  final http.Client _inner;
  final Duration _timeout;

  @override
  Future<http.StreamedResponse> send(http.BaseRequest request) {
    return _inner.send(request).timeout(
          _timeout,
          onTimeout: () => throw TimeoutException(
            'Supabase did not answer within ${_timeout.inSeconds} seconds',
            _timeout,
          ),
        );
  }

  @override
  void close() => _inner.close();
}
