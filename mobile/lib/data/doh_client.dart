// The HTTP client handed to Supabase. On a device it can fall back to DNS over
// HTTPS when the system resolver cannot find the Supabase host; on the web the
// browser owns DNS, so it is a plain client there.
export 'doh_client_stub.dart' if (dart.library.io) 'doh_client_io.dart';
