"""Generate Edge TTS audio, mixed MP3s, VTT captions & manifest for the 15 Backend LMS classes."""

from __future__ import annotations

import asyncio
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "audio"))

import generate_assets as ga  # noqa: E402

# Use natural teacher-style Hinglish voice for newly generated LMS classes
ga.VOICE = "hi-IN-MadhurNeural"
ga.RATE = "-2%"

LMS_JSON = ROOT / "content" / "narration" / "lms-classes.json"
VIDEO_LMS_JSON = ROOT / "video" / "src" / "lms-classes.json"
WEB_LMS_JSON = ROOT / "web" / "src" / "data" / "lms-classes.json"
VIDEO_LMS_MANIFEST = ROOT / "video" / "src" / "lms-manifest.json"
WEB_LMS_DIR = ROOT / "web" / "public" / "video" / "lms-classes"
OUTPUT_LMS_DIR = ROOT / "output" / "lms-classes"

FPS = 30
PADDING_SEC = 1.2


async def run_all() -> None:
    ga.ensure_dirs()
    WEB_LMS_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_LMS_DIR.mkdir(parents=True, exist_ok=True)

    classes = json.loads(LMS_JSON.read_text(encoding="utf-8"))
    VIDEO_LMS_JSON.write_text(json.dumps(classes, indent=2, ensure_ascii=False), encoding="utf-8")
    WEB_LMS_JSON.write_text(json.dumps(classes, indent=2, ensure_ascii=False), encoding="utf-8")

    bgm_path = ga.MUSIC_DIR / "ambient-bgm.wav"
    if not bgm_path.exists():
        ga.generate_ambient_bgm(bgm_path, duration_sec=60.0)

    force = "--force" in sys.argv
    manifest_scenes = []
    for item in classes:
        cid = item["id"]
        mixed_mp3 = ga.MIXED_DIR / f"{cid}.mp3"
        pub_mp3 = ga.VIDEO_PUBLIC_AUDIO / f"{cid}.mp3"
        srt_path = ga.NARRATION_DIR / f"{cid}.srt"

        if force or not (mixed_mp3.exists() and srt_path.exists()):
            print(f"[{cid}] Synthesizing {item['title']}...")
            await ga.synthesize_scene(item)

            print(f"[{cid}] Mixing narration + BGM...")
            ga.mix_scene(cid, bgm_path)
            pub_mp3.write_bytes(mixed_mp3.read_bytes())
        else:
            print(f"[{cid}] Reusing existing audio/captions (pass --force to regenerate).")

        dur_sec = ga.probe_duration(mixed_mp3)
        dur_frames = int(round((dur_sec + PADDING_SEC) * FPS))
        vtt_lines = ["WEBVTT", ""]
        for ln in srt_path.read_text(encoding="utf-8").splitlines():
            vtt_lines.append(ln.replace(",", ".") if "-->" in ln else ln)
        vtt_text = "\n".join(vtt_lines)
        (OUTPUT_LMS_DIR / f"{cid}.vtt").write_text(vtt_text, encoding="utf-8")
        (WEB_LMS_DIR / f"{cid}.vtt").write_text(vtt_text, encoding="utf-8")

        manifest_scenes.append({
            "id": cid,
            "number": item["number"],
            "title": item["title"],
            "moduleRef": item["moduleRef"],
            "durationSec": round(dur_sec, 3),
            "durationFrames": dur_frames,
            "startSec": 0.0,
            "startFrame": 0,
            "audioFile": f"audio/{cid}.mp3",
        })
        print(f"[{cid}] Done -> duration={dur_sec:.2f}s, frames={dur_frames}")

    manifest = {
        "fps": FPS,
        "paddingSec": PADDING_SEC,
        "totalDurationSec": round(sum(s["durationSec"] for s in manifest_scenes), 3),
        "totalFrames": sum(s["durationFrames"] for s in manifest_scenes),
        "scenes": manifest_scenes,
    }
    VIDEO_LMS_MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Wrote:", VIDEO_LMS_MANIFEST)


if __name__ == "__main__":
    asyncio.run(run_all())
