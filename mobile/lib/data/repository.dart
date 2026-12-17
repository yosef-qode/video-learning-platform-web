import 'package:http/http.dart' as http;
import 'package:supabase_flutter/supabase_flutter.dart';

import '../env.dart';
import 'doh_client.dart';
import 'models.dart';

/// Every read and write the app does against the same Supabase project the web
/// uses. Row level security decides what a signed-in student can see.
class Repository {
  const Repository._();

  static SupabaseClient get _db => Supabase.instance.client;

  static Future<void> signIn(String email, String password) async {
    await _db.auth.signInWithPassword(email: email.trim(), password: password);
  }

  /// Returns true when Supabase signed the account in straight away, false when
  /// it only created the account and is waiting for the confirmation email.
  static Future<bool> signUp(String name, String email, String password) async {
    final AuthResponse response = await _db.auth.signUp(
      email: email.trim(),
      password: password,
      data: <String, dynamic>{'full_name': name.trim()},
    );
    return response.session != null;
  }

  static Future<void> signOut() => _db.auth.signOut();

  static Future<List<Course>> courses() async {
    final List<Map<String, dynamic>> rows =
        await _db.from('courses').select().eq('is_published', true).order('updated_at');
    final List<Map<String, dynamic>> subjects = await _db.from('subjects').select('id, name_ar');
    final List<Map<String, dynamic>> instructors = await _db.from('instructors').select('id, name_ar');
    final List<Map<String, dynamic>> sections = await _db.from('course_sections').select('id, course_id');
    final List<Map<String, dynamic>> lectures = await _db.from('lectures').select('section_id, duration_minutes');

    final Map<String, String> subjectNames = <String, String>{
      for (final Map<String, dynamic> row in subjects) row['id'] as String: (row['name_ar'] ?? '') as String,
    };
    final Map<String, String> instructorNames = <String, String>{
      for (final Map<String, dynamic> row in instructors) row['id'] as String: (row['name_ar'] ?? '') as String,
    };
    final Map<String, String> sectionCourse = <String, String>{
      for (final Map<String, dynamic> row in sections) row['id'] as String: row['course_id'] as String,
    };
    final Map<String, int> lectureCount = <String, int>{};
    final Map<String, int> minutes = <String, int>{};
    for (final Map<String, dynamic> row in lectures) {
      final String? courseId = sectionCourse[row['section_id'] as String];
      if (courseId == null) continue;
      lectureCount[courseId] = (lectureCount[courseId] ?? 0) + 1;
      minutes[courseId] = (minutes[courseId] ?? 0) + ((row['duration_minutes'] as num?) ?? 0).toInt();
    }

    return rows.map((Map<String, dynamic> row) {
      final String id = row['id'] as String;
      return Course(
        id: id,
        slug: (row['slug'] ?? '') as String,
        titleAr: (row['title_ar'] ?? '') as String,
        titleEn: (row['title_en'] ?? '') as String,
        summaryAr: (row['summary_ar'] ?? '') as String,
        descriptionAr: (row['description_ar'] ?? '') as String,
        year: ((row['year'] as num?) ?? 0).toInt(),
        levelAr: (row['level_ar'] ?? '') as String,
        priceEgp: ((row['price_egp'] as num?) ?? 0).toDouble(),
        isFree: (row['is_free'] ?? false) as bool,
        subjectName: subjectNames[row['subject_id']] ?? '',
        instructorName: instructorNames[row['instructor_id']] ?? '',
        lectureCount: lectureCount[id] ?? 0,
        totalMinutes: minutes[id] ?? 0,
      );
    }).toList();
  }

