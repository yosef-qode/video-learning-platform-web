import 'package:flutter/material.dart';

import '../data/models.dart';
import '../state/app_state.dart';
import '../widgets/common.dart';
import 'course_detail_screen.dart';

class CoursesScreen extends StatefulWidget {
  const CoursesScreen({super.key});

  @override
  State<CoursesScreen> createState() => _CoursesScreenState();
}

class _CoursesScreenState extends State<CoursesScreen> {
  final TextEditingController _search = TextEditingController();
  String _query = '';

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: AppState.instance,
      builder: (BuildContext context, Widget? _) {
        final AppState state = AppState.instance;
        final String query = _query.trim();
        final List<Course> courses = query.isEmpty
            ? state.courses
            : state.courses
                .where((Course course) =>
                    course.titleAr.contains(query) ||
                    course.subjectName.contains(query) ||
                    course.instructorName.contains(query))
                .toList();
        return Scaffold(
          appBar: AppBar(title: const Text('الكورسات')),
          body: RefreshIndicator(
            onRefresh: state.refresh,
            child: CustomScrollView(
              slivers: <Widget>[
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
                  sliver: SliverToBoxAdapter(
                    child: Column(
                      children: <Widget>[
                        TextField(
                          controller: _search,
                          onChanged: (String value) => setState(() => _query = value),
                          decoration: const InputDecoration(
                            hintText: 'ابحث بالمادة أو اسم الكورس',
                            prefixIcon: Icon(Icons.search, size: 20),
                          ),
                        ),
                        const SizedBox(height: 12),
                        if (state.status == LoadStatus.error)
                          ErrorNote(message: state.error, onRetry: state.refresh)
                        else if (state.status == LoadStatus.loading && state.courses.isEmpty)
                          const LoadingList()
                        else if (courses.isEmpty)
                          const EmptyNote(text: 'مفيش كورس مطابق. جرّب كلمة أبسط.'),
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
