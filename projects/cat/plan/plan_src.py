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
    ("S01", (1, "In", 1), "day", "suburb", "HOOK: June on the sidewalk, neighbours floating over the lawns behind her, hearts popping"),
    ("S02", (1, "makes", 1), "day", "suburb", "a neighbour says something nice; a heart pops; the lady lifts off the sidewalk"),
    ("S03", (2, "The", 1), "day", "suburb", "a man tells his dog 'good boy'; hearts; the dog rises off the lawn"),
    ("S04", (2, "he", 1), "day", "suburb", "the dog lives on the garage roof: hovering by its doghouse, on a leash"),
    ("S05", (3, "The", 1), "hall", "hallway", "school hall: the popular girl (crown) floats; classmates below wave up"),
    ("S06", (3, "has", 1), "hall", "hallway", "she is tied to her locker by a rope, bobbing like a balloon"),
    ("S07", (4, "And", 1), "hall", "hallway", "June close-up, deadpan: 'fine'"),
    ("S08", (4, "Just", 1), "hall", "hallway", "low angle: June's feet on the floor, floaters bob above; she shrugs"),
    ("S09", (5, "Except", 1), "day", "suburb", "June and Ollie walk home on the sidewalk; Ollie turns to her"),
    ("S10", (5, "He", 1), "day", "suburb", "Ollie: thumbs up, 'awesome'; a heart flies to June"),
    ("S11", (5, "Two", 1), "day", "suburb", "insert: June's shoes two inches above the sidewalk, Ollie's on it"),
    ("S12", (5, "Best", 2), "day", "suburb", "June close-up, in love with life, hovering"),
    ("S13", (6, "But", 1), "hall", "hallway", "hall: Ollie by the lockers, floating kids drift past above him"),
    ("S14", (6, "anything", 1), "hall", "hallway", "Ollie close-up, sad, looking up at them"),
    ("S15", (6, "His", 1), "hall", "hallway", "floor-level: Ollie's shoes planted, his face above"),
    ("S16", (7, "So", 1), "day", "park", "the park: Ollie's birthday table, cake, balloons, banner; June arrives"),
    ("S17", (7, "I", 1), "day", "park", "June unrolls 100 THINGS ABOUT OLLIE: it drops to the grass and rolls out"),
    ("S18", (8, "Nice", 1), "day", "park", "two-shot: she reads, hearts pop on Ollie, his heels lift"),
    ("S19", (8, "Best", 1), "day", "park", "Ollie close-up laughing, rising"),
    ("S20", (9, "He", 1), "day", "park", "low angle: Ollie lifts off over June, laughing, she looks up"),
    ("S21", (10, "Past", 1), "day", "park", "high: Ollie rising past the roofs behind the park"),
    ("S22", (10, "Past", 2), "day", "park", "the birds circle him, he rises into the clouds"),
    ("S23", (11, "That's", 1), "warm", "park", "June close-up, shock: she remembers"),
    ("S24", (11, "The", 1), "day", "suburb", "street gag: a kid yells up at a floating man (a dark puff)"),
    ("S25", (11, "down", 1), "day", "suburb", "the man drops to the lawn, dust ring"),
    ("S26", (12, "So", 1), "warm", "park", "low angle: June looks up, determined"),
    ("S27", (12, "and", 1), "warm", "park", "June winds up: a huge breath, hand to her mouth"),
    ("S28", (12, "thing", 1), "warm", "park", "Ollie tiny in the clouds, looking down"),
    ("S29", (13, "Your", 1), "warm", "park", "June yells up; the insult puff flies"),
    ("S30", (14, "He", 1), "golden", "park", "Ollie drifts down out of the sky, grinning"),
    ("S31", (14, "landed", 1), "golden", "park", "he lands right next to her, dust ring"),
    ("S32", (15, "You", 1), "golden", "park", "Ollie close-up, sly: 'you don't mean that'"),
    ("S33", (16, "Nope", 1), "golden", "park", "June close-up, grin"),
    ("S34", (17, "And", 1), "golden", "park", "insert: four shoes lift two inches off the grass"),
    ("S35", (17, "two", 1), "golden", "park", "ENDING: both hovering two inches, golden two-shot, hearts"),
]
ACTIONS = [
    (1, "compliment", 1, "sparkle", -4), (1, "float", 1, "boing", -6), (2, "good", 1, "sparkle", -4), (2, "roof", 1, "boing", -6),
    (3, "popular", 1, "sparkle", -4), (3, "tie", 1, "creak", -6), (4, "fine", 2, "thud", -8), (5, "awesome", 1, "sparkle", -3),
    (5, "inches", 1, "boing", -6), (7, "hundred", 1, "swish", -4), (8, "hair", 1, "sparkle", -4), (8, "shoes", 1, "sparkle", -4),
    (8, "laugh", 1, "sparkle", -4), (9, "lifted", 1, "riser", -6), (10, "birds", 1, "whoosh", -6), (10, "clouds", 1, "whoosh", -5),
    (11, "remembered", 1, "ding", -5), (11, "insult", 1, "thud", -3), (13, "terrible", 1, "zap", -4), (14, "landed", 1, "thud", -6),
    (17, "floated", 1, "boing", -5), (17, "ground", 1, "sparkle", -4),
]
REACTS = [
    (5, "Ollie", 1, "ollie", "joy"), (11, "remembered", 1, "june", "shock"), (13, "Your", 1, "june", "sly"), (16, "Nope", 1, "june", "sly"),
]
ACCENT = {(1, "float"), (5, "awesome"), (11, "insult"), (13, "terrible!"), (17, "floated")}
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
