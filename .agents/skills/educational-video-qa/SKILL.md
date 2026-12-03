---
name: educational-video-qa
description: Quality assurance standards for 1920x1080 30fps H.264/AAC Remotion renders, SRT/VTT captions, audio normalization, and non-black frame verification.
---

# Educational Video QA Skill
- Verify `1920x1080`, `30/1` fps, `h264`, `aac` via `ffprobe`.
- Verify video duration >= measured narration audio duration.
- Extract representative PNG frames via `ffmpeg` and confirm non-black, readable code and captions.
