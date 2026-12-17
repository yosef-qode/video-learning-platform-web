// ignore_for_file: avoid_print
// Diagnostic: prove the Supabase client still works when the system resolver
// cannot find the project host. Run it normally and then with a shim that makes
// getaddrinfo fail for the host (see the report):
//   SUPABASE_ANON_KEY=... TEST_EMAIL=... TEST_PASSWORD=... dart run tool/doh_check.dart
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;

import 'package:minhaj_mobile/data/doh_client.dart';

Future<void> main() async {
  final String url = Platform.environment['SUPABASE_URL'] ?? 'https://lkofvfsvejvxwddtkoec.supabase.co';
  final String key = Platform.environment['SUPABASE_ANON_KEY'] ?? '';
  final String email = Platform.environment['TEST_EMAIL'] ?? '';
  final String password = Platform.environment['TEST_PASSWORD'] ?? '';
  if (key.isEmpty || email.isEmpty || password.isEmpty) {
    stderr.writeln('set SUPABASE_ANON_KEY, TEST_EMAIL and TEST_PASSWORD');
    exit(2);
  }

  final String host = Uri.parse(url).host;
  final client = createSupabaseClient(host);
  int failures = 0;

  final Stopwatch signIn = Stopwatch()..start();
  try {
    final HttpClientResponseLike response = await _post(client, '$url/auth/v1/token?grant_type=password', key, email, password);
    signIn.stop();
    final bool ok = response.status == 200 && response.body.contains('access_token');
    print('sign in -> ${response.status} in ${signIn.elapsedMilliseconds} ms, token: $ok');
    if (!ok) {
      failures += 1;
      print('  body: ${response.body.length > 200 ? response.body.substring(0, 200) : response.body}');
    }
  } catch (failure) {
    signIn.stop();
    failures += 1;
    print('sign in failed after ${signIn.elapsedMilliseconds} ms: $failure');
  }

  final Stopwatch read = Stopwatch()..start();
  try {
    final HttpClientResponseLike response = await _get(client, '$url/rest/v1/courses?select=id&limit=1', key);
    read.stop();
    final bool ok = response.status == 200;
    print('read courses -> ${response.status} in ${read.elapsedMilliseconds} ms, ok: $ok');
    if (!ok) failures += 1;
  } catch (failure) {
    read.stop();
    failures += 1;
    print('read failed after ${read.elapsedMilliseconds} ms: $failure');
  }

  client.close();
  exitCode = failures == 0 ? 0 : 1;
}

class HttpClientResponseLike {
  HttpClientResponseLike(this.status, this.body);
  final int status;
  final String body;
}

Future<HttpClientResponseLike> _post(http.Client client, String url, String key, String email, String password) async {
  final http.Response response = await client
      .post(
        Uri.parse(url),
        headers: <String, String>{'apikey': key, 'Content-Type': 'application/json'},
        body: jsonEncode(<String, String>{'email': email, 'password': password}),
      )
      .timeout(const Duration(seconds: 60));
  return HttpClientResponseLike(response.statusCode, response.body);
}

Future<HttpClientResponseLike> _get(http.Client client, String url, String key) async {
  final http.Response response = await client
      .get(Uri.parse(url), headers: <String, String>{'apikey': key})
      .timeout(const Duration(seconds: 60));
  return HttpClientResponseLike(response.statusCode, response.body);
}
