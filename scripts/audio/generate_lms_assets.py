"""Generate Edge TTS audio, mixed MP3s, VTT captions & manifest for Backend LMS classes.

Supports both legacy single-slide classes and multi-step beginner classes in
two languages: Hinglish (hi-IN-MadhurNeural) and Simple English (en-IN-NeerjaNeural).
"""

from __future__ import annotations

import asyncio
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "audio"))

import generate_assets as ga  # noqa: E402

LMS_JSON = ROOT / "content" / "narration" / "lms-classes.json"
VIDEO_LMS_JSON = ROOT / "video" / "src" / "lms-classes.json"
WEB_LMS_JSON = ROOT / "web" / "src" / "data" / "lms-classes.json"
VIDEO_LMS_MANIFEST = ROOT / "video" / "src" / "lms-manifest.json"
WEB_LMS_DIR = ROOT / "web" / "public" / "video" / "lms-classes"
OUTPUT_LMS_DIR = ROOT / "output" / "lms-classes"

FPS = 30
PADDING_SEC = 1.2

LANG_VOICES = {
    "hinglish": ("hi-IN-MadhurNeural", "-3%"),
    "english": ("en-IN-NeerjaNeural", "-4%"),
}


def concat_mp3s(parts: list[Path], out_mp3: Path) -> None:
    list_file = out_mp3.with_suffix(".concat.txt")
    list_file.write_text(
        "\n".join(f"file '{p.resolve().as_posix()}'" for p in parts),
        encoding="utf-8",
    )
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(list_file), "-c", "copy", str(out_mp3)],
        check=True,
        capture_output=True,
    )
    list_file.unlink(missing_ok=True)


def shift_srt_to_vtt(srt_parts: list[tuple[Path, float]]) -> str:
    vtt_lines = ["WEBVTT", ""]
    for srt_path, offset_sec in srt_parts:
        offset_ms = int(round(offset_sec * 1000))
        lines = srt_path.read_text(encoding="utf-8").splitlines()
        i = 0
        while i < len(lines):
            line = lines[i].strip()
            if "-->" in line:
                start_s, end_s = [p.strip() for p in line.split("-->")]
                s_ms = ga.parse_srt_time(start_s) + offset_ms
                e_ms = ga.parse_srt_time(end_s) + offset_ms
                text_lines = []
                i += 1
                while i < len(lines) and lines[i].strip():
                    text_lines.append(lines[i].strip())
                    i += 1
                vtt_lines.append(f"{ga.format_vtt_time(s_ms)} --> {ga.format_vtt_time(e_ms)}")
                vtt_lines.extend(text_lines)
                vtt_lines.append("")
            i += 1
    return "\n".join(vtt_lines)


async def build_multistep_lang(item: dict, lang: str, bgm_path: Path, force: bool) -> dict:
    cid = item["id"]
    comp_id = f"{cid}-{lang}"
    voice, rate = LANG_VOICES[lang]
    ga.VOICE = voice
    ga.RATE = rate

    mixed_mp3 = ga.MIXED_DIR / f"{comp_id}.mp3"
    pub_mp3 = ga.VIDEO_PUBLIC_AUDIO / f"{comp_id}.mp3"
    steps_meta_path = ga.NARRATION_DIR / f"{comp_id}.steps.json"
    vtt_out = OUTPUT_LMS_DIR / f"{comp_id}.vtt"
    web_vtt_out = WEB_LMS_DIR / f"{comp_id}.vtt"

    if not force and mixed_mp3.exists() and steps_meta_path.exists() and vtt_out.exists():
        print(f"[{comp_id}] Reusing existing multi-step audio/captions.")
        steps_timing = json.loads(steps_meta_path.read_text(encoding="utf-8"))
        dur_sec = ga.probe_duration(mixed_mp3)
        dur_frames = sum(s["durationFrames"] for s in steps_timing)
        web_vtt_out.write_text(vtt_out.read_text(encoding="utf-8"), encoding="utf-8")
        pub_mp3.write_bytes(mixed_mp3.read_bytes())
    else:
        step_mp3s: list[Path] = []
        srt_parts: list[tuple[Path, float]] = []
        steps_timing = []
        cursor_sec = 0.0
        cursor_frame = 0

        for idx, step in enumerate(item["steps"]):
            step_id = f"{comp_id}-step-{idx}"
            narration_text = step.get("narrationEnglish" if lang == "english" else "narration", "")
            await ga.synthesize_scene({"id": step_id, "narration": narration_text})
            step_mp3 = ga.NARRATION_DIR / f"{step_id}.mp3"
            step_srt = ga.NARRATION_DIR / f"{step_id}.srt"
            step_dur = ga.probe_duration(step_mp3)
            step_frames = max(30, int(round(step_dur * FPS)))

            step_mp3s.append(step_mp3)
            srt_parts.append((step_srt, cursor_sec))
            steps_timing.append({
                "title": step["title"],
                "badge": step["badge"],
                "explanation": step["explanation"],
                "code": step["code"],
                "output": step["output"],
                "narration": narration_text,
                "startFrame": cursor_frame,
                "durationFrames": step_frames,
            })
            cursor_sec += step_dur
            cursor_frame += step_frames

        # Add padding to final step so audio tail never clips
        steps_timing[-1]["durationFrames"] += int(round(PADDING_SEC * FPS))
        total_frames = sum(s["durationFrames"] for s in steps_timing)

        combined_raw = ga.NARRATION_DIR / f"{comp_id}.mp3"
        concat_mp3s(step_mp3s, combined_raw)
        ga.mix_scene(comp_id, bgm_path)
        pub_mp3.write_bytes(mixed_mp3.read_bytes())

        vtt_text = shift_srt_to_vtt(srt_parts)
        vtt_out.write_text(vtt_text, encoding="utf-8")
        web_vtt_out.write_text(vtt_text, encoding="utf-8")
        steps_meta_path.write_text(json.dumps(steps_timing, indent=2, ensure_ascii=False), encoding="utf-8")

        dur_sec = ga.probe_duration(mixed_mp3)
        dur_frames = total_frames
        print(f"[{comp_id}] Built {len(steps_timing)} steps -> {dur_sec:.2f}s ({dur_frames} frames)")

    return {
        "id": comp_id,
        "baseId": cid,
        "lang": lang,
        "number": item["number"],
        "title": item["title"],
        "moduleRef": item["moduleRef"],
        "durationSec": round(dur_sec, 3),
        "durationFrames": dur_frames,
        "startSec": 0.0,
        "startFrame": 0,
        "audioFile": f"audio/{comp_id}.mp3",
        "stepsTiming": steps_timing,
    }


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
        if item.get("steps"):
            for lang in ("hinglish", "english"):
                manifest_scenes.append(await build_multistep_lang(item, lang, bgm_path, force))
        else:
            cid = item["id"]
            ga.VOICE = "hi-IN-MadhurNeural"
            ga.RATE = "-3%"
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
                print(f"[{cid}] Reusing existing audio/captions.")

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
