/// Plain data the screens render. Everything is Arabic-first; the English
/// fields exist because the database and the web share the same rows.
class Course {
  const Course({
    required this.id,
    required this.slug,
    required this.titleAr,
    required this.titleEn,
    required this.summaryAr,
    required this.descriptionAr,
    required this.year,
    required this.levelAr,
    required this.priceEgp,
    required this.isFree,
    required this.subjectName,
    required this.instructorName,
    required this.lectureCount,
    required this.totalMinutes,
  });

  final String id;
  final String slug;
  final String titleAr;
  final String titleEn;
  final String summaryAr;
  final String descriptionAr;
  final int year;
  final String levelAr;
  final double priceEgp;
  final bool isFree;
  final String subjectName;
  final String instructorName;
  final int lectureCount;
  final int totalMinutes;

  String get durationLabel {
    if (totalMinutes <= 0) return '—';
    final int hours = totalMinutes ~/ 60;
    final int minutes = totalMinutes % 60;
    if (hours == 0) return '$minutes دقيقة';
    if (minutes == 0) return '$hours ساعة';
    return '$hours ساعة و$minutes دقيقة';
  }
}

class Lecture {
  const Lecture({
    required this.id,
    required this.titleAr,
    required this.titleEn,
    required this.kind,
    required this.durationMinutes,
    required this.isPreview,
    required this.storagePath,
  });

  final String id;
  final String titleAr;
  final String titleEn;
  final String kind;
  final int durationMinutes;
  final bool isPreview;
  final String? storagePath;

  String get kindLabel {
    switch (kind) {
      case 'pdf':
        return 'ملف PDF';
      case 'exam':
        return 'امتحان';
      default:
        return 'فيديو';
    }
  }

  String get durationLabel => durationMinutes <= 0 ? '—' : '$durationMinutes دقيقة';
}

class Section {
  const Section({
    required this.id,
    required this.titleAr,
    required this.titleEn,
    required this.position,
    required this.lectures,
  });

  final String id;
  final String titleAr;
  final String titleEn;
  final int position;
  final List<Lecture> lectures;
}

class CourseDetail {
  const CourseDetail({required this.course, required this.sections, required this.watched});

  final Course course;
  final List<Section> sections;
  final Set<String> watched;

  int get totalLectures => sections.fold(0, (total, section) => total + section.lectures.length);

  int get watchedLectures {
    int total = 0;
    for (final Section section in sections) {
      for (final Lecture lecture in section.lectures) {
        if (watched.contains(lecture.id)) total += 1;
      }
    }
    return total;
  }

  double get progress => totalLectures == 0 ? 0 : watchedLectures / totalLectures;
}

class SubscriptionInfo {
  const SubscriptionInfo({
    required this.status,
    required this.planSlug,
    required this.expiresAt,
    this.subjectName = '',
  });

  final String status;
  final String planSlug;
  final DateTime? expiresAt;

  /// Which subject a subject plan covers; empty for a plan that covers everything.
  final String subjectName;

  bool get isActive => status == 'active';

  String get planLabel {
    final String base;
    switch (planSlug) {
      case 'year':
        base = 'خطة السنة';
        break;
      case 'subject':
        base = 'خطة المادة';
        break;
      default:
        base = planSlug;
    }
    return subjectName.isEmpty ? base : '$base · $subjectName';
  }

  String get statusLabel {
    switch (status) {
      case 'active':
        return 'مفعّل';
      case 'pending':
        return 'منتظر التفعيل';
      default:
        return 'منتهي';
    }
  }
}
