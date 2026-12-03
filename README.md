# Backend Development Studio

**Learn Node.js, Express, MongoDB, Mongoose, MySQL, and JWT from the Ground Up**  
*Source: `node(1).php` (34 Backend Topics + JWT Authentication)*

## Project Structure
- `web/` — React + TypeScript + Vite interactive learning studio (Dashboard, Video Player, 17-Module 9-Step Teaching Loop, Visualizers, CodeMirror Playground + API/DB Simulator, Quizzes, `localStorage` Progress)
- `video/` — Remotion 1920x1080 30fps motion-graphics video project (17 animated scenes + Masterclass composition)
- `backend-projects/` — 7 runnable Node.js projects (`node-basics`, `express-api`, `mongodb-crud`, `mongoose-project`, `mysql-sequelize`, `jwt-demo`, `playful-shop`)
- `content/` — `course-data.json`, `source-coverage.md`, and `narration/scenes.json` + `timing-manifest.json`
- `scripts/audio/` — Edge-TTS (`en-IN-PrabhatNeural`) + FFmpeg audio mixing pipeline
- `output/` — `backend-masterclass-1080p.mp4`, 17 `chapters/` MP4s, `.srt`/`.vtt` subtitles, narration audio, and `course-transcript.md`
- `docs/` — `course-outline.md`, `installation-report.md`, `final-qa-report.md`
- `.agents/skills/` — 14 official Remotion skills + 5 custom backend teaching & QA skills

## Quick Commands (Windows PowerShell)

### 1. Start the Interactive Website
```powershell
cd "d:\New Drive E\wscube\backend-development-studio\web"
npm install
npm run dev
```

### 2. Open Remotion Video Studio
```powershell
cd "d:\New Drive E\wscube\backend-development-studio\video"
npm install
npm run dev
```

### 3. Run Backend Node.js Examples
```powershell
cd "d:\New Drive E\wscube\backend-development-studio\backend-projects"
node node-basics/index.js --demo
node node-basics/fs-demo.js
```
