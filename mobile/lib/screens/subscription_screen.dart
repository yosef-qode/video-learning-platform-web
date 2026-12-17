import 'package:flutter/material.dart';

import '../data/models.dart';
import '../state/app_state.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';

class SubscriptionScreen extends StatelessWidget {
  const SubscriptionScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    return ListenableBuilder(
      listenable: AppState.instance,
      builder: (BuildContext context, Widget? _) {
        final SubscriptionInfo? subscription = AppState.instance.subscription;
        return Scaffold(
          appBar: AppBar(title: const Text('الاشتراك')),
          body: ListView(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
            children: <Widget>[
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(18),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      Row(
                        children: <Widget>[
                          Icon(
                            subscription?.isActive == true ? Icons.verified_outlined : Icons.info_outline,
                            color: subscription?.isActive == true ? AppTheme.jade : AppTheme.goldDeep,
                          ),
                          const SizedBox(width: 10),
                          Text(
                            subscription == null ? 'مفيش اشتراك' : subscription.planLabel,
                            style: text.titleLarge,
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Text(
                        subscription == null
                            ? 'الحساب شغال، بس مفيش اشتراك مسجّل على إيميلك.'
                            : 'الحالة: ${subscription.statusLabel}',
                        style: text.bodyMedium,
                      ),
                      if (subscription?.expiresAt != null) ...<Widget>[
                        const SizedBox(height: 4),
                        Text(
                          'بينتهي في ${subscription!.expiresAt!.day}/${subscription.expiresAt!.month}/${subscription.expiresAt!.year}',
                          style: text.bodySmall,
                        ),
                      ],
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              const EmptyNote(
                text:
                    'الدفع لسه مش موجود في التطبيق. الاشتراك بيتفتح من الموقع بعد الدفع، وبعدها الحالة هنا بتتحدث لوحدها '
                    'لأنها بتتقري من نفس قاعدة البيانات.',
              ),
              const SizedBox(height: 16),
              OutlinedButton(
                onPressed: () => AppState.instance.refresh(),
                child: const Text('تحديث الحالة'),
              ),
            ],
          ),
        );
      },
    );
  }
}
