import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import 'data/doh_client.dart';
import 'env.dart';
import 'screens/login_screen.dart';
import 'state/app_state.dart';
import 'theme/app_theme.dart';
import 'widgets/app_shell.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Supabase gets a client that falls back to DNS over HTTPS if the phone's
  // resolver cannot find the project host (some VPNs break it for apps while
  // the browser still works).
  await Supabase.initialize(
    url: Env.supabaseUrl,
    publishableKey: Env.supabaseAnonKey,
    httpClient: createSupabaseClient(Uri.parse(Env.supabaseUrl).host),
  );
  runApp(const MinhajApp());
}

class MinhajApp extends StatelessWidget {
  const MinhajApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'منهاج',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light(),
      locale: const Locale('ar'),
      supportedLocales: const <Locale>[Locale('ar')],
      localizationsDelegates: const <LocalizationsDelegate<dynamic>>[
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      builder: (BuildContext context, Widget? child) {
        return Directionality(textDirection: TextDirection.rtl, child: child ?? const SizedBox.shrink());
      },
      home: const RootGate(),
    );
  }
}

class RootGate extends StatefulWidget {
  const RootGate({super.key});

  @override
  State<RootGate> createState() => _RootGateState();
}

class _RootGateState extends State<RootGate> {
  @override
  void initState() {
    super.initState();
    AppState.instance.start();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: AppState.instance,
      builder: (BuildContext context, Widget? _) {
        final AppState state = AppState.instance;
        if (!state.isSignedIn) {
          return const LoginScreen();
        }
        if (state.status == LoadStatus.loading || state.status == LoadStatus.idle) {
          return const Scaffold(
            body: Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  Text('منهاج', style: TextStyle(fontFamily: 'Cairo', fontSize: 26, fontWeight: FontWeight.w700)),
                  SizedBox(height: 18),
                  SizedBox(width: 26, height: 26, child: CircularProgressIndicator(strokeWidth: 2.4)),
                ],
              ),
            ),
          );
        }
        return const AppShell();
      },
    );
  }
}
