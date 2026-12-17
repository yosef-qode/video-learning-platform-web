import 'package:flutter/material.dart';

import '../data/models.dart';
import '../state/app_state.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import 'subscription_screen.dart';

class AccountScreen extends StatelessWidget {
  const AccountScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    return ListenableBuilder(
      listenable: AppState.instance,
      builder: (BuildContext context, Widget? _) {
        final AppState state = AppState.instance;
        final SubscriptionInfo? subscription = state.subscription;
        final String initial = state.displayName.trim().isEmpty ? '؟' : state.displayName.trim().characters.first;
        return Scaffold(
          appBar: AppBar(title: const Text('الحساب')),
          body: ListView(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
            children: <Widget>[
              Row(
                children: <Widget>[
                  Container(
                    width: 52,
                    height: 52,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: AppTheme.paperDeep,
                      borderRadius: BorderRadius.circular(AppTheme.radius),
                    ),
                    child: Text(initial, style: text.titleLarge),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Text(state.displayName, style: text.titleMedium),
                        Text(state.email, style: text.bodySmall, textDirection: TextDirection.ltr),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              Card(
                child: Column(
                  children: <Widget>[
                    ListTile(
                      leading: const Icon(Icons.card_membership_outlined),
                      title: Text(subscription == null ? 'مفيش اشتراك' : subscription.planLabel, style: text.bodyLarge),
                      subtitle: Text(subscription?.statusLabel ?? 'افتح الاشتراك للتفاصيل', style: text.bodySmall),
                      trailing: const Icon(Icons.chevron_left, size: 18),
                      onTap: () => Navigator.of(context).push(
                        MaterialPageRoute<void>(builder: (_) => const SubscriptionScreen()),
                      ),
                    ),
                    const Divider(),
                    ListTile(
                      leading: const Icon(Icons.refresh),
                      title: Text('تحديث البيانات', style: text.bodyLarge),
                      onTap: state.refresh,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              Text('عن التطبيق', style: text.titleMedium),
              const SizedBox(height: 6),
              Text(
                'تطبيق منهاج لطلبة الكلية: الكورسات، المحاضرات، والاشتراك. الفيديو هيتشغّل هنا بعد ما نختار مزوّد حماية، '
                'والموقع ليه نفس الحساب.',
                style: text.bodySmall,
              ),
              const SizedBox(height: 24),
              OutlinedButton.icon(
                onPressed: () async {
                  await state.signOut();
                  if (context.mounted) showSnack(context, 'خرجت من الحساب.');
                },
                icon: const Icon(Icons.logout, size: 18),
                label: const Text('تسجيل الخروج'),
              ),
              const SizedBox(height: 16),
              Center(child: Text('الإصدار 0.1.0', style: text.bodySmall)),
            ],
          ),
        );
      },
    );
  }
}
