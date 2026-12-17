#!/usr/bin/env bash
# Fails the build when a bundled video would not play on a plain Android phone.
# Android's decoder wants H.264 Baseline or Main at level <= 3.1, yuv420p 8-bit, AAC-LC
# audio at 44.1 kHz, and the moov atom at the front of the file. A clip outside that set
# is refused here instead of on a student's device.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
command -v ffprobe >/dev/null || { echo "ffprobe is missing; install ffmpeg" >&2; exit 1; }

python3 - "$root" <<'PY'
import json
import pathlib
import subprocess
import sys

root = pathlib.Path(sys.argv[1])
files = sorted(
    p for pattern in ("*.mp4", "*.m4v", "*.mov") for p in (root / "assets").rglob(pattern)
)
if not files:
    print("no bundled video assets")
    raise SystemExit(0)

allowed_profiles = {"Constrained Baseline", "Baseline", "Main"}
problems = []
for path in files:
    rel = path.relative_to(root)
    probe = json.loads(
        subprocess.run(
            ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
            check=True,
            capture_output=True,
            text=True,
        ).stdout
    )
    video = next((s for s in probe["streams"] if s.get("codec_type") == "video"), None)
    audio = next((s for s in probe["streams"] if s.get("codec_type") == "audio"), None)
    print(f"== {rel}")
    if video is None:
        problems.append(f"{rel}: no video stream")
        continue
    print(
        f"   video: {video.get('codec_name')} profile={video.get('profile')} "
        f"level={video.get('level')} pix_fmt={video.get('pix_fmt')} "
        f"{video.get('width')}x{video.get('height')} fps={video.get('r_frame_rate')}"
    )
    if audio is not None:
        print(
            f"   audio: {audio.get('codec_name')} profile={audio.get('profile')} "
            f"rate={audio.get('sample_rate')} channels={audio.get('channels')}"
        )
    else:
        print("   audio: none")

    if video.get("codec_name") != "h264":
        problems.append(f"{rel}: video codec {video.get('codec_name')}, expected h264")
    if video.get("profile") not in allowed_profiles:
        problems.append(f"{rel}: profile {video.get('profile')} is outside Baseline/Main")
    if int(video.get("level") or 99) > 31:
        problems.append(f"{rel}: level {video.get('level')} is above 3.1")
    if video.get("pix_fmt") != "yuv420p":
        problems.append(f"{rel}: pix_fmt {video.get('pix_fmt')}, expected yuv420p")
    if audio is not None:
        if audio.get("codec_name") != "aac":
            problems.append(f"{rel}: audio codec {audio.get('codec_name')}, expected aac")
        if audio.get("profile") != "LC":
            problems.append(f"{rel}: audio profile {audio.get('profile')}, expected LC")
        if str(audio.get("sample_rate")) != "44100":
            problems.append(f"{rel}: audio rate {audio.get('sample_rate')}, expected 44100")

    head = path.open("rb").read(2_000_000)
    moov, mdat = head.find(b"moov"), head.find(b"mdat")
    if moov == -1 or (mdat != -1 and moov > mdat):
        problems.append(f"{rel}: moov atom is not at the front (moov={moov}, mdat={mdat})")

if problems:
    print("\n".join(f"FAIL {p}" for p in problems), file=sys.stderr)
    raise SystemExit(1)
print("all bundled video assets are in the safe format")
PY