  static Future<CourseDetail> courseDetail(String id) async {
    final Map<String, dynamic> row = await _db.from('courses').select().eq('id', id).single();
    final Map<String, dynamic>? subject =
        await _db.from('subjects').select('name_ar').eq('id', row['subject_id']).maybeSingle();
    final Map<String, dynamic>? instructor =
        await _db.from('instructors').select('name_ar').eq('id', row['instructor_id']).maybeSingle();
    final List<Map<String, dynamic>> sectionRows =
        await _db.from('course_sections').select().eq('course_id', id).order('position');

    final List<String> sectionIds =
        sectionRows.map((Map<String, dynamic> section) => section['id'] as String).toList();
    List<Map<String, dynamic>> lectureRows = <Map<String, dynamic>>[];
    if (sectionIds.isNotEmpty) {
      lectureRows = await _db.from('lectures').select().inFilter('section_id', sectionIds).order('position');
    }

    final Map<String, List<Lecture>> bySection = <String, List<Lecture>>{};
    for (final Map<String, dynamic> lecture in lectureRows) {
      final Lecture item = Lecture(
        id: lecture['id'] as String,
        titleAr: (lecture['title_ar'] ?? '') as String,
        titleEn: (lecture['title_en'] ?? '') as String,
        kind: (lecture['kind'] ?? 'video') as String,
        durationMinutes: ((lecture['duration_minutes'] as num?) ?? 0).toInt(),
        isPreview: (lecture['is_preview'] ?? false) as bool,
        storagePath: lecture['storage_path'] as String?,
      );
      bySection.putIfAbsent(lecture['section_id'] as String, () => <Lecture>[]).add(item);
    }

    final List<Section> sections = sectionRows.map((Map<String, dynamic> section) {
      final String sectionId = section['id'] as String;
      return Section(
        id: sectionId,
        titleAr: (section['title_ar'] ?? '') as String,
        titleEn: (section['title_en'] ?? '') as String,
        position: ((section['position'] as num?) ?? 0).toInt(),
        lectures: bySection[sectionId] ?? <Lecture>[],
      );
    }).toList();

    final int totalMinutes = lectureRows.fold<int>(
      0,
      (int total, Map<String, dynamic> lecture) => total + ((lecture['duration_minutes'] as num?) ?? 0).toInt(),
    );

    return CourseDetail(
      course: Course(
        id: id,
        slug: (row['slug'] ?? '') as String,
        titleAr: (row['title_ar'] ?? '') as String,
        titleEn: (row['title_en'] ?? '') as String,
        summaryAr: (row['summary_ar'] ?? '') as String,
        descriptionAr: (row['description_ar'] ?? '') as String,
        year: ((row['year'] as num?) ?? 0).toInt(),
        levelAr: (row['level_ar'] ?? '') as String,
        priceEgp: ((row['price_egp'] as num?) ?? 0).toDouble(),
        isFree: (row['is_free'] ?? false) as bool,
        subjectName: (subject?['name_ar'] ?? '') as String,
        instructorName: (instructor?['name_ar'] ?? '') as String,
        lectureCount: lectureRows.length,
        totalMinutes: totalMinutes,
      ),
      sections: sections,
      watched: await watchedLectureIds(),
    );
  }

  /// A short-lived link to a lecture file. The storage policy is what decides
  /// whether the request is allowed at all; nothing here is public.
  static Future<String> signedLectureFileUrl(String storagePath) {
    return _db.storage.from('lecture-files').createSignedUrl(storagePath, 120);
  }

  /// Downloads the bytes behind a signed link, through the same client the rest
  /// of the app uses so the DNS fallback applies here too.
  static Future<List<int>> downloadFile(String url) async {
    final http.Client client = createSupabaseClient(Uri.parse(Env.supabaseUrl).host);
    try {
      final http.Response response = await client.get(Uri.parse(url));
      if (response.statusCode != 200) {
        throw Exception('download failed (${response.statusCode})');
      }
      return response.bodyBytes;
    } finally {
      client.close();
    }
  }

  static Future<SubscriptionInfo?> subscription(String email) async {
    if (email.isEmpty) return null;
    List<Map<String, dynamic>> rows;
    try {
      rows = await _db.from('subscriptions').select().ilike('student_email', email).order('started_at').limit(1);
    } catch (_) {
      // A student only sees their own subscription row; if that policy is not in
      // place yet the app keeps working and simply shows no plan.
      return null;
    }
    if (rows.isEmpty) return null;
    final Map<String, dynamic> row = rows.first;
    final String? expires = row['expires_at'] as String?;
    final String? subjectId = row['subject_id'] as String?;
    String subjectName = '';
    if (subjectId != null && subjectId.isNotEmpty) {
      try {
        final Map<String, dynamic>? subject =
            await _db.from('subjects').select('name_ar').eq('id', subjectId).maybeSingle();
        subjectName = (subject?['name_ar'] ?? '') as String;
      } catch (_) {
        // A subject that cannot be read leaves the plan label as it was.
      }
    }
    return SubscriptionInfo(
      status: (row['status'] ?? 'pending') as String,
      planSlug: (row['plan_slug'] ?? '') as String,
      expiresAt: expires == null ? null : DateTime.tryParse(expires)?.toLocal(),
      subjectName: subjectName,
    );
  }

  static Future<Set<String>> watchedLectureIds() async {
    final User? user = _db.auth.currentUser;
    if (user == null) return <String>{};
    try {
      final List<Map<String, dynamic>> rows =
          await _db.from('lecture_progress').select('lecture_id').eq('user_id', user.id);
      return rows.map((Map<String, dynamic> row) => row['lecture_id'] as String).toSet();
    } catch (_) {
      // lecture_progress arrives with 0003_app_progress.sql. Until it runs the
      // catalogue still loads; nothing is marked as watched.
      return <String>{};
    }
  }

  static Future<void> setWatched(String lectureId, bool watched) async {
    final User? user = _db.auth.currentUser;
    if (user == null) return;
    if (watched) {
      await _db.from('lecture_progress').upsert(<String, dynamic>{
        'user_id': user.id,
        'lecture_id': lectureId,
        'completed_at': DateTime.now().toUtc().toIso8601String(),
      });
    } else {
      await _db.from('lecture_progress').delete().eq('user_id', user.id).eq('lecture_id', lectureId);
    }
  }
}
