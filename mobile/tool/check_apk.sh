#!/usr/bin/env bash
# Guards the release APK itself, not the manifest in the tree: a release build
# only merges android/app/src/main, so a permission that lives in the debug
# manifest is silently absent from what students install.
set -euo pipefail

apk="${1:?usage: check_apk.sh path/to/app-release.apk}"
[ -f "$apk" ] || { echo "no APK at $apk" >&2; exit 1; }

sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
[ -n "$sdk" ] || { echo "set ANDROID_HOME or ANDROID_SDK_ROOT" >&2; exit 1; }
aapt="$(ls -1 "$sdk"/build-tools/*/aapt 2>/dev/null | sort -V | tail -1)"
[ -n "$aapt" ] || { echo "aapt not found under $sdk/build-tools" >&2; exit 1; }

dump="$("$aapt" dump permissions "$apk")"
echo "$dump"

status=0
for perm in android.permission.INTERNET; do
  if ! grep -q "name='$perm'" <<<"$dump"; then
    echo "MISSING $perm in $apk" >&2
    status=1
  fi
done
if [ "$status" -ne 0 ]; then
  echo "the release APK cannot reach the network; declare the permission in android/app/src/main/AndroidManifest.xml" >&2
  exit 1
fi

package="$("$aapt" dump badging "$apk" | sed -n "s/^package: name='\([^']*\)'.*/\1/p")"
echo "ok: $package declares INTERNET"
