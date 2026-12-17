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

## Signing (demo key)

Release builds are signed with a fixed demo keystore committed at
`mobile/android/app/minhaj-demo.jks`, so each APK installs as an update over the
previous one instead of asking for an uninstall.

| | |
|---|---|
| Keystore | `mobile/android/app/minhaj-demo.jks` (JKS) |
| Alias | `minhaj` |
| Store password | `minhaj-demo-2026` |
| Key password | `minhaj-demo-2026` |
| Certificate SHA-256 | `9D:EA:74:AC:96:6E:9D:47:D8:47:92:9D:42:0B:64:41:56:7E:7D:23:85:26:26:2E:9F:24:64:7A:F6:6E:6F:D6` |

**This is a demo key for test builds only.** It is committed to a public
repository, so it is not a secret and anyone can sign an APK with it. A real
Play Store release needs its own key, generated separately, kept out of the
repo, and handed to Play App Signing; do not reuse this one for anything that
ships to users.

Builds published before this key was introduced were signed with a debug key
that CI regenerated on every run, so the first install of this one needs a
single uninstall. Every build after that installs over the last one.
