import 'package:http/http.dart' as http;

/// Browsers resolve names themselves and do not let a page replace the
/// resolver, so on the web this is just the normal client.
http.Client createSupabaseClient(String host) => http.Client();
