import 'dart:async';
import 'dart:convert';
import 'dart:developer' as developer;
import 'dart:io';

import 'package:http/http.dart' as http;
import 'package:http/io_client.dart';

/// Resolvers queried by IP, so they work even when the system resolver is the
/// thing that is broken. Both answer the JSON DNS shape.
const List<String> _dohResolvers = <String>[
  'https://1.1.1.1/dns-query',
  'https://8.8.8.8/resolve',
];

const Duration _dohTimeout = Duration(seconds: 8);
const Duration _connectTimeout = Duration(seconds: 20);
const Duration _requestTimeout = Duration(seconds: 45);

/// A client for Supabase that tries the normal resolver first and only steps in
/// when that lookup fails: then it asks a DNS-over-HTTPS resolver for the IPv4
/// address and connects to that address while keeping the hostname for TLS SNI
/// and the Host header. Every other request behaves exactly as before.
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

  InternetAddress? address;
  try {
    final List<InternetAddress> found = await InternetAddress.lookup(host).timeout(_dohTimeout);
    if (found.isNotEmpty) address = found.first;
  } on SocketException catch (failure) {
    developer.log('system resolver failed for $host: ${failure.message}', name: 'doh');
  } on TimeoutException {
    developer.log('system resolver timed out for $host', name: 'doh');
  }

  if (address == null) {
    final String? viaDoh = await _resolveOverDoh(host);
    if (viaDoh == null) {
      throw SocketException(
        'Failed host lookup: $host (the system resolver and DNS over HTTPS both failed)',
        osError: const OSError('no address associated with hostname', 7),
      );
    }
    address = InternetAddress(viaDoh);
    developer.log('resolved $host to $viaDoh over DNS-over-HTTPS', name: 'doh');
  }

  final Socket socket = await Socket.connect(address, port, timeout: _connectTimeout);
  if (!secure) {
    return ConnectionTask.fromSocket(Future<Socket>.value(socket), socket.destroy);
  }
  // SecureSocket.secure does the handshake against the hostname, so the
  // certificate and SNI still match supabaseHost even though we dialled an IP.
  final SecureSocket tls = await SecureSocket.secure(socket, host: host);
  return ConnectionTask.fromSocket(Future<Socket>.value(tls), socket.destroy);
}

Future<String?> _resolveOverDoh(String host) async {
  for (final String resolver in _dohResolvers) {
    final HttpClient client = HttpClient()..connectionTimeout = _dohTimeout;
    try {
      final Uri uri = Uri.parse('$resolver?name=$host&type=A');
      final HttpClientRequest request = await client.getUrl(uri).timeout(_dohTimeout);
      request.headers.set(HttpHeaders.acceptHeader, 'application/dns-json');
      final HttpClientResponse response = await request.close().timeout(_dohTimeout);
      final String body = await response.transform(utf8.decoder).join().timeout(_dohTimeout);
      if (response.statusCode != 200) continue;
      final Object? decoded = jsonDecode(body);
      if (decoded is! Map<String, dynamic>) continue;
      final Object? answers = decoded['Answer'];
      if (answers is! List) continue;
      for (final Object? entry in answers) {
        if (entry is! Map<String, dynamic>) continue;
        if ((entry['type'] as num?)?.toInt() != 1) continue;
        final Object? data = entry['data'];
        if (data is String && InternetAddress.tryParse(data) != null) return data;
      }
    } catch (failure) {
      developer.log('DoH lookup through $resolver failed: $failure', name: 'doh');
    } finally {
      client.close(force: true);
    }
  }
  return null;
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
