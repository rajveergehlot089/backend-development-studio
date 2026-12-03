# Final QA Report — Backend Development Studio

**Date:** 2026-12-01

## 1. Video QA (`ffprobe` + `ffmpeg`) — PASS
- **Master MP4:** `output/backend-masterclass-1080p.mp4`
  - Video: `h264`, `1920x1080`, `30/1` fps
  - Audio: `aac`
  - Duration: `966.875s` (~16m 07s), Size: `64,616,633` bytes (~61.6 MB)
- **Chapter MP4s:** `17 / 17` (`output/chapters/scene-01.mp4` .. `scene-17.mp4`)
- **Non-black Frame Checks:** `scene-01.png` (372,263 B), `scene-06.png` (363,177 B), `scene-16.png` (380,710 B)
- **Subtitles:** `output/subtitles/backend-masterclass.srt` & `.vtt` (published to `web/public/video/`)

## 2. Backend Examples QA — PASS
- All 15 `.js` files across `backend-projects/` passed `node --check` (exit code 0).
- `node-basics/index.js --demo` and `node-basics/fs-demo.js` executed cleanly (exit code 0).

## 3. Website Build QA — PASS
- `npm run build` (`tsc && vite build`) in `web/` exited with code `0` (`2236` modules transformed in `539ms`, 0 TypeScript errors).
