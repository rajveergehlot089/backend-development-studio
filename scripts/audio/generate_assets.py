import asyncio
import json
import math
import os
import re
import shutil
import struct
import subprocess
import wave
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[2]
SCENES_JSON = ROOT / "content" / "narration" / "scenes.json"

NARRATION_DIR = ROOT / "assets" / "audio" / "narration"
MUSIC_DIR = ROOT / "assets" / "audio" / "music"
SFX_DIR = ROOT / "assets" / "audio" / "sfx"
MIXED_DIR = ROOT / "assets" / "audio" / "mixed"

VIDEO_PUBLIC_AUDIO = ROOT / "video" / "public" / "audio"
VIDEO_SRC_MANIFEST = ROOT / "video" / "src" / "timing-manifest.json"
CONTENT_MANIFEST = ROOT / "content" / "narration" / "timing-manifest.json"

OUTPUT_NARRATION = ROOT / "output" / "narration"
OUTPUT_SUBTITLES = ROOT / "output" / "subtitles"
OUTPUT_TRANSCRIPT = ROOT / "output" / "transcript"

VOICE = "en-IN-PrabhatNeural"
RATE = "-4%"
FPS = 30
PADDING_SEC = 1.2


def ensure_dirs():
    for d in [
        NARRATION_DIR,
        MUSIC_DIR,
        SFX_DIR,
        MIXED_DIR,
        VIDEO_PUBLIC_AUDIO,
        OUTPUT_NARRATION,
        OUTPUT_SUBTITLES,
        OUTPUT_TRANSCRIPT,
    ]:
        d.mkdir(parents=True, exist_ok=True)
    VIDEO_SRC_MANIFEST.parent.mkdir(parents=True, exist_ok=True)


def clean_for_tts(text: str) -> str:
    text = text.replace("**", "").replace("`", "")
    # Pronounce common tech acronyms & identifiers naturally
    text = re.sub(r"\.json\b", " dot jay-son", text, flags=re.IGNORECASE)
    text = re.sub(r"\bJSON\b", "jay-son", text)
    text = re.sub(r"\bjson\b", "jay-son", text)
    text = re.sub(r"\bOOP\b", "O-O-P", text)
    text = re.sub(r"\bAPI\b", "A-P-I", text)
    text = re.sub(r"\breq\.body\b", "request dot body", text)
    text = re.sub(r"\breq\.params\b", "request dot params", text)
    text = re.sub(r"\breq\.query\b", "request dot query", text)
    text = re.sub(r"\bres\.status\b", "response dot status", text)
    text = re.sub(r"\bres\.json\b", "response dot jay-son", text)
    # Pronounce math operators so TTS doesn't silently drop them
    text = re.sub(r"\(\s*([A-Za-z0-9_]+)\s*-\s*([A-Za-z0-9_]+)\s*\)\s*\*\s*([A-Za-z0-9_]+)", r"\1 minus \2, times \3", text)
    text = re.sub(r"([A-Za-z0-9_]+)\s*-\s*1\b", r"\1 minus 1", text)
    text = re.sub(r"\s\*\s", " times ", text)
    text = re.sub(r"\s=\s", " equals ", text)
    return text


def generate_ambient_bgm(path: Path, duration_sec: float = 30.0, sample_rate: int = 44100):
    """Generate a soft, warm ambient pad BGM using sine waves."""
    num_samples = int(duration_sec * sample_rate)
    # Warm Cmaj9 / Am9 pad frequencies
    freqs = [130.81, 196.00, 246.94, 293.66, 329.63]
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        frames = bytearray()
        fade_samples = int(2.0 * sample_rate)
        for i in range(num_samples):
            t = i / sample_rate
            # Gentle LFO modulation
            lfo = 0.85 + 0.15 * math.sin(2 * math.pi * 0.12 * t)
            val = 0.0
            for idx, f in enumerate(freqs):
                val += math.sin(2 * math.pi * f * t + idx * 0.7) / len(freqs)
            # Fade in and fade out for seamless loop
            env = 1.0
            if i < fade_samples:
                env = i / fade_samples
            elif i > num_samples - fade_samples:
                env = (num_samples - i) / fade_samples
            sample = int(max(-1.0, min(1.0, val * lfo * env * 0.35)) * 32767)
            frames.extend(struct.pack("<h", sample))
        wf.writeframes(bytes(frames))


