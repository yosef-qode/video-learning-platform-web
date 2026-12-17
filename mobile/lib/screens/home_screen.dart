import 'package:flutter/material.dart';

import '../data/models.dart';
import '../state/app_state.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import 'course_detail_screen.dart';
import 'subscription_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    return ListenableBuilder(
      listenable: AppState.instance,
      builder: (BuildContext context, Widget? _) {
        final AppState state = AppState.instance;
        final List<Course> latest = state.courses.take(3).toList();
        return Scaffold(
          appBar: AppBar(
            title: const Text('منهاج'),
            actions: <Widget>[
              IconButton(
                tooltip: 'الاشتراك',
                onPressed: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(builder: (_) => const SubscriptionScreen()),
                ),
                icon: const Icon(Icons.card_membership_outlined),
              ),
            ],
          ),
          body: RefreshIndicator(
            onRefresh: state.refresh,
            child: CustomScrollView(
              slivers: <Widget>[
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
                  sliver: SliverToBoxAdapter(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Text('أهلًا، ${state.displayName}', style: text.headlineSmall),
                        const SizedBox(height: 4),
                        Text('كمّل من حيث ما وقفت.', style: text.bodyMedium),
                        const SizedBox(height: 20),
                        _SubscriptionCard(state: state),
                        const SizedBox(height: 24),
                        Text('أحدث الكورسات', style: text.titleLarge),
                        const SizedBox(height: 8),
                        if (state.status == LoadStatus.error)
                          ErrorNote(message: state.error, onRetry: state.refresh)
                        else if (latest.isEmpty)
                          const EmptyNote(text: 'مفيش كورسات منشورة لحد الآن.'),
                      ],
                    ),
                  ),
                ),
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(20, 0, 20, 28),
                  sliver: SliverList.builder(
                    itemCount: latest.length,
                    itemBuilder: (BuildContext context, int index) {
                      final Course course = latest[index];
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 12),
                        child: CourseCard(
                          course: course,
                          onTap: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(builder: (_) => CourseDetailScreen(courseId: course.id)),
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}

class _SubscriptionCard extends StatelessWidget {
  const _SubscriptionCard({required this.state});

  final AppState state;

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    final SubscriptionInfo? subscription = state.subscription;
    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(AppTheme.radius),
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(builder: (_) => const SubscriptionScreen()),
        ),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: <Widget>[
              const Icon(Icons.workspace_premium_outlined, color: AppTheme.goldDeep),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      subscription == null ? 'مفيش اشتراك مفعّل' : subscription.planLabel,
                      style: text.titleMedium,
                    ),
                    const SizedBox(height: 2),
                    Text(
                      subscription == null
                          ? 'الاشتراك بيتفتح من الموقع بعد الدفع.'
                          : '${subscription.statusLabel} · لحد ${_date(subscription.expiresAt)}',
                      style: text.bodySmall,
                    ),
                  ],
                ),
              ),
              const Icon(Icons.chevron_left, color: AppTheme.inkSoft),
            ],
          ),
        ),
      ),
    );
  }

  static String _date(DateTime? value) {
    if (value == null) return '—';
    return '${value.day}/${value.month}/${value.year}';
  }
}
