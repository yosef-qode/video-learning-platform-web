import 'package:flutter/material.dart';

import '../data/models.dart';
import '../state/app_state.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import 'course_detail_screen.dart';

class ProgressScreen extends StatefulWidget {
  const ProgressScreen({super.key});

  @override
  State<ProgressScreen> createState() => _ProgressScreenState();
}

class _ProgressScreenState extends State<ProgressScreen> {
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final AppState state = AppState.instance;
    setState(() => _loading = true);
    for (final Course course in state.courses) {
      if (state.detail(course.id) != null) continue;
      try {
        await state.loadDetail(course.id);
      } catch (_) {
        // one course failing should not blank the whole screen
      }
    }
    if (mounted) setState(() => _loading = false);
  }

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    return ListenableBuilder(
      listenable: AppState.instance,
      builder: (BuildContext context, Widget? _) {
        final AppState state = AppState.instance;
        final List<Course> courses = state.courses;
        int watched = 0;
        int total = 0;
        for (final Course course in courses) {
          final CourseDetail? detail = state.detail(course.id);
          if (detail == null) continue;
          watched += detail.watchedLectures;
          total += detail.totalLectures;
        }
        return Scaffold(
          appBar: AppBar(
            title: const Text('التقدم'),
            actions: <Widget>[
              IconButton(onPressed: _load, tooltip: 'تحديث', icon: const Icon(Icons.refresh)),
            ],
          ),
          body: _loading && courses.isNotEmpty
              ? const LoadingList()
              : CustomScrollView(
                  slivers: <Widget>[
                    SliverPadding(
                      padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
                      sliver: SliverToBoxAdapter(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: <Widget>[
                            Text(
                              total == 0 ? 'لسه مفيش محاضرات.' : 'خلّصت $watched من $total محاضرة.',
                              style: text.headlineSmall,
                            ),
                            const SizedBox(height: 14),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(2),
                              child: LinearProgressIndicator(value: total == 0 ? 0 : watched / total, minHeight: 6),
                            ),
                            const SizedBox(height: 24),
                            if (courses.isEmpty) const EmptyNote(text: 'مفيش كورسات منشورة لحد الآن.'),
                          ],
                        ),
                      ),
                    ),
                    SliverPadding(
                      padding: const EdgeInsets.fromLTRB(20, 0, 20, 28),
                      sliver: SliverList.builder(
                        itemCount: courses.length,
                        itemBuilder: (BuildContext context, int index) {
                          final Course course = courses[index];
                          final CourseDetail? detail = state.detail(course.id);
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 12),
                            child: CourseCard(
                              course: course,
                              watched: detail?.watchedLectures ?? 0,
                              total: detail?.totalLectures ?? 0,
                              onTap: () async {
                                await Navigator.of(context).push(
                                  MaterialPageRoute<void>(builder: (_) => CourseDetailScreen(courseId: course.id)),
                                );
                                await _load();
                              },
                            ),
                          );
                        },
                      ),
                    ),
                    SliverPadding(
                      padding: const EdgeInsets.fromLTRB(20, 0, 20, 28),
                      sliver: SliverToBoxAdapter(
                        child: Text(
                          'التقدم بيتحسب من المحاضرات اللي علّمتها «اتفرجت عليها» جوه الكورس.',
                          style: text.bodySmall?.copyWith(color: AppTheme.inkSoft),
                        ),
                      ),
                    ),
                  ],
                ),
        );
      },
    );
  }
}
