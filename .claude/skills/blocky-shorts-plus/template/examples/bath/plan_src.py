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
    # id,  anchor (turn, word, nth), mood, place (ambience bed), what we see
    ("S01", (1, "Today", 1), "bath", "quiet", "HOOK: the cat on the sink edge, smug, the tub filling below"),
    ("S02", (1, "I've", 1), "bath", "quiet", "cat close-up: eyes close in bliss, nine lives"),
    ("S03", (2, "He", 1), "home", "quiet", "living room: the dog freezes, eyes wide (he saw the tub)"),
    ("S04", (2, "tried", 1), "home", "quiet", "top-down: the dog lying flat on the rug, a rug-shaped dog"),
    ("S05", (2, "Flat", 1), "home", "quiet", "floor-level close-up: the flat dog, sad eyes, not breathing"),
    ("S06", (2, "Very", 1), "home", "quiet", "Mother walks in and looks down at the dog: found you"),
    ("S07", (3, "Mother", 1), "bath", "quiet", "Mother carries the dog in under one arm, a sack of potatoes"),
    ("S08", (3, "like", 1), "bath", "quiet", "the dog under her arm, close, sad"),
    ("S09", (4, "I", 1), "bath", "quiet", "wide: the cat sits on the sink corner, front-row seat"),
    ("S10", (4, "The", 3), "bath", "quiet", "the cat close: settles in, smug"),
    ("S11", (5, "Water", 1), "bath", "quiet", "the tap on, water pours, the dog in the tub"),
    ("S12", (5, "He", 1), "bath", "quiet", "the dog close: crying, shaking"),
    ("S13", (6, "Soap", 1), "bath", "quiet", "Mother soaps his head: the foam hat grows"),
    ("S14", (6, "He", 1), "bath", "quiet", "the dog looks up at the cat for help (two-shot)"),
    ("S15", (7, "I", 1), "bath", "quiet", "the cat: I could (smug)"),
    ("S16", (7, "I", 2), "bath", "quiet", "the cat licks its paw instead"),
    ("S17", (8, "She", 1), "bath", "quiet", "Mother, heart eyes: so brave"),
    ("S18", (8, "He's", 2), "bath", "quiet", "the cat side-eye: not brave"),
    ("S19", (8, "He's", 3), "bath", "quiet", "the dog, soaked: a wet mop with feelings"),
    ("S20", (9, "Me", 1), "bath", "quiet", "the cat, chin up: me?"),
    ("S21", (9, "I", 1), "bath", "quiet", "the cat washes its paw"),
    ("S22", (9, "tongue", 1), "bath", "quiet", "the cat close, slow blink: for free"),
    ("S23", (10, "Then", 1), "bath", "quiet", "wide: the dog shakes, water everywhere"),
    ("S24", (10, "Water", 1), "bath", "quiet", "drops hit the walls and the ceiling"),
    ("S25", (10, "The", 2), "bath", "quiet", "Mother, drenched, shocked"),
    ("S26", (10, "Not", 1), "bath", "quiet", "the cat, perfectly dry, content"),
    ("S27", (11, "I", 1), "bath", "quiet", "low from the tub: the cat leans over the edge"),
    ("S28", (12, "A", 1), "bath", "quiet", "closer: the cat leans further, push-in"),
    ("S29", (13, "The", 1), "bath", "quiet", "TWIST: the paws slide, eyes go wide"),
    ("S30", (14, "That's", 1), "bath", "quiet", "the empty sink edge; a splash rises from below"),
    ("S31", (15, "Now", 1), "bath", "quiet", "two of us in the bath: the cat soaked and bubbly, the dog"),
    ("S32", (15, "And", 1), "bath", "quiet", "the cat screaming, close"),
    ("S33", (15, "It's", 1), "bath", "quiet", "extreme close-up: it's me"),
    ("S34", (16, "The", 1), "bath", "quiet", "the dog stops crying: tongue out, tail wagging"),
    ("S35", (16, "He's", 2), "bath", "quiet", "two-shot: the dog leans in to the cat, happy"),
    ("S36", (16, "I", 1), "bath", "quiet", "the cat, flat ears, dead eyes: I hate him"),
    ("S37", (17, "Mother", 1), "bath", "quiet", "Mother laughing on the floor"),
    ("S38", (18, "She", 1), "bath", "quiet", "the cat wrapped in the yellow DOG towel, Mother beside"),
    ("S39", (18, "Now", 1), "bath", "quiet", "towel close: the cat, disgusted"),
    ("S40", (19, "I'm", 1), "bedday", "quiet", "the bed: a soaked, spiky cat, a wet rat"),
    ("S41", (20, "He's", 1), "bedday", "quiet", "two-shot: the fluffy dog asleep next to the cat"),
    ("S42", (20, "Warm", 1), "bedday", "quiet", "the dog close: fluffy, warm, sparkles"),
    ("S43", (21, "Best", 1), "bedday", "quiet", "the cat side-eyes the dog"),
    ("S44", (22, "If", 1), "bedday", "quiet", "the cat to camera, deadpan: I jumped in"),
    ("S45", (22, "To", 1), "bedday", "quiet", "the cat squints: to save him"),
    ("S46", (23, "Not", 1), "bedday", "quiet", "ENDING: the cat stares into the lens, slow push-in"),
]
ACTIONS = [
    (2, "rug", 1, "thud", -10), (3, "carried", 1, "swish", -8), (4, "seat", 1, "step", -10), (5, "Water", 1, "swish", -6),
    (6, "Soap", 1, "sparkle", -8), (7, "licked", 1, "click", -8), (10, "shook", 1, "whoosh", -4), (10, "Not", 1, "sparkle", -8),
    (13, "slippery", 1, "whoosh", -6), (14, "about", 1, "hit", -2), (9, "tongue", 1, "squeak", -12), (15, "bath", 1, "bloop", -8), (15, "screaming", 1, "boing", -8), (16, "wagging", 1, "sparkle", -8),
    (17, "sat", 1, "thud", -8), (18, "towel", 1, "swish", -8), (20, "Fluffy", 1, "sparkle", -8), (23, "word", 1, "ding", -8),
]
REACTS = []
ACCENT = {(1, "bath"), (8, "mop"), (13, "slippery"), (15, "me"), (16, "hate"), (21, "his"), (23, "word")}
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
