import 'package:flutter/material.dart';

import '../state/app_state.dart';
import '../theme/app_theme.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final GlobalKey<FormState> _form = GlobalKey<FormState>();
  final TextEditingController _name = TextEditingController();
  final TextEditingController _email = TextEditingController();
  final TextEditingController _password = TextEditingController();

  bool _register = false;
  bool _busy = false;
  bool _hidden = true;
  String? _error;

  @override
  void dispose() {
    _name.dispose();
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!(_form.currentState?.validate() ?? false)) return;
    setState(() {
      _busy = true;
      _error = null;
    });
    final AppState state = AppState.instance;
    final String? failure = _register
        ? await state.signUp(_name.text, _email.text, _password.text)
        : await state.signIn(_email.text, _password.text);
    if (!mounted) return;
    setState(() {
      _busy = false;
      _error = failure;
    });
  }

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Form(
                key: _form,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: <Widget>[
                    Text('مِنهاج', style: text.displaySmall),
                    const SizedBox(height: 6),
                    Text(
                      'محاضرات الكلية، من أول محاضرة لآخر امتحان.',
                      style: text.bodyMedium,
                    ),
                    const SizedBox(height: 28),
                    Text(_register ? 'حساب جديد' : 'تسجيل الدخول', style: text.titleLarge),
                    const SizedBox(height: 16),
                    if (_register) ...<Widget>[
                      TextFormField(
                        controller: _name,
                        textInputAction: TextInputAction.next,
                        decoration: const InputDecoration(hintText: 'الاسم'),
                        validator: (String? value) => (value ?? '').trim().isEmpty ? 'اكتب اسمك' : null,
                      ),
                      const SizedBox(height: 12),
                    ],
                    TextFormField(
                      controller: _email,
                      keyboardType: TextInputType.emailAddress,
                      textDirection: TextDirection.ltr,
                      textInputAction: TextInputAction.next,
                      decoration: const InputDecoration(hintText: 'الإيميل'),
                      validator: (String? value) {
                        final String email = (value ?? '').trim();
                        if (!email.contains('@') || email.length < 5) return 'اكتب إيميل صحيح';
                        return null;
                      },
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _password,
                      obscureText: _hidden,
                      textDirection: TextDirection.ltr,
                      decoration: InputDecoration(
                        hintText: 'كلمة السر',
                        suffixIcon: IconButton(
                          onPressed: () => setState(() => _hidden = !_hidden),
                          icon: Icon(_hidden ? Icons.visibility_outlined : Icons.visibility_off_outlined),
                          tooltip: _hidden ? 'إظهار كلمة السر' : 'إخفاء كلمة السر',
                        ),
                      ),
                      validator: (String? value) => (value ?? '').length < 8 ? 'كلمة السر 8 حروف على الأقل' : null,
                      onFieldSubmitted: (_) => _submit(),
                    ),
                    if (_error != null) ...<Widget>[
                      const SizedBox(height: 12),
                      Text(_error!, style: text.bodyMedium?.copyWith(color: const Color(0xFF8A2B18))),
                    ],
                    const SizedBox(height: 20),
                    FilledButton(
                      onPressed: _busy ? null : _submit,
                      child: _busy
                          ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2.2))
                          : Text(_register ? 'إنشاء الحساب' : 'دخول'),
                    ),
                    const SizedBox(height: 10),
                    TextButton(
                      onPressed: _busy
                          ? null
                          : () => setState(() {
                                _register = !_register;
                                _error = null;
                              }),
                      child: Text(_register ? 'عندك حساب؟ سجّل الدخول' : 'معندكش حساب؟ اعمل واحد'),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'نفس الحساب اللي بتستخدمه على الموقع. لو التسجيل بيطلب تأكيد إيميل، افتح الرسالة الأول.',
                      style: text.bodySmall?.copyWith(color: AppTheme.inkSoft),
                      textAlign: TextAlign.center,
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
