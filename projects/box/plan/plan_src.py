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
    ("S01", (1, "Mother", 1), "home", "quiet", "HOOK: the cat on the rug, bored; behind, Mother kneels by a huge present with a red bow"),
    ("S02", (1, "It", 1), "home", "quiet", "Mother holds up the receipt: it unrolls to the floor; a nervous grin"),
    ("S03", (1, "She", 1), "home", "quiet", "Mother bends to the dog, whispering; the dog loses his mind"),
    ("S04", (2, "A", 1), "home", "quiet", "REVEAL: the castle, low wide, Mother ta-da arms; the empty box beside it"),
    ("S04b", (2, "Three", 1), "home", "quiet", "low tilt up the castle: three floors, the flag on top"),
    ("S05", (2, "A", 2), "home", "quiet", "the yellow hammock between the posts, push-in"),
    ("S06", (2, "A", 3), "home", "quiet", "insert: the mouse on the spring, wobbling"),
    ("S07", (3, "She", 1), "home", "quiet", "flashback: the castle half built, parts on the floor, Mother with the instructions"),
    ("S08", (3, "She", 2), "home", "quiet", "Mother close-up, sad, one tear, the sheet in hand"),
    ("S09", (4, "Then", 1), "home", "quiet", "wide: the finished castle; Mother steps back, proud"),
    ("S10", (4, "go", 1), "home", "quiet", "Mother bends, heart eyes, arm out to the castle: go on, sweetie"),
    ("S11", (5, "I", 1), "shade", "quiet", "low behind the cat: the castle towers over it"),
    ("S12", (6, "I", 1), "shade", "quiet", "cat close-up, the eyes slide to the side"),
    ("S13", (6, "it", 1), "home", "quiet", "insert: the empty box, flaps open, a halo of light; push-in"),
    ("S14", (7, "I", 1), "home", "quiet", "the cat hops into the box"),
    ("S15", (8, "She", 1), "home", "quiet", "Mother, shocked, pointing at the castle"),
    ("S15b", (8, "no", 1), "home", "quiet", "Mother close-up: no, the castle, pointing"),
    ("S16", (9, "I", 1), "home", "quiet", "the cat sitting in the box, head over the rim, bored"),
    ("S17", (9, "The", 2), "home", "quiet", "low: four cardboard walls around the loafed cat"),
    ("S18", (9, "The", 3), "home", "quiet", "cat close-up, eyes shut, content; slow push"),
    ("S19", (10, "She", 1), "home", "quiet", "Mother flicks the spring mouse, hopeful, looking at the box"),
    ("S20", (10, "spring", 1), "home", "quiet", "insert: the mouse boings"),
    ("S21", (10, "I", 1), "home", "quiet", "the cat in the box closes its eyes"),
    ("S22", (11, "She", 1), "home", "quiet", "Mother waves a feather wand over the box"),
    ("S23", (11, "I", 1), "shade", "quiet", "cat close-up: side-eye at the feather"),
    ("S24", (11, "stranger", 1), "shade", "quiet", "cat squint, suspicious, push-in"),
    ("S25", (12, "She", 1), "home", "quiet", "Mother with the laser pointer; the red dot by the box"),
    ("S26", (12, "The", 2), "home", "quiet", "the cat mid-pounce on the dot, eyes huge"),
    ("S27", (12, "We", 1), "shade", "quiet", "back in the box, staring at us, dead serious"),
    ("S28", (13, "Then", 1), "home", "quiet", "the dog trots to the castle"),
    ("S29", (13, "into", 1), "home", "quiet", "the dog flops into the hammock"),
    ("S30", (14, "The", 1), "shade", "quiet", "TWIST: snap push-in on the cat in the box, eyes wide"),
    ("S30b", (14, "castle", 1), "home", "quiet", "the dog lounging in the castle, the hammock swinging"),
    ("S31", (14, "In", 2), "home", "quiet", "dog close-up in the hammock, tongue out, tail spinning"),
    ("S32", (15, "She", 1), "home", "quiet", "Mother takes a photo of the dog, flash"),
    ("S33", (15, "Then", 1), "home", "quiet", "flash flash flash, hearts, Mother leaning in"),
    ("S34", (16, "To", 1), "shade", "quiet", "cat close-up in the box, annoyed, at us"),
    ("S35", (16, "wanted", 1), "home", "quiet", "wide: the dog in the castle, the cat in the box, side by side"),
    ("S36", (17, "But", 1), "shade", "quiet", "cat close-up, one eye squinting: mine to not want"),
    ("S37", (18, "So", 1), "shade", "quiet", "the cat sinks into the box, glaring across at the dog in the castle"),
    ("S38", (18, "stared", 1), "shade", "quiet", "the hole in the box: one lime eye staring out; push-in"),
    ("S39", (18, "little", 1), "home", "quiet", "the dog, uneasy, climbs out and slinks away"),
    ("S40", (19, "That", 1), "night", "room_night", "night: Mother in pyjamas presses the box flat"),
    ("S41", (19, "box", 1), "night", "room_night", "the flat box on the floor by the recycling bin"),
    ("S42", (20, "I", 1), "night", "room_night", "the cat sits on the flat box, smug"),
    ("S43", (21, "It's", 1), "night", "room_night", "cat close-up, loafed on the flat box, content"),
    ("S44", (21, "It's", 2), "night", "room_night", "low along the floor: the cat on the flat box, push"),
    ("S45", (22, "She", 1), "night", "room_night", "Mother sighs, holding out a shoebox"),
    ("S46", (22, "The", 1), "night", "room_night", "insert: the little shoebox on the floor"),
    ("S47", (22, "Too", 1), "night", "room_night", "Mother tilts her head, doubtful"),
    ("S48", (23, "I", 1), "night", "room_night", "ENDING: the cat squeezed into the shoebox, overflowing, content; slow push"),
]
ACTIONS = [
    (1, "expensive", 1, "tick", -6), (1, "dog", 1, "boing", -6), (2, "castle", 1, "sparkle", -4), (2, "spring", 1, "boing", -6),
    (3, "cried", 1, "click", -8), (7, "got", 1, "whoosh", -6), (7, "box", 1, "thud", -6), (10, "Boing", 1, "boing", -2),
    (12, "laser", 1, "ding", -8), (12, "got", 1, "whoosh", -4), (13, "climbed", 1, "step", -8), (14, "dog", 1, "hit", -4),
    (15, "picture", 1, "click", -4), (15, "six", 1, "click", -6), (18, "left", 1, "step", -8), (19, "flattened", 1, "thud", -4),
    (20, "sat", 1, "thud", -8), (22, "sighed", 1, "swish", -8), (23, "fit", 1, "ding", -6),
]
REACTS = []
ACCENT = {(7, "box"), (14, "dog"), (12, "once"), (21, "shy"), (23, "fit")}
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
    total = words[-1]["end"] + 1.5  # the ending holds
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
