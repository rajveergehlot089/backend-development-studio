$ErrorActionPreference = "Stop"
$Root = "d:\New Drive E\wscube\backend-development-studio"
$VenvPy = "d:\New Drive E\wscube\python-learning-studio\.venv\Scripts\python.exe"

Write-Host "1. Generating Edge TTS audio + VTT captions for 15 Backend LMS classes..."
& $VenvPy "$Root\scripts\audio\generate_lms_assets.py"

Write-Host "2. Rendering 15 separate 1080p MP4 videos with Remotion..."
Set-Location "$Root\video"
1..15 | ForEach-Object {
    $id = "lms-class-{0:D2}" -f $_
    Write-Host "Rendering $id.mp4..."
    npx remotion render src/index.ts $id "../output/lms-classes/$id.mp4" --codec h264 --audio-codec aac
    Copy-Item "$Root\output\lms-classes\$id.mp4" "$Root\web\public\video\lms-classes\$id.mp4" -Force
}

Write-Host "3. Building web app & deploying to Vercel..."
Set-Location "$Root\web"
npm run build
vercel --prod --yes

Write-Host "4. Pushing Backend Development Studio to GitHub..."
Set-Location "d:\New Drive E\wscube"
git subtree split --prefix=backend-development-studio -b backend-main
git push -u backend-origin backend-main:main --force
git branch -D backend-main

Write-Host "Done! All 15 LMS Backend class videos rendered, deployed to Vercel, and pushed to GitHub."
