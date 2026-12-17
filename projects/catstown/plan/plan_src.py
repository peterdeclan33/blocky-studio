"""Plan source for a vertical blocky Short: shots, accents, tags, sound cues and reactions anchored to WORDS of the
voice-over, not to seconds. Re-run after every VO change; everything moves with the words. Writes src/plan.gen.ts,
plan/cues.json (for sound/mix.py) and plan/SHOTS.md, and prints a short report.

    python plan/plan_src.py vo/timings.json

Make timings.json with vo/prep_voice.py (tightens pauses to 0.2 s, checks ~260 wpm, then times every word).

timings.json: {"turns": [{"turn": 1, "words": [{"w": "Hello", "t": 0.12, "end": 0.48}, ...]}, ...]}
"""
import json, sys
from pathlib import Path

FPS = 30
LEAD = 2  # captions appear 2 frames before the word

# ---- the story, by words ---------------------------------------------------------------------------------------
# A shot starts on its anchor word (turn, word, occurrence). A hard cut every ~1.25-1.5 s (SKILL.md, pitfalls.md):
# the check warns under 1.0 s and over 1.8 s, and fails under 0.6 s. Each shot names its act mood and its PLACE
# (the ambience bed under it: sound/sfx.py BEDS - park, street_night, hallway, store, room_night, space, suburb).
SHOTS = [
    ("S01", (1, "In", 1), "day", "suburb", "HOOK: hero on the sidewalk, cats all around him; crane up to the street full of cats"),
    ("S02", (2, "They're", 1), "day", "suburb", "low angle: a row of cats on a roof ridge"),
    ("S03", (2, "car", 1), "day", "suburb", "a car covered in cats, a bench of cats behind"),
    ("S04", (3, "And", 1), "tense", "suburb", "cat close-up: its eyes slide to the lens, stare"),
    ("S05", (3, "you", 2), "day", "suburb", "hero: shock, spins and runs; people run behind him"),
    ("S06", (5, "My", 1), "day", "suburb", "dad and the mailman running side by side, tracking, letters flying"),
    ("S07", (6, "Grandma", 1), "day", "suburb", "grandma sprints past them both"),
    ("S08", (7, "We", 1), "day", "suburb", "hero running toward the lens, puzzled"),
    ("S09", (8, "But", 1), "day", "suburb", "high wide: everyone flees down the road, one cat sits in the middle"),
    ("S10", (9, "Today", 1), "day", "suburb", "hero skids to a stop, turns around"),
    ("S11", (11, "The", 1), "day", "suburb", "the cat in the road, content"),
    ("S12", (11, "It", 1), "day", "suburb", "the slow blink, close"),
    ("S13", (12, "It", 1), "gold", "suburb", "two-shot: hero walks up, curious; the cat calm"),
    ("S14", (13, "So", 1), "gold", "suburb", "hero sits on the curb next to the cat"),
    ("S15", (14, "It", 1), "gold", "suburb", "the cat turns its head to him, stare"),
    ("S16", (15, "I", 1), "gold", "suburb", "hero close-up: nervous"),
    ("S17", (16, "But", 1), "gold", "suburb", "ENDING: hero sprints away, the cat alone, content"),
]
ACTIONS = [
    (1, "cats", 1, "boing", -10), (2, "roof", 1, "pop", -8), (2, "car", 1, "pop", -8), (2, "bench", 1, "pop", -8),
    (3, "looks", 1, "hit", -6), (3, "run", 1, "whoosh", -6), (4, "runs", 1, "step", -6), (5, "runs", 1, "whoosh", -8),
    (5, "runs", 2, "swish", -8), (6, "fastest", 1, "whoosh", -6), (6, "ninety", 1, "ding", -10), (8, "run", 1, "whoosh", -6),
    (9, "stopped", 1, "squeak", -6), (10, "around", 1, "swish", -8), (11, "blinked", 1, "tick", -8), (13, "sat", 1, "thud", -8),
    (14, "looked", 1, "hit", -6), (16, "ran", 1, "whoosh", -4),
]
REACTS = []
ACCENT = {(1, "cats"), (3, "run"), (8, "run"), (16, "ran")}
TAGS = []
CHUNK_WORDS = 2  # 1-2 lowercase words per caption chunk


def load(p):
    words = []
    for tr in json.loads(Path(p).read_text(encoding="utf8"))["turns"]:
        for w in tr["words"]:
            words.append({"turn": tr["turn"], "w": w["w"], "t": w["t"], "end": w["end"]})
    return words


def find(words, turn, word, nth=1):
    k = 0
    for w in words:
        if w["turn"] == turn and w["w"].lower().strip(".,!?;:\"'") == word.lower().strip(".,!?;:\"'"):
            k += 1
            if k == nth:
                return w
    raise SystemExit(f"anchor not found: turn {turn} word {word!r} #{nth}")