def generate_chime(path: Path, duration_sec: float = 0.8, sample_rate: int = 44100):
    """Generate a subtle transition chime."""
    num_samples = int(duration_sec * sample_rate)
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        frames = bytearray()
        for i in range(num_samples):
            t = i / sample_rate
            env = math.exp(-5.0 * t)
            val = 0.6 * math.sin(2 * math.pi * 587.33 * t) + 0.4 * math.sin(2 * math.pi * 880.0 * t)
            sample = int(max(-1.0, min(1.0, val * env * 0.4)) * 32767)
            frames.extend(struct.pack("<h", sample))
        wf.writeframes(bytes(frames))


async def synthesize_scene(scene: dict):
    scene_id = scene["id"]
    mp3_path = NARRATION_DIR / f"{scene_id}.mp3"
    srt_path = NARRATION_DIR / f"{scene_id}.srt"
    text = clean_for_tts(scene["narration"])

    last_err = None
    for attempt in range(1, 6):
        try:
            communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
            submaker = edge_tts.SubMaker()
            tmp_mp3 = mp3_path.with_suffix(".mp3.tmp")
            with open(tmp_mp3, "wb") as f:
                async for chunk in communicate.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                        submaker.feed(chunk)
            if tmp_mp3.stat().st_size == 0:
                raise RuntimeError(f"Empty audio synthesized for {scene_id}")
            tmp_mp3.replace(mp3_path)
            srt_content = submaker.get_srt()
            srt_path.write_text(srt_content, encoding="utf-8")
            await asyncio.sleep(0.25)
            return
        except Exception as err:
            last_err = err
            wait_s = min(15, 2 * attempt)
            print(f"  [retry {attempt}/5] {scene_id} failed ({err}); waiting {wait_s}s...")
            await asyncio.sleep(wait_s)
    raise last_err


async def synthesize_all(scenes: list):
    for scene in scenes:
        print(f"Synthesizing {scene['id']} ({scene['title']})...")
        await synthesize_scene(scene)


def mix_scene(scene_id: str, bgm_path: Path):
    narr_path = NARRATION_DIR / f"{scene_id}.mp3"
    mixed_path = MIXED_DIR / f"{scene_id}.mp3"
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(narr_path),
        "-stream_loop",
        "-1",
        "-i",
        str(bgm_path),
        "-filter_complex",
        "[0:a]loudnorm=I=-16:TP=-1.5:LRA=11[narr];[1:a]volume=0.05[bgm];[narr][bgm]amix=inputs=2:duration=first:dropout_transition=2[out]",
        "-map",
        "[out]",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        str(mixed_path),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def probe_duration(path: Path) -> float:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]
    out = subprocess.check_output(cmd, text=True).strip()
    return float(out)


def parse_srt_time(ts: str) -> float:
    h, m, s_ms = ts.split(":")
    s, ms = s_ms.split(",")
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000.0


def format_srt_time(sec: float) -> str:
    ms_total = int(round(sec * 1000))
    h = ms_total // 3600000
    ms_total %= 3600000
    m = ms_total // 60000
    ms_total %= 60000
    s = ms_total // 1000
    ms = ms_total % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def format_vtt_time(sec: float) -> str:
    return format_srt_time(sec).replace(",", ".")


def build_combined_subtitles(scenes: list, manifest_scenes: list):
    srt_blocks = []
    vtt_blocks = ["WEBVTT\n"]
    cue_idx = 1

    for scene, m in zip(scenes, manifest_scenes):
        scene_srt = (NARRATION_DIR / f"{scene['id']}.srt").read_text(encoding="utf-8").strip()
        if not scene_srt:
            continue
        offset = m["startSec"]
        for block in re.split(r"\n\s*\n", scene_srt):
            lines = block.strip().splitlines()
            if len(lines) < 3:
                continue
            time_line = lines[1]
            if "-->" not in time_line:
                continue
            start_str, end_str = [x.strip() for x in time_line.split("-->")]
            start_sec = parse_srt_time(start_str) + offset
            end_sec = parse_srt_time(end_str) + offset
            text = "\n".join(lines[2:])
            srt_blocks.append(
                f"{cue_idx}\n{format_srt_time(start_sec)} --> {format_srt_time(end_sec)}\n{text}"
            )
            vtt_blocks.append(
                f"{format_vtt_time(start_sec)} --> {format_vtt_time(end_sec)}\n{text}"
            )
            cue_idx += 1

    (OUTPUT_SUBTITLES / "backend-masterclass.srt").write_text(
        "\n\n".join(srt_blocks) + "\n", encoding="utf-8"
    )
    (OUTPUT_SUBTITLES / "backend-masterclass.vtt").write_text(
        "\n\n".join(vtt_blocks) + "\n", encoding="utf-8"
    )


