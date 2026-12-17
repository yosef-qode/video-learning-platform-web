import 'package:flutter/foundation.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../data/models.dart';
import '../data/repository.dart';

enum LoadStatus { idle, loading, ready, error }

/// One store for the whole app: the signed-in session, the catalogue, the
/// student's subscription and which lectures they have marked as watched.
class AppState extends ChangeNotifier {
  AppState._();

  static final AppState instance = AppState._();

  Session? session;
  LoadStatus status = LoadStatus.idle;
  String error = '';
  List<Course> courses = <Course>[];
  SubscriptionInfo? subscription;
  Set<String> watched = <String>{};

  final Map<String, CourseDetail> _details = <String, CourseDetail>{};
  bool _started = false;

  String get email => session?.user.email ?? '';

  String get displayName {
    final Map<String, dynamic>? meta = session?.user.userMetadata;
    final String name = (meta?['full_name'] ?? '') as String? ?? '';
    if (name.isNotEmpty) return name;
    final String address = email;
    return address.contains('@') ? address.split('@').first : 'طالب';
  }

  bool get isSignedIn => session != null;

  Future<void> start() async {
    if (_started) return;
    _started = true;
    session = Supabase.instance.client.auth.currentSession;
    Supabase.instance.client.auth.onAuthStateChange.listen((AuthState event) {
      session = event.session;
      if (session == null) {
        courses = <Course>[];
        subscription = null;
        watched = <String>{};
        _details.clear();
        status = LoadStatus.idle;
        notifyListeners();
      } else {
        refresh();
      }
    });
    if (session != null) {
      await refresh();
    } else {
      notifyListeners();
    }
  }

  Future<void> refresh() async {
    session = Supabase.instance.client.auth.currentSession;
    if (session == null) {
      notifyListeners();
      return;
    }
    status = LoadStatus.loading;
    notifyListeners();
    try {
      final List<Object?> results = await Future.wait(<Future<Object?>>[
        Repository.courses(),
        Repository.subscription(session!.user.email ?? ''),
        Repository.watchedLectureIds(),
      ]);
      courses = results[0]! as List<Course>;
      subscription = results[1] as SubscriptionInfo?;
      watched = results[2]! as Set<String>;
      status = LoadStatus.ready;
    } catch (failure) {
      error = 'مش قادرين نحمّل البيانات دلوقتي. اتأكد من الاتصال وجرّب تاني.';
      status = LoadStatus.error;
    }
    notifyListeners();
  }

  CourseDetail? detail(String courseId) => _details[courseId];

  Future<CourseDetail> loadDetail(String courseId) async {
    final CourseDetail detail = await Repository.courseDetail(courseId);
    _details[courseId] = detail;
    notifyListeners();
    return detail;
  }

  int watchedIn(String courseId) => _details[courseId]?.watchedLectures ?? 0;

  Future<void> toggleWatched(String courseId, String lectureId) async {
    final bool next = !watched.contains(lectureId);
    await Repository.setWatched(lectureId, next);
    final Set<String> updated = Set<String>.from(watched);
    if (next) {
      updated.add(lectureId);
    } else {
      updated.remove(lectureId);
    }
    watched = updated;
    final CourseDetail? detail = _details[courseId];
    if (detail != null) {
      _details[courseId] = CourseDetail(course: detail.course, sections: detail.sections, watched: updated);
    }
    notifyListeners();
  }

  Future<String?> signIn(String email, String password) async {
    try {
      await Repository.signIn(email, password);
      await refresh();
      return null;
    } on AuthException catch (failure) {
      debugPrint('signIn failed: ${failure.statusCode} ${failure.code} ${failure.message}');
      return _authMessage(failure);
    } catch (failure) {
      debugPrint('signIn failed: $failure');
      return _networkOr(failure, 'مش قادرين ندخل دلوقتي. جرّب تاني.');
    }
  }

  Future<String?> signUp(String name, String email, String password) async {
    try {
      final bool signedIn = await Repository.signUp(name, email, password);
      if (!signedIn) {
        return 'الحساب اتعمل، بس محتاج تأكيد الإيميل قبل الدخول. افتح الرسالة اللي وصلتك وجرّب بعدها.';
      }
      await refresh();
      return null;
    } on AuthException catch (failure) {
      debugPrint('signUp failed: ${failure.statusCode} ${failure.code} ${failure.message}');
      return _authMessage(failure);
    } catch (failure) {
      debugPrint('signUp failed: $failure');
      return _networkOr(failure, 'مش قادرين نعمل الحساب دلوقتي. جرّب تاني.');
    }
  }

  Future<void> signOut() async {
    await Repository.signOut();
  }

  /// Turns a Supabase auth failure into a sentence that says what actually
  /// happened. Anything unmapped keeps the server's own words, so a real error
  /// is never replaced by a generic one.
  String _authMessage(AuthException failure) {
    final String code = (failure.code ?? '').toLowerCase();
    final String text = failure.message.toLowerCase();
    bool has(String needle) => code.contains(needle) || text.contains(needle);

    if (has('user_already_exists') || has('email_exists') || has('already registered') || has('already been registered')) {
      return 'الإيميل ده معمول بيه حساب قبل كده. سجّل الدخول بدل ما تعمل حساب.';
    }
    if (has('over_email_send_rate_limit') || has('rate limit') || has('too many requests')) {
      return 'بعتنالك رسائل كتير في وقت قصير. استنى شوية وجرّب تاني.';
    }
    if (has('signup_disabled') || has('signups not allowed')) {
      return 'التسجيل مقفول دلوقتي على المنصة. كلّم صاحب المنصة.';
    }
    if (has('weak_password') || has('password should be at least') || has('password is too short')) {
      return 'كلمة السر ضعيفة. لازم 8 حروف على الأقل.';
    }
    if (has('email_address_invalid') || has('validation_failed') || has('unable to validate email') || has('is invalid')) {
      return 'الإيميل مش صحيح. اتأكد منه وجرّب تاني.';
    }
    if (has('email not confirmed')) {
      return 'لازم تأكد الإيميل من الرسالة اللي وصلتك الأول.';
    }
    if (has('database error saving new user') || has('database error')) {
      return 'السيرفر رفض يحفظ الحساب. جرّب تاني، ولو كرر معاك قول لصاحب المنصة إن التسجيل بيرجع خطأ من قاعدة البيانات.';
    }
    if (has('invalid login credentials') || has('invalid_credentials')) {
      return 'الإيميل أو كلمة السر غلط.';
    }
    return 'السيرفر رد بخطأ: ${failure.message}';
  }

  String _networkOr(Object failure, String fallback) {
    final String text = failure.toString().toLowerCase();
    // A resolver failure carries the reason for each attempt; keep it instead of
    // replacing it with "no connection", which tells nobody anything.
    if (text.contains('failed host lookup') || text.contains('dns over https')) {
      return 'مش قادرين نوصل للسيرفر. $failure';
    }
    if (text.contains('socketexception') ||
        text.contains('failed host lookup') ||
        text.contains('clientexception') ||
        text.contains('timeout') ||
        text.contains('connection')) {
      return 'مفيش اتصال بالإنترنت. اتأكد من الشبكة وجرّب تاني.';
    }
    return '$fallback ($failure)';
  }
}
