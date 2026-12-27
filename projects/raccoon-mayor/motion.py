"""Frozen stretches and one-frame glitches. motion.py <video> -> report + out/motion/*.jpg (4 frames a second)"""
import subprocess, sys, json, re, os
import numpy as np
from PIL import Image, ImageDraw
V = sys.argv[1]; W, H = 162, 288
fps = eval(subprocess.run(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=avg_frame_rate","-of","csv=p=0",V],capture_output=True,text=True).stdout.strip().strip(","))
raw = subprocess.run(["ffmpeg","-v","error","-i",V,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); G = F[:, :, :, 1].astype(np.int16)
d = np.array([0] + [np.abs(G[i] - G[i-1]).mean() for i in range(1, len(G))]); d2 = np.array([0, 0] + [np.abs(G[i] - G[i-2]).mean() for i in range(2, len(G))])
print(len(F), "frames at", round(fps, 2), "fps,", round(len(F)/fps, 2), "s; median motion", round(float(np.median(d)), 2))
run = 0
for i, x in enumerate(d):
    if x < 0.35: run += 1
    else:
        if run / fps > 0.5: print(f"still {run/fps:.1f}s at {(i-run)/fps:.1f}")
        run = 0
for i in range(2, len(d) - 1):
    if d[i-1] > 7 and d[i] > 7 and d2[i] < 0.45 * min(d[i], d[i-1]): print(f"glitch at {(i-1)/fps:.2f} ({d[i-1]:.0f},{d[i]:.0f},{d2[i]:.0f})")
os.makedirs("out/motion", exist_ok=True); step = max(1, round(fps / 4)); idx = list(range(0, len(F), step)); n = 16 * 8
for p in range(0, len(idx), n):
    S = Image.new("RGB", (16 * W, 8 * H))
    for k, i in enumerate(idx[p:p+n]):
        im = Image.fromarray(F[i]); ImageDraw.Draw(im).text((3, 3), f"{i/fps:.1f}", fill=(255, 255, 0)); S.paste(im, (k % 16 * W, k // 16 * H))
    S.resize((1944, 1728)).save(f"out/motion/m{p//n}.jpg", quality=88)