def build_transcript(scenes: list, manifest: dict):
    lines = [
        "# Backend Development Studio — Complete Course Transcript",
        "",
        f"- **Voice**: {VOICE} (rate {RATE})",
        f"- **Total Scenes**: {len(scenes)}",
        f"- **Total Runtime**: {manifest['totalDurationSec']:.2f}s ({manifest['totalDurationSec'] / 60:.2f} min)",
        "",
        "---",
        "",
    ]
    for scene, m in zip(scenes, manifest["scenes"]):
        start_mm = int(m["startSec"] // 60)
        start_ss = m["startSec"] % 60
        lines.append(
            f"## Scene {scene['number']:02d}: {scene['title']} (`{start_mm:02d}:{start_ss:05.2f}` — {m['durationSec']:.2f}s)"
        )
        lines.append("")
        lines.append(scene["narration"])
        lines.append("")
        if scene.get("keyTakeaways"):
            lines.append("**Key Takeaways:**")
            for kt in scene["keyTakeaways"]:
                lines.append(f"- {kt}")
            lines.append("")
    (OUTPUT_TRANSCRIPT / "course-transcript.md").write_text(
        "\n".join(lines), encoding="utf-8"
    )


def main():
    ensure_dirs()
    scenes = json.loads(SCENES_JSON.read_text(encoding="utf-8"))
    print(f"Loaded {len(scenes)} scenes.")

    bgm_path = MUSIC_DIR / "ambient-bgm.wav"
    chime_path = SFX_DIR / "chime.wav"
    print("Generating ambient BGM and chime...")
    generate_ambient_bgm(bgm_path)
    generate_chime(chime_path)

    asyncio.run(synthesize_all(scenes))

    manifest_scenes = []
    current_sec = 0.0
    current_frame = 0

    for scene in scenes:
        sid = scene["id"]
        print(f"Mixing and probing {sid}...")
        mix_scene(sid, bgm_path)
        mixed_file = MIXED_DIR / f"{sid}.mp3"
        dur_sec = probe_duration(mixed_file)
        dur_frames = math.ceil((dur_sec + PADDING_SEC) * FPS)

        manifest_scenes.append(
            {
                "id": sid,
                "number": scene["number"],
                "title": scene["title"],
                "moduleRef": scene.get("moduleRef", ""),
                "durationSec": round(dur_sec, 3),
                "durationFrames": dur_frames,
                "startSec": round(current_sec, 3),
                "startFrame": current_frame,
                "audioFile": f"audio/{sid}.mp3",
            }
        )
        current_sec += dur_sec + PADDING_SEC
        current_frame += dur_frames

        shutil.copy2(mixed_file, VIDEO_PUBLIC_AUDIO / f"{sid}.mp3")
        shutil.copy2(mixed_file, OUTPUT_NARRATION / f"{sid}.mp3")

    manifest = {
        "fps": FPS,
        "paddingSec": PADDING_SEC,
        "totalDurationSec": round(current_sec, 3),
        "totalFrames": current_frame,
        "scenes": manifest_scenes,
    }
    manifest_json = json.dumps(manifest, indent=2)
    CONTENT_MANIFEST.write_text(manifest_json, encoding="utf-8")
    VIDEO_SRC_MANIFEST.write_text(manifest_json, encoding="utf-8")

    build_combined_subtitles(scenes, manifest_scenes)
    build_transcript(scenes, manifest)

    print("\n--- TIMING SUMMARY ---")
    for m in manifest_scenes:
        print(f"{m['id']}: {m['durationSec']:.3f}s ({m['durationFrames']} frames) - {m['title']}")
    print(f"Total Runtime (with {PADDING_SEC}s padding/scene): {manifest['totalDurationSec']:.3f}s ({manifest['totalFrames']} frames)")


if __name__ == "__main__":
    main()
