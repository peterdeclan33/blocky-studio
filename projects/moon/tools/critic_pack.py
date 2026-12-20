"""Critic pack (plus): everything the two critics read, from one draft, in one folder.

    python tools/critic_pack.py out/drafts/draft_v3.mp4 [--offset 0] [--round 1]

Writes out/critics/<draft>_r<round>/:
  sheet.jpg      every 0.5 s a frame with its time burned in (the critics cite times from this)
  shots.jpg      the middle frame of every planned shot with its id (needs src/plan.gen.ts or src/blocky/plan.ts SHOTS)
  numbers.txt    critic.py (sync, static, caption edges), checks.sh (motion, framing, stillness, sound cues),
                 loudness (integrated LUFS, true peak), the voice pace (vo/voice_prep.json) if there is one
  notes.md       the empty note sheet for this round (critic 1, critic 2, the agreed fix list), from references/critics.md
Read references/critics.md for how the two critics work. At most 3 rounds per Short.
"""
import argparse, json, re, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "public/fonts/Poppins-ExtraBold.ttf"


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def dur_of(v):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(v)]).stdout.strip().rstrip(","))


def sheet(video, out, step=0.5):
    d = dur_of(video)
    n = int(d / step)
    cols = 8
    rows = (n + cols - 1) // cols
    vf = (f"fps=1/{step},scale=180:-1,drawtext=fontfile={FONT}:text='%{{pts\\:hms}}':x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6,"
          f"tile={cols}x{rows}:padding=3:color=white")
    # pts in hms is relative to the draft start; times in the notes are draft times (+ offset = plan times)
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf", vf, "-frames:v", "1", str(out)])


def shot_list():
    gen = ROOT / "src/plan.gen.ts"
    if gen.exists():
        return [(s["id"], s["t"], s["end"]) for s in json.loads(re.search(r"export const SHOTS = (\[.*?\]) as const;", gen.read_text(), re.S).group(1))]
    # the template: SHOTS in src/blocky/plan.ts with a/b times as T.* names -> read them through node
    js = ("import {SHOTS} from '../src/blocky/plan';console.log(JSON.stringify(SHOTS.map(s=>[s.id,s.a,s.b])))")
    tmp = ROOT / "out/_shots.ts"
    tmp.write_text(js)
    r = run(["npx", "--no-install", "esbuild", str(tmp), "--bundle", "--platform=node", "--format=esm", "--log-level=error"], cwd=ROOT)
    tmp.unlink()
    if r.returncode:
        return []
    r2 = subprocess.run(["node", "--input-type=module"], input=r.stdout, capture_output=True, text=True, cwd=ROOT)
    return [tuple(x) for x in json.loads(r2.stdout)] if r2.returncode == 0 else []


def shots_img(video, out, offset):
    shots = shot_list()
    d = dur_of(video)
    with tempfile.TemporaryDirectory() as tmp:
        tiles = []
        for sid, a, b in shots:
            mid = (a + b) / 2 - offset
            if mid < 0 or mid > d - 0.05:
                continue
            f = Path(tmp) / f"{sid}.png"
            run(["ffmpeg", "-v", "error", "-y", "-ss", f"{mid:.3f}", "-i", str(video), "-frames:v", "1", "-vf",
                 f"scale=270:-1,drawtext=fontfile={FONT}:text='{sid} {a:.2f}s':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6", str(f)])
            tiles.append(f)
        if not tiles:
            return 0
        ins = sum([["-i", str(t)] for t in tiles], [])
        cols = min(6, len(tiles))
        rows = (len(tiles) + cols - 1) // cols
        lay = "|".join(f"{(i % cols) * 270}_{(i // cols) * 480}" for i in range(len(tiles)))
        if len(tiles) == 1:
            run(["ffmpeg", "-v", "error", "-y", *ins, str(out)])
        else:
            run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", f"xstack=inputs={len(tiles)}:layout={lay}:fill=white", str(out)])
        return len(tiles)


def loud(video):
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(video), "-af", "ebur128=peak=true", "-f", "null", "-"])
    if "Integrated" not in r.stderr:
        return "no audio track"
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1]
    p = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r.stderr)
    return f"integrated {i} LUFS (target -14), true peak {p[-1] if p else '?'} dBTP (max -1)"


TEMPLATE = """# Critic round {rnd}: {name}

Draft: `{video}` (half size). Pack: sheet.jpg, shots.jpg, numbers.txt. Rules: references/critics.md.
Format of a note: `C<critic>.<n> [major|minor] <time s> <shot> <what is wrong> -> <the fix>`

## Critic 1: the viewer (story, hook, pacing, sync, captions, sound)
1.

## Critic 2: the animator (reads Critic 1 first: agree / disagree with each by number, then adds)
- on C1.1:
2.

## Agreed fix list (majors first; every major gets fixed before the next draft)
1.

## Verdict
- [ ] round {rnd} of 3. Ship when both critics have no major left (or after round 3: ship with the minors listed).
- Lessons for references/pitfalls.md (python tools/log_lesson.py ...):
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--offset", type=float, default=0.0)
    ap.add_argument("--round", type=int, default=1)
    a = ap.parse_args()
    if a.round > 3:
        sys.exit("3 critic rounds is the limit: render the final, list what is left as minors, log the lessons")
    v = Path(a.video).resolve()
    out = ROOT / "out/critics" / f"{v.stem}_r{a.round}"
    if out.exists():
        sys.exit(f"{out} exists: every round is kept")
    out.mkdir(parents=True)
    sheet(v, out / "sheet.jpg")
    n = shots_img(v, out / "shots.jpg", a.offset)
    lines = [f"draft {v.name}: {dur_of(v):.2f} s, {n} shots on shots.jpg, offset {a.offset} s", "", "== loudness", loud(v), ""]
    prep = ROOT / "vo/voice_prep.json"
    if prep.exists():
        p = json.loads(prep.read_text())
        lines += ["== voice", f"{p['words']} words, {p['wpm']} wpm (target {p['wpm_target']}): {p['pace']}; {p['pauses_cut']} pauses cut", ""]
    if (ROOT / "src/plan.gen.ts").exists():
        r = run([sys.executable, str(ROOT / "tools/critic.py"), str(v)], cwd=ROOT)
        lines += ["== critic.py", r.stdout.strip(), r.stderr.strip(), ""]
    r = run(["bash", str(ROOT / "tools/checks.sh")], cwd=ROOT)
    keep = [l for l in r.stdout.splitlines() if re.search(r"==|FAIL|WARN|ok$|still|blinks|cues|SOUND|STILL|FRAMING|overlaps|lowest", l)]
    lines += ["== checks.sh", *keep, f"(exit {r.returncode})"]
    (out / "numbers.txt").write_text("\n".join(lines) + "\n")
    (out / "notes.md").write_text(TEMPLATE.format(rnd=a.round, name=v.stem, video=a.video))
    print("\n".join(lines))
    print(f"\npack -> {out}  (sheet.jpg, shots.jpg, numbers.txt, notes.md)")


if __name__ == "__main__":
    main()