def main(p):
    words = load(p)
    total = words[-1]["end"] + 0.6
    shots = []
    for i, (sid, (tn, wd, nth), mood, place, note) in enumerate(SHOTS):
        t0 = 0.0 if i == 0 else find(words, tn, wd, nth)["t"]
        shots.append({"id": sid, "t": round(t0, 3), "mood": mood, "place": place, "note": note})
    bad = 0
    for a, b in zip(shots, shots[1:] + [{"t": total}]):
        a["end"] = round(b["t"], 3)
        d = a["end"] - a["t"]
        if d < 0.6:
            print(f"FAIL {a['id']} is only {d:.2f} s (a flash, not a shot)")
            bad += 1
        elif d < 1.0 or d > 1.8:
            print(f"WARN {a['id']} is {d:.2f} s (aim for 1.25-1.5 s)")
    lens = [a["end"] - a["t"] for a in shots]
    print(f"cuts: {len(shots) - 1}, mean shot {sum(lens) / len(lens):.2f} s, longest {max(lens):.2f} s")
    # sound cues: a cut whoosh on every cut (alternating so they don't sound looped), plus the actions
    cues = [{"t": round(max(0.0, a["t"] - 0.04), 3), "kind": "cut", "var": i, "gain": -9} for i, a in enumerate(shots) if i > 0]
    for tn, wd, nth, kind, gain in ACTIONS:
        w = find(words, tn, wd, nth)
        cues.append({"t": round(w["t"], 3), "kind": kind, "var": len(cues), "gain": gain, "word": wd})
    cues.sort(key=lambda c: c["t"])
    beds = [{"t": a["t"], "end": a["end"], "place": a["place"]} for a in shots]
    reacts = [{"t": round(find(words, tn, wd, nth)["t"], 3), "actor": ak, "emotion": em, "word": wd} for tn, wd, nth, ak, em in REACTS]
    caps, chunk = [], []
    for w in words:
        chunk.append(w)
        if len(chunk) == CHUNK_WORDS or w["w"][-1:] in ".,!?;:":
            caps.append(chunk)
            chunk = []
    if chunk:
        caps.append(chunk)
    captions = [{
        "text": " ".join(c["w"].lower() for c in ch),
        "accent": [c["w"].lower() for c in ch if (c["turn"], c["w"].lower().strip(".,!?;:")) in ACCENT],
        "frame": max(0, round(ch[0]["t"] * FPS) - LEAD),
    } for ch in caps]
    tags = [{"text": tx, "t": round(find(words, tn, wd)["t"], 3), "note": nt} for tn, wd, tx, nt in TAGS]
    n_acc = sum(1 for c in captions if c["accent"])
    print(f"{len(shots)} shots, {len(captions)} caption chunks, {n_acc} accented, {len(tags)} tags, {total:.2f} s")
    if n_acc > max(1, total / 4):
        print("WARN too many accents: about one per sentence")
    if len(tags) > max(1, total / 15 + 1):
        print("WARN too many tags: about one per 15 s, key facts only")
    out = Path(__file__).resolve().parent.parent / "src" / "plan.gen.ts"
    out.write_text(
        "// generated by plan/plan_src.py; do not edit\n"
        f"export const FPS = {FPS};\nexport const DURATION = {round(total * FPS)};\n"
        f"export const SHOTS = {json.dumps(shots)} as const;\n"
        f"export const CAPTIONS = {json.dumps(captions)} as const;\n"
        f"export const TAGS = {json.dumps(tags)} as const;\n"
        f"export const CUES = {json.dumps(cues)} as const;\n"
        f"export const REACTS = {json.dumps(reacts)} as const;\n"
        f"export const WORDS = {json.dumps([[w['w'], round(w['t'], 3), round(w['end'], 3)] for w in words])};\n", encoding="utf8")
    here = Path(__file__).resolve().parent
    (here / "cues.json").write_text(json.dumps({"duration": round(total, 3), "cues": cues, "beds": beds}, indent=1), encoding="utf8")
    md = ["| shot | start | length | place | mood | lens |", "|---|---|---|---|---|---|"]
    md += [f"| {a['id']} | {a['t']:.2f} | {a['end'] - a['t']:.2f} | {a['place']} | {a['mood']} | {a['note']} |" for a in shots]
    md += ["", f"{len(cues)} sound cues, {len(reacts)} reactions"]
    (here / "SHOTS.md").write_text("\n".join(md) + "\n", encoding="utf8")
    print(f"wrote {out.name}, cues.json ({len(cues)} cues), SHOTS.md")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "vo/timings.json"))
