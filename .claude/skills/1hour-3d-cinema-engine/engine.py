#!/usr/bin/env python3
"""1-Hour 3D Cinema Engine: scenes.json -> TTS + images + Ken Burns clips -> one MP4.

Usage:
  pip install edge-tts
  python engine.py scenes.json --out final_1hr_3d_movie.mp4 [--limit 5] [--music bgm.mp3]

Resume-safe: every step skips files that already exist.
"""
import argparse, asyncio, json, os, subprocess, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

STYLE = ("3D cinematic animation, Unreal Engine 5 and Pixar feature film style, volumetric god rays, "
         "rich subsurface scattering, dramatic rim lighting, 8k octane render, shallow depth of field, "
         "ultra-detailed textures, no text, no watermark")
FPS, W, H = 25, 1280, 720
IMG_URL = os.environ.get("IMG_URL", "https://image.pollinations.ai/prompt/{p}?width={w}&height={h}&model=flux&seed={s}&nologo=true")


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"FAILED: {' '.join(cmd)}\n{r.stderr[-1500:]}")
    return r.stdout


def duration(path):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).strip())


async def tts_all(scenes, voice, rate, workers=8):
    import edge_tts
    sem = asyncio.Semaphore(workers)

    async def one(s):
        out = f"audio/scene_{s['scene_id']}.mp3"
        if os.path.exists(out) and os.path.getsize(out) > 0:
            return
        async with sem:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(s["narration_hi"], voice, rate=rate).save(out + ".part")
                    os.replace(out + ".part", out)
                    return
                except Exception as e:  # network hiccup -> retry with backoff
                    print(f"tts {s['scene_id']} retry {attempt + 1}: {e}")
                    await asyncio.sleep(2 ** attempt)
            sys.exit(f"TTS failed for scene {s['scene_id']}")

    await asyncio.gather(*(one(s) for s in scenes))


def placeholder(out, sid):
    hue = (int(sid) * 37) % 360
    run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"gradients=s={W}x{H}:n=3:seed={sid}",
         "-frames:v", "1", "-vf", f"hue=h={hue}", out])


def fetch_image(s, allow_placeholder, offline=False):
    out = f"images/scene_{s['scene_id']}.jpg"
    if os.path.exists(out) and os.path.getsize(out) > 5000:
        return
    if offline:
        return placeholder(out, s["scene_id"])
    prompt = f"{s['visual_prompt']}, {STYLE}" if STYLE not in s["visual_prompt"] else s["visual_prompt"]
    url = IMG_URL.format(p=urllib.parse.quote(prompt), w=W, h=H, s=int(s["scene_id"]) + 100)
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "cinema-engine/1.0"})
            with urllib.request.urlopen(req, timeout=180) as r, open(out + ".part", "wb") as f:
                f.write(r.read())
            if os.path.getsize(out + ".part") > 5000:
                os.replace(out + ".part", out)
                return
        except Exception as e:
            print(f"img {s['scene_id']} retry {attempt + 1}: {e}")
        time.sleep(3 * (attempt + 1))
    if not allow_placeholder:
        sys.exit(f"Image failed for scene {s['scene_id']} (use --placeholder to continue)")
    print(f"img {s['scene_id']}: using placeholder")
    placeholder(out, s["scene_id"])


def motion(kind, n):
    # zoompan expressions; 'on' = output frame index, n = total frames
    z_in, z_out = f"1+0.18*on/{n}", f"1.18-0.18*on/{n}"
    cx, cy = "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"
    return {
        "zoom_in": (z_in, cx, cy),
        "zoom_out": (z_out, cx, cy),
        "pan_left": ("1.15", f"(iw-iw/zoom)*(1-on/{n})", cy),
        "pan_right": ("1.15", f"(iw-iw/zoom)*on/{n}", cy),
    }.get(kind, (z_in, cx, cy))


