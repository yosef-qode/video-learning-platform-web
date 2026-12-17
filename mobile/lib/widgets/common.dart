import 'package:flutter/material.dart';

import '../data/models.dart';
import '../theme/app_theme.dart';

String formatEgp(double value) => '${value.toStringAsFixed(value == value.roundToDouble() ? 0 : 2)} ج.م';

class CourseCard extends StatelessWidget {
  const CourseCard({super.key, required this.course, required this.onTap, this.watched, this.total});

  final Course course;
  final VoidCallback onTap;
  final int? watched;
  final int? total;

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    return Card(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppTheme.radius),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Text(course.titleAr, style: text.titleMedium),
              const SizedBox(height: 4),
              Text(
                <String>[course.subjectName, 'سنة ${course.year}', course.instructorName]
                    .where((String part) => part.trim().isNotEmpty)
                    .join(' · '),
                style: text.bodySmall,
              ),
              const SizedBox(height: 10),
              Row(
                children: <Widget>[
                  Text('${course.lectureCount} محاضرة', style: text.bodySmall),
                  const SizedBox(width: 12),
                  Text(course.durationLabel, style: text.bodySmall),
                  const Spacer(),
                  Text(
                    course.isFree ? 'مجاني' : formatEgp(course.priceEgp),
                    style: text.labelLarge?.copyWith(fontWeight: FontWeight.w700),
                  ),
                ],
              ),
              if (total != null && total! > 0) ...<Widget>[
                const SizedBox(height: 12),
                ClipRRect(
                  borderRadius: BorderRadius.circular(2),
                  child: LinearProgressIndicator(value: (watched ?? 0) / total!, minHeight: 4),
                ),
                const SizedBox(height: 6),
                Text('${watched ?? 0} من $total محاضرة', style: text.bodySmall),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class Pill extends StatelessWidget {
  const Pill({super.key, required this.label, this.color});

  final String label;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final Color tone = color ?? AppTheme.goldDeep;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: tone.withValues(alpha: 0.10),
        borderRadius: BorderRadius.circular(2),
      ),
      child: Text(label, style: TextStyle(fontFamily: 'Cairo', fontSize: 11.5, color: tone)),
    );
  }
}

class EmptyNote extends StatelessWidget {
  const EmptyNote({super.key, required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        border: Border.all(color: AppTheme.line),
        borderRadius: BorderRadius.circular(AppTheme.radius),
        color: Colors.white,
      ),
      child: Text(text, style: Theme.of(context).textTheme.bodyMedium),
    );
  }
}

class ErrorNote extends StatelessWidget {
  const ErrorNote({super.key, required this.message, this.onRetry});

  final String message;
  final VoidCallback? onRetry;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFFFDF3F0),
        border: const Border(right: BorderSide(color: Color(0xFFA3341F), width: 2)),
        borderRadius: BorderRadius.circular(AppTheme.radius),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(message, style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: const Color(0xFF8A2B18))),
          if (onRetry != null) ...<Widget>[
            const SizedBox(height: 8),
            TextButton(onPressed: onRetry, child: const Text('جرّب تاني')),
          ],
        ],
      ),
    );
  }
}

class LoadingList extends StatelessWidget {
  const LoadingList({super.key});

  @override
  Widget build(BuildContext context) {
    return const Padding(
      padding: EdgeInsets.symmetric(vertical: 40),
      child: Center(child: SizedBox(width: 26, height: 26, child: CircularProgressIndicator(strokeWidth: 2.4))),
    );
  }
}

void showSnack(BuildContext context, String message) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(message)));
}
