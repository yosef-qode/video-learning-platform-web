/// Supabase connection. The anon key is the publishable key that already ships
/// in the web bundle; it is not a secret and RLS is what protects the data.
class Env {
  const Env._();

  static const String supabaseUrl = String.fromEnvironment(
    'SUPABASE_URL',
    defaultValue: 'https://lkofvfsvejvxwddtkoec.supabase.co',
  );

  static const String supabaseAnonKey = String.fromEnvironment(
    'SUPABASE_ANON_KEY',
    defaultValue: 'sb_publishable_Hi3194ZNOg0lVMURKWjihg_76Lz05ie',
  );
}
