"""Generate Hinglish (hi-IN-MadhurNeural) audio, mixed MP3s, VTT captions & manifest for Backend Masterclass."""

from __future__ import annotations

import asyncio
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "audio"))

import generate_assets as ga  # noqa: E402

ga.VOICE = "hi-IN-MadhurNeural"
ga.RATE = "-2%"

BASE_SCENES_JSON = ROOT / "content" / "narration" / "scenes.json"
HINGLISH_JSON = ROOT / "content" / "narration" / "scenes-hinglish.json"

VIDEO_SCENES_JSON = ROOT / "video" / "src" / "scenes-hinglish.json"
VIDEO_MANIFEST_JSON = ROOT / "video" / "src" / "timing-manifest-hinglish.json"
WEB_SCENES_JSON = ROOT / "web" / "src" / "data" / "scenes-hinglish.json"

VIDEO_AUDIO_DIR = ROOT / "video" / "public" / "audio" / "hinglish"
OUTPUT_SUBTITLES = ROOT / "output" / "subtitles"
WEB_VIDEO_DIR = ROOT / "web" / "public" / "video"

FPS = 30
PADDING_SEC = 1.2


async def run_all() -> None:
    ga.ensure_dirs()
    VIDEO_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    WEB_VIDEO_DIR.mkdir(parents=True, exist_ok=True)

    base_scenes = json.loads(BASE_SCENES_JSON.read_text(encoding="utf-8"))
    hinglish_list = json.loads(HINGLISH_JSON.read_text(encoding="utf-8"))

    merged_scenes = []
    for base_s in base_scenes:
        h_match = next((h for h in hinglish_list if h["id"] == base_s["id"]), None)
        merged = dict(base_s)
        if h_match:
            merged["title"] = h_match["title"]
            merged["narration"] = h_match["narration"]
        merged_scenes.append(merged)

    VIDEO_SCENES_JSON.write_text(json.dumps(merged_scenes, indent=2, ensure_ascii=False), encoding="utf-8")
    WEB_SCENES_JSON.write_text(json.dumps(merged_scenes, indent=2, ensure_ascii=False), encoding="utf-8")

    bgm_path = ga.MUSIC_DIR / "ambient-bgm.wav"
    if not bgm_path.exists():
        ga.generate_ambient_bgm(bgm_path, duration_sec=60.0)

    manifest_scenes = []
    vtt_blocks = ["WEBVTT\n"]
    srt_blocks = []
    cue_idx = 1
    current_sec = 0.0
    current_frame = 0

    for scene in merged_scenes:
        sid = scene["id"]
        h_id = f"{sid}-hinglish"
        h_scene = dict(scene, id=h_id)
        mixed_mp3 = ga.MIXED_DIR / f"{h_id}.mp3"
        pub_mp3 = VIDEO_AUDIO_DIR / f"{sid}.mp3"
        srt_file = ga.NARRATION_DIR / f"{h_id}.srt"

        if pub_mp3.exists() and srt_file.exists() and mixed_mp3.exists():
            print(f"[{sid}] Already synthesized, reusing cached audio...")
        else:
            for attempt in range(1, 4):
                try:
                    print(f"[{sid}] Synthesizing Hinglish ({ga.VOICE}, attempt {attempt})...")
                    await ga.synthesize_scene(h_scene)
                    print(f"[{sid}] Mixing narration + BGM...")
                    ga.mix_scene(h_id, bgm_path)
                    pub_mp3.write_bytes(mixed_mp3.read_bytes())
                    break
                except Exception as exc:
                    if attempt == 3:
                        raise
                    print(f"[{sid}] Retrying after error: {exc}")
                    await asyncio.sleep(2.0 * attempt)

        dur_sec = ga.probe_duration(mixed_mp3)
        dur_frames = int(round((dur_sec + PADDING_SEC) * FPS))

        scene_srt = (ga.NARRATION_DIR / f"{h_id}.srt").read_text(encoding="utf-8").strip()
        if scene_srt:
            for block in scene_srt.split("\n\n"):
                lines = block.strip().splitlines()
                if len(lines) < 3 or "-->" not in lines[1]:
                    continue
                s_str, e_str = [x.strip() for x in lines[1].split("-->")]
                s_sec = ga.parse_srt_time(s_str) + current_sec
                e_sec = ga.parse_srt_time(e_str) + current_sec
                text = "\n".join(lines[2:])
                srt_blocks.append(f"{cue_idx}\n{ga.format_srt_time(s_sec)} --> {ga.format_srt_time(e_sec)}\n{text}")
                vtt_blocks.append(f"{ga.format_vtt_time(s_sec)} --> {ga.format_vtt_time(e_sec)}\n{text}")
                cue_idx += 1

        manifest_scenes.append({
            "id": sid,
            "number": scene["number"],
            "title": scene["title"],
            "moduleRef": scene["moduleRef"],
            "durationSec": round(dur_sec, 3),
            "durationFrames": dur_frames,
            "startSec": round(current_sec, 3),
            "startFrame": current_frame,
            "audioFile": f"audio/hinglish/{sid}.mp3",
        })
        current_sec += dur_frames / FPS
        current_frame += dur_frames
        print(f"[{sid}] Done -> duration={dur_sec:.2f}s, frames={dur_frames}")

    manifest = {
        "fps": FPS,
        "paddingSec": PADDING_SEC,
        "totalDurationSec": round(current_sec, 3),
        "totalFrames": current_frame,
        "scenes": manifest_scenes,
    }
    VIDEO_MANIFEST_JSON.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    (OUTPUT_SUBTITLES / "backend-masterclass-hinglish.srt").write_text("\n\n".join(srt_blocks) + "\n", encoding="utf-8")
    vtt_text = "\n\n".join(vtt_blocks) + "\n"
    (OUTPUT_SUBTITLES / "backend-masterclass-hinglish.vtt").write_text(vtt_text, encoding="utf-8")
    (WEB_VIDEO_DIR / "backend-masterclass-hinglish.vtt").write_text(vtt_text, encoding="utf-8")
    print(f"All {len(manifest_scenes)} Hinglish Backend scenes done! Total frames: {current_frame}")


if __name__ == "__main__":
    asyncio.run(run_all())
