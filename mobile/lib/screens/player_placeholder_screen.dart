import 'package:flutter/material.dart';

import '../data/models.dart';
import '../state/app_state.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';

/// Playback is deliberately not wired yet: Q has not picked a video provider,
/// and a plain storage URL would hand the lecture file out. This screen shows
/// the metadata the app already has and nothing else.
class PlayerPlaceholderScreen extends StatelessWidget {
  const PlayerPlaceholderScreen({super.key, required this.courseId, required this.lecture});

  final String courseId;
  final Lecture lecture;

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    return ListenableBuilder(
      listenable: AppState.instance,
      builder: (BuildContext context, Widget? _) {
        final bool watched = AppState.instance.watched.contains(lecture.id);
        return Scaffold(
          appBar: AppBar(title: Text(lecture.titleAr, style: text.titleLarge)),
          body: ListView(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
            children: <Widget>[
              AspectRatio(
                aspectRatio: 16 / 9,
                child: Container(
                  decoration: BoxDecoration(
                    color: AppTheme.ink,
                    borderRadius: BorderRadius.circular(AppTheme.radius),
                  ),
                  child: const Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        Icon(Icons.lock_outline, color: AppTheme.goldSoft, size: 30),
                        SizedBox(height: 10),
                        Text(
                          'التشغيل لسه مش متوصل',
                          style: TextStyle(fontFamily: 'Cairo', color: AppTheme.paper, fontSize: 15),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 18),
              Text(lecture.titleAr, style: text.titleLarge),
              const SizedBox(height: 6),
              Text('${lecture.kindLabel} · ${lecture.durationLabel}', style: text.bodyMedium),
              const SizedBox(height: 16),
              const EmptyNote(
                text:
                    'الفيديو هيتشغّل هنا لما نختار مزوّد حماية للمحاضرات. لحد ساعتها الشاشة دي بتعرض بيانات المحاضرة بس، '
                    'ومفيش أي ملف بيتحمّل على الجهاز.',
              ),
              const SizedBox(height: 16),
              Card(
                child: SwitchListTile(
                  value: watched,
                  onChanged: (bool value) async {
                    await AppState.instance.toggleWatched(courseId, lecture.id);
                    if (context.mounted) {
                      showSnack(context, value ? 'اتعلّمت كمحاضرة اتفرجت.' : 'اتشالت من المتفرج عليه.');
                    }
                  },
                  title: Text('اتفرجت عليها', style: text.bodyLarge),
                  subtitle: Text('العلامة دي بتتحفظ على حسابك.', style: text.bodySmall),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
