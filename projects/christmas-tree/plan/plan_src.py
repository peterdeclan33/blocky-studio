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
    ("S01", (1, "Mother", 1), "home", "quiet", "HOOK: the cat close-up, deadpan; behind it Mother drags a huge bare tree in"),
    ("S02", (1, "whole", 1), "home", "quiet", "low wide: the bare tree standing in the living room, Mother pushing it upright"),
    ("S03", (1, "She", 1), "home", "quiet", "Mother beaming at the tree, hands clasped, hearts"),
    ("S04", (1, "I", 1), "home", "quiet", "the cat at the foot of the tree looking all the way up it: a ladder"),
    ("S05", (2, "Then", 1), "home", "quiet", "Mother hangs a red bauble on a low branch"),
    ("S06", (2, "At", 1), "home", "quiet", "low insert: a bauble swinging at cat height, the cat's head behind it"),
    ("S07", (2, "That's", 1), "home", "quiet", "the cat close-up, eyes following the swing"),
    ("S08", (2, "That's", 2), "home", "quiet", "the cat crouches, butt up, ready to pounce"),
    ("S09", (3, "I", 1), "home", "quiet", "the swat: paw hits the bauble, it swings hard"),
    ("S10", (3, "She", 1), "home", "quiet", "Mother points down, stern"),
    ("S11", (3, "In", 1), "home", "quiet", "the cat stares back, deadpan close-up"),
    ("S12", (3, "do", 1), "home", "quiet", "slow paw tap on the next bauble, eyes on the lens"),
    ("S13", (3, "while", 1), "home", "quiet", "two-shot: the cat tapping, staring at Mother behind it"),
    ("S14", (4, "The", 1), "home", "quiet", "the dog spinning in circles, tinsel hanging from his mouth"),
    ("S15", (4, "Tomorrow", 1), "home", "quiet", "the cat, unimpressed side-eye"),
    ("S16", (5, "Then", 1), "home", "quiet", "low angle: Mother on the stepstool puts the gold star on top"),
    ("S17", (5, "And", 1), "home", "quiet", "Mother looks up at the star: heart eyes, hearts"),
    ("S18", (5, "The", 2), "shade", "quiet", "snap push-in on the cat: eyes narrow"),
    ("S19", (6, "So", 1), "shade", "quiet", "the cat staring up, the star's glow on its face"),
    ("S20", (7, "Three", 1), "night", "room_night", "the kitchen clock on 3:00 in front, the cat stretching on the counter behind it"),
    ("S21", (7, "I", 2), "night", "room_night", "a glass tips off the counter; the cat doesn't even look"),
    ("S22", (7, "For", 1), "night", "room_night", "the cat close-up, lit by the tree: game face"),
    ("S23", (8, "Branch", 1), "night", "room_night", "the cat climbing inside the tree, low branches"),
    ("S24", (8, "Branch", 2), "night", "room_night", "higher: the cat climbing, baubles swinging"),
    ("S25", (8, "The", 1), "night", "room_night", "the whole tree wobbles: a creak"),
    ("S26", (8, "Trees", 1), "night", "room_night", "the cat frozen, one paw up, eyes wide"),
    ("S27", (9, "I", 1), "night", "room_night", "the cat's head pops out at the top beside the star"),
    ("S28", (9, "I", 2), "night", "room_night", "paw swat: the star falls"),
    ("S29", (9, "Now", 1), "night", "room_night", "the cat sits on top in the star's place, glowing"),
    ("S30", (10, "I", 1), "night", "room_night", "low hero shot: the cat on top, majestic"),
    ("S31", (10, "Best", 1), "night", "room_night", "closer: a smug slow blink"),
    ("S32", (11, "Then", 1), "night", "room_night", "TWIST: the tree tips over in slow motion, the cat's eyes go huge"),
    ("S33", (12, "The", 1), "night", "room_night", "the wreck: the tree flat on the rug, the cat at the top end wrapped in lights"),
    ("S34", (12, "Everything", 1), "night", "room_night", "top-down wide: baubles everywhere"),
    ("S35", (12, "The", 5), "night", "room_night", "the dog under the branches, tail wagging"),
    ("S36", (12, "He", 1), "night", "room_night", "the cat close-up, wrapped in lights, dead-eyed"),
    ("S37", (12, "game", 2), "night", "room_night", "the dog pops out of the branches, tongue out"),
    ("S38", (13, "Mother", 1), "night", "room_night", "Mother runs in, pyjamas, shocked"),
    ("S39", (13, "So", 1), "night", "room_night", "the cat, innocent face"),
    ("S40", (13, "I", 2), "night", "room_night", "the cat perfectly still, lights blinking"),
    ("S41", (13, "Wrapped", 1), "night", "room_night", "wide: the cat blinking like a sign, Mother staring"),
    ("S42", (14, "She", 1), "night", "room_night", "Mother's shock melts into love"),
    ("S43", (14, "She", 2), "night", "room_night", "the phone up: flash"),
    ("S44", (14, "Then", 1), "night", "room_night", "flash flash flash, Mother crouched, the cat deadpan"),
    ("S45", (15, "Now", 1), "home", "quiet", "insert: the Christmas card, the cat glowing in lights"),
    ("S46", (15, "The", 2), "home", "quiet", "closer on the card: the dog a blur in the back corner"),
    ("S47", (15, "In", 2), "home", "quiet", "the cat smug close-up: where he belongs"),
    ("S48", (16, "The", 1), "home", "quiet", "next day: Mother puts the tree back up"),
    ("S49", (16, "And", 1), "home", "quiet", "Mother lifts the cat to the top"),
    ("S50", (17, "She", 1), "home", "quiet", "wide: the cat on top, Mother and the dog looking up"),
    ("S51", (17, "I", 1), "home", "quiet", "slow push-in on the cat on top, one slow blink"),
    ("S52", (18, "Next", 1), "home", "quiet", "ENDING: the cat on the table staring at a roast turkey, then at us"),
]
ACTIONS = [
    (1, "brought", 1, "swish", -8), (2, "hung", 1, "ding", -10), (3, "hit", 1, "hit", -6), (3, "no", 1, "tick", -8),
    (3, "slower", 1, "ding", -10), (4, "tinsel", 1, "sparkle", -8), (5, "star", 1, "sparkle", -6), (5, "face", 1, "sparkle", -8),
    (7, "stretched", 1, "squeak", -10), (7, "glass", 1, "hit", -4), (8, "Branch", 1, "swish", -8), (8, "Branch", 2, "swish", -8),
    (8, "noise", 1, "creak", -4), (9, "knocked", 1, "ding", -6), (9, "star", 2, "sparkle", -6), (11, "tree", 1, "creak", -4),
    (11, "disagreed", 1, "thud", -2), (12, "game", 2, "boing", -8), (13, "ran", 1, "step", -6), (14, "picture", 1, "click", -4),
    (14, "pictures", 1, "click", -6), (16, "up", 1, "whoosh", -8), (17, "climbed", 1, "sparkle", -8), (18, "turkey", 1, "ding", -8),
]
REACTS = []
ACCENT = {(1, "ladder"), (2, "invitation"), (6, "go"), (11, "disagreed"), (14, "picture"), (18, "turkey")}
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