def make_clip(s):
    sid = s["scene_id"]
    out = f"clips/clip_{sid}.mp4"
    if os.path.exists(out) and os.path.getsize(out) > 0:
        return
    aud = f"audio/scene_{sid}.mp3"
    dur = duration(aud) + 0.4
    n = int(dur * FPS) + 1
    z, x, y = motion(s.get("camera_motion", "zoom_in"), n)
    vf = (f"scale={W * 2}:{H * 2}:force_original_aspect_ratio=increase,crop={W * 2}:{H * 2},"
          f"zoompan=z='{z}':x='{x}':y='{y}':d={n}:s={W}x{H}:fps={FPS},"
          f"eq=contrast=1.08:saturation=1.18,vignette=PI/6,"
          f"fade=t=in:st=0:d=0.4,fade=t=out:st={dur - 0.4:.2f}:d=0.4,format=yuv420p")
    run(["ffmpeg", "-y", "-v", "error", "-i", f"images/scene_{sid}.jpg", "-i", aud,
         "-filter_complex", f"[0:v]{vf}[v];[1:a]apad=pad_dur=0.4,aresample=44100[a]",
         "-map", "[v]", "-map", "[a]", "-t", f"{dur:.2f}",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-r", str(FPS),
         "-c:a", "aac", "-b:a", "128k", "-ac", "2", out + ".tmp.mp4"])
    os.replace(out + ".tmp.mp4", out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("scenes")
    ap.add_argument("--out", default="final_1hr_3d_movie.mp4")
    ap.add_argument("--voice", default="hi-IN-MadhurNeural")
    ap.add_argument("--rate", default="+2%")
    ap.add_argument("--limit", type=int, default=0, help="only first N scenes (test run)")
    ap.add_argument("--music", help="optional background music file, looped under narration")
    ap.add_argument("--placeholder", action="store_true", help="gradient image if download fails")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--offline-test", action="store_true", help="silent audio + placeholder images (no internet)")
    a = ap.parse_args()

    scenes = json.load(open(a.scenes, encoding="utf-8"))
    scenes = scenes["scenes"] if isinstance(scenes, dict) else scenes
    for s in scenes:
        s["scene_id"] = f"{int(s['scene_id']):03d}"
    if a.limit:
        scenes = scenes[: a.limit]
    for d in ("audio", "images", "clips"):
        os.makedirs(d, exist_ok=True)

    print(f"[1/4] voiceover x{len(scenes)}")
    if a.offline_test:
        a.placeholder = True
        for s in scenes:
            out = f"audio/scene_{s['scene_id']}.mp3"
            if not os.path.exists(out):
                secs = max(2.0, len(s["narration_hi"].split()) * 0.4)
                run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                     "-t", f"{secs:.1f}", "-c:a", "libmp3lame", out])
    else:
        asyncio.run(tts_all(scenes, a.voice, a.rate))
    print("[2/4] images")
    with ThreadPoolExecutor(a.workers) as ex:
        list(ex.map(lambda s: fetch_image(s, a.placeholder, a.offline_test), scenes))
    print("[3/4] clips")
    with ThreadPoolExecutor(max(1, (os.cpu_count() or 2) // 2)) as ex:
        list(ex.map(make_clip, scenes))
    print("[4/4] concat")
    with open("file_list.txt", "w") as f:
        f.writelines(f"file 'clips/clip_{s['scene_id']}.mp4'\n" for s in scenes)
    body = "body.mp4" if a.music else a.out
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", "file_list.txt", "-c", "copy", body])
    if a.music:
        run(["ffmpeg", "-y", "-v", "error", "-i", body, "-stream_loop", "-1", "-i", a.music,
             "-filter_complex", "[1:a]volume=0.12[m];[0:a][m]amix=inputs=2:duration=first:normalize=0[a]",
             "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", a.out])
    print(f"DONE -> {a.out} ({duration(a.out) / 60:.1f} min)")


if __name__ == "__main__":
    main()
