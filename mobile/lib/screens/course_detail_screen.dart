import 'package:flutter/material.dart';

import '../data/models.dart';
import '../state/app_state.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import 'lecture_file_screen.dart';
import 'player_placeholder_screen.dart';

class CourseDetailScreen extends StatefulWidget {
  const CourseDetailScreen({super.key, required this.courseId});

  final String courseId;

  @override
  State<CourseDetailScreen> createState() => _CourseDetailScreenState();
}

class _CourseDetailScreenState extends State<CourseDetailScreen> {
  late Future<CourseDetail> _future;

  @override
  void initState() {
    super.initState();
    _future = AppState.instance.loadDetail(widget.courseId);
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<CourseDetail>(
      future: _future,
      builder: (BuildContext context, AsyncSnapshot<CourseDetail> snapshot) {
        if (snapshot.connectionState != ConnectionState.done) {
          return Scaffold(appBar: AppBar(), body: const LoadingList());
        }
        if (snapshot.hasError || !snapshot.hasData) {
          return Scaffold(
            appBar: AppBar(),
            body: Padding(
              padding: const EdgeInsets.all(20),
              child: ErrorNote(
                message: 'مش قادرين نحمّل الكورس دلوقتي.',
                onRetry: () => setState(() => _future = AppState.instance.loadDetail(widget.courseId)),
              ),
            ),
          );
        }
        return ListenableBuilder(
          listenable: AppState.instance,
          builder: (BuildContext context, Widget? _) {
            final CourseDetail detail = AppState.instance.detail(widget.courseId) ?? snapshot.data!;
            return _body(context, detail);
          },
        );
      },
    );
  }

  Widget _body(BuildContext context, CourseDetail detail) {
    final TextTheme text = Theme.of(context).textTheme;
    final Course course = detail.course;
    return Scaffold(
      appBar: AppBar(title: Text(course.titleAr, style: text.titleLarge)),
      body: CustomScrollView(
        slivers: <Widget>[
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
            sliver: SliverToBoxAdapter(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    <String>[course.subjectName, 'سنة ${course.year}', course.instructorName]
                        .where((String part) => part.trim().isNotEmpty)
                        .join(' · '),
                    style: text.bodySmall,
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: <Widget>[
                      Pill(label: '${detail.totalLectures} محاضرة'),
                      const SizedBox(width: 8),
                      Pill(label: course.durationLabel, color: AppTheme.inkSoft),
                      const SizedBox(width: 8),
                      Pill(label: course.isFree ? 'مجاني' : formatEgp(course.priceEgp)),
                    ],
                  ),
                  const SizedBox(height: 16),
                  if (course.summaryAr.isNotEmpty) Text(course.summaryAr, style: text.bodyLarge),
                  if (course.descriptionAr.isNotEmpty) ...<Widget>[
                    const SizedBox(height: 12),
                    Text(course.descriptionAr, style: text.bodyMedium),
                  ],
                  const SizedBox(height: 20),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: <Widget>[
                          Row(
                            children: <Widget>[
                              Text('تقدمك', style: text.titleMedium),
                              const Spacer(),
                              Text('${detail.watchedLectures} من ${detail.totalLectures}', style: text.bodySmall),
                            ],
                          ),
                          const SizedBox(height: 10),
                          ClipRRect(
                            borderRadius: BorderRadius.circular(2),
                            child: LinearProgressIndicator(value: detail.progress, minHeight: 5),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),
                  if (detail.sections.isEmpty) const EmptyNote(text: 'الكورس لسه من غير أقسام.'),
                ],
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 28),
            sliver: SliverList.builder(
              itemCount: detail.sections.length,
              itemBuilder: (BuildContext context, int index) =>
                  _SectionBlock(detail: detail, section: detail.sections[index]),
            ),
          ),
        ],
      ),
    );
  }
}

class _SectionBlock extends StatelessWidget {
  const _SectionBlock({required this.detail, required this.section});

  final CourseDetail detail;
  final Section section;

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    return Padding(
      padding: const EdgeInsets.only(bottom: 18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            children: <Widget>[
              Text(section.titleAr, style: text.titleMedium),
              const Spacer(),
              Text('${section.lectures.length} محاضرة', style: text.bodySmall),
            ],
          ),
          const SizedBox(height: 8),
          ...section.lectures.map((Lecture lecture) {
            final bool watched = detail.watched.contains(lecture.id);
            return Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Card(
                child: ListTile(
                  onTap: () {
                    final bool hasAccess = detail.course.isFree ||
                        lecture.isPreview ||
                        (AppState.instance.subscription?.isActive ?? false);
                    Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) => lecture.kind == 'pdf'
                            ? LectureFileScreen(
                                courseTitle: detail.course.titleAr,
                                lecture: lecture,
                                locked: !hasAccess,
                              )
                            : PlayerPlaceholderScreen(
                                courseId: detail.course.id,
                                lecture: lecture,
                              ),
                      ),
                    );
                  },
                  leading: Icon(
                    watched ? Icons.check_circle : Icons.play_circle_outline,
                    color: watched ? AppTheme.jade : AppTheme.inkSoft,
                  ),
                  title: Text(lecture.titleAr, style: text.bodyLarge),
                  subtitle: Text(
                    '${lecture.kindLabel} · ${lecture.durationLabel}${lecture.isPreview ? ' · معاينة' : ''}',
                    style: text.bodySmall,
                  ),
                  trailing: const Icon(Icons.chevron_left, size: 18, color: AppTheme.inkSoft),
                ),
              ),
            );
          }),
        ],
      ),
    );
  }
}
