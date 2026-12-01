---
name: 1hour-3d-cinema-engine
description: Free automated 30–60 minute 3D cinematic animation video generator (Hindi/English) using Edge-TTS, Pollinations Flux images and FFmpeg Ken Burns motion. Use when the user asks for a long-form / 1-hour 3D animated story, movie or documentary video without paid APIs or manual YT Create tapping.
---

# 1-Hour 3D Cinema Engine

Never suggest tapping YT Create 400+ times (it makes 8-sec clips only). Run this local pipeline instead.

## Requirements (user's laptop — Windows/Mac/Linux)
- Python 3.10+, `pip install edge-tts`
- FFmpeg + ffprobe on PATH (Windows: `winget install Gyan.FFmpeg`)
- Internet to `speech.platform.bing.com` (TTS) and `image.pollinations.ai` (images).
  Cloud sandboxes usually block both → use `--offline-test` there.

## Plan
- 60 min = 240 scenes × ~15 s (or 120 × 30 s), 6 chapters × 40 scenes.
- ~35–40 Hindi words per 15-s scene (~9,000 words total).
- Style lock is auto-appended to every prompt by `engine.py`:
  `3D cinematic animation, Unreal Engine 5 and Pixar feature film style, volumetric god rays, rich subsurface scattering, dramatic rim lighting, 8k octane render, shallow depth of field, ultra-detailed textures, no text, no watermark`

## Step 1 — Write `scenes.json` (chapter by chapter)
Generate one chapter (40 scenes) per turn to avoid output limits; append to the same file.
Each item:
```json
{"scene_id": "001",
 "narration_hi": "हिंदी कथा, 35–40 शब्द",
 "visual_prompt": "English: SAME fixed character description + setting + shot type + lighting",
 "camera_motion": "zoom_in | zoom_out | pan_left | pan_right"}
```
Character consistency: define each character once (age, face, hair, outfit, colors) and paste that exact text into every prompt where they appear. See `sample_scenes.json`.

## Step 2 — Run
```bash
python engine.py scenes.json --limit 5 --placeholder          # quick test, first 5 scenes
python engine.py scenes.json --out final_1hr_3d_movie.mp4 --music bgm.mp3
```
Flags: `--voice hi-IN-SwaraNeural` (female) / `en-IN-PrabhatNeural`, `--rate +5%`, `--workers 4`, `--placeholder` (gradient if an image fails), `--offline-test` (silent audio + gradients, no internet), env `IMG_URL` to swap image provider (must keep `{p} {w} {h} {s}`).

What it does (all resume-safe — re-run continues from where it stopped):
1. Edge-TTS voiceover per scene (parallel, retries) → `audio/`
2. Pollinations Flux 1280×720 keyframe per scene (fixed seed) → `images/`
3. Per-scene clip = audio length + 0.4 s, smooth zoompan motion, colour grade, vignette, fade in/out → `clips/`
4. Concat with `-c copy` (seconds) → optional BGM mixed at 12 % volume → final MP4

## Notes
- Render time: ~1–3 s CPU per clip-second on a normal laptop → 1 hr video ≈ 1–2 hr render.
- Pollinations is free but rate-limited; keep `--workers` ≤ 4. If it starts needing a key, set `IMG_URL` to another provider.
- Optional real motion for hero shots: generate 5–8 s clips in Kling/Hailuo/Veo and drop them in as `clips/clip_NNN.mp4` (1280×720, 25 fps, H.264 + AAC stereo 44.1 kHz) before re-running — existing clips are kept.
- YouTube: add chapters at each 10-min mark; use original story/characters only.
