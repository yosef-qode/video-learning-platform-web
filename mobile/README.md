# تطبيق منهاج (Flutter)

The student app. Same Supabase project and the same accounts as the web; it reads
published courses, their sections and lecture metadata, the student's subscription
state, and which lectures they marked as watched.

Playback is a placeholder on purpose: no video provider is chosen yet, and a plain
storage URL would hand the file out, so nothing here downloads or streams a lecture.

## Run

```bash
cd mobile
flutter pub get
flutter run          # device or emulator
flutter build apk --release
```

Supabase URL and anon key default to the project in `lib/env.dart`; override them with
`--dart-define=SUPABASE_URL=... --dart-define=SUPABASE_ANON_KEY=...`.

## Database

Run `supabase/migrations/0003_app_progress.sql` once in the Supabase SQL editor
(after 0001 and 0002). It adds `lecture_progress` and lets a student read their own
subscription row.

## Builds

`.github/workflows/mobile.yml` runs `flutter analyze`, builds a release APK and a web
build on every push that touches `mobile/`, and attaches the APK to the `mobile-latest`
release.
