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
    ("S01", (1, 'In', 1), "day", "park", "HOOK: the town court, a crowd around LeBron (tall, red 23, headband) all high-fiving him; the narrator (lime 1) at the edge, hand up, nobody high-fives it"),
    ("S02", (1, 'friends', 1), "day", "park", "LeBron in a group hug with three kids, everyone beaming"),
    ("S03", (1, 'Everyone', 2), "day", "park", "the narrator close, hand still up, nobody; the hand droops"),
    ("S04", (2, 'The', 1), "day", "park", "the park path: the mailman (blue cap, bag) fist-bumps LeBron"),
    ("S05", (2, 'The', 2), "day", "park", "the mayor (top hat, sash) hands LeBron a giant gold key"),
    ("S06", (2, 'Grandma', 1), "day", "park", "Grandma Rose (grey puffs, glasses) reaches up and pinches LeBron's cheek"),
    ("S07", (3, 'Even', 1), "day", "park", "the bench: the cat from the cat videos sits by LeBron, eyes closed, purring; hearts"),
    ("S08", (3, 'And', 1), "day", "park", "a kid reaches to pet the cat: the cat side-eyes, the kid freezes and backs off"),
    ("S09", (3, 'It', 1), "day", "quiet", "the cat's house: Mother kneels with open arms; the cat turns its back and walks off, tail up"),
    ("S10", (4, 'The', 1), "day", "park", "the dog rolls on its back at LeBron's feet, tail going crazy"),
    ("S11", (4, 'But', 1), "day", "park", "the dog wags at a lamp post, a bench, a pigeon: everything"),
    ("S12", (4, 'so', 1), "day", "park", "the dog jumps up on the narrator, licking; the narrator deadpan"),
    ("S13", (5, 'And', 1), "day", "park", "the narrator alone on the path, deadpan; a leaf blows past"),
    ("S14", (6, 'I', 1), "day", "park", "the narrator waves big at LeBron across the path; LeBron waves back"),
    ("S15", (6, 'He', 1), "day", "park", "reverse: the mailman right behind the narrator is the one waving back"),
    ("S16", (7, 'I', 1), "day", "park", "the narrator holds out a lopsided pink cake to LeBron"),
    ("S17", (7, 'He', 1), "day", "park", "LeBron puts the cake down; the dog's face goes straight in"),
    ("S18", (8, 'I', 1), "day", "park", "the court after a game: the narrator, thumbs up: good game"),
    ("S19", (8, 'He', 1), "day", "park", "LeBron spreads his arms to the whole crowd: thanks, everybody"),
    ("S20", (9, 'Everybody.', 1), "day", "park", "the narrator close, mouth flat, thumb slowly sinking"),
    ("S21", (9, "part", 1), "day", "park", "the narrator points at itself in front of the cheering crowd"),
    ("S22", (10, 'So', 1), "day", "quiet", "the bedroom: the narrator in front of the 23 poster, fists clenched"),
    ("S23", (11, 'I', 1), "day", "quiet", "the bedroom: the narrator drills the handshake, arms a blur; speed lines"),
    ("S24", (11, 'I', 2), "day", "park", "the court: the narrator nails the whole handshake in the air, sparkles"),
    ("S25", (11, 'To', 1), "day", "park", "wide: LeBron already walking away; the narrator shaking hands with nobody"),
    ("S26", (12, 'I', 1), "day", "park", "the narrator kneels by the cat on the bench, asking"),
    ("S27", (12, 'The', 2), "day", "park", "the cat stands, tail up, and walks off slowly"),
    ("S28", (13, 'Then', 1), "night", "street_night", "the street at night: party lights on LeBron's house, balloons"),
    ("S29", (13, 'The', 1), "night", "street_night", "the neighbours hold up gold invites, cheering"),
    ("S30", (14, 'Mine', 1), "night", "street_night", "insert: the narrator's card: NOT YOU"),
    ("S31", (15, 'So', 1), "night", "street_night", "the narrator walks up LeBron's porch and knocks three times"),
    ("S32", (16, 'LeBron.', 1), "night", "street_night", "the door opens: LeBron fills the whole doorway; the narrator tiny below"),
    ("S33", (17, 'He', 1), "night", "street_night", "LeBron close, staring down, no blink; the cat in the window behind, staring too"),
    ("S34", (18, 'Second', 1), "flash", "park", "TWIST, flashback: the schoolyard at recess, warm and soft; little LeBron"),
    ("S35", (18, 'I', 1), "flash", "park", "little LeBron holds one tiny apple juice box like treasure; sparkles"),
    ("S36", (19, 'You', 1), "flash", "park", "little me snatches it"),
    ("S37", (19, 'You', 2), "flash", "park", "little me slurps it dry; the box crumples"),
    ("S38", (19, 'And', 1), "flash", "park", "little me pats little LeBron on the shoulder; little LeBron's face falls"),
    ("S39", (20, 'I', 1), "night", "street_night", "back at the door: LeBron, arms crossed, dead serious; a thunder sting"),
    ("S40", (21, 'I', 1), "night", "street_night", "the narrator close, eyes huge, sweat"),
    ("S41", (21, 'Twenty', 1), "night", "street_night", "wide on the porch: the narrator tiny, LeBron and the cat both staring"),
    ("S42", (22, 'So', 1), "night", "street_night", "the narrator sprints down the night street; speed lines"),
    ("S43", (22, 'bought', 1), "night", "street_night", "back at the door, out of breath: the narrator holds up a new juice box"),
    ("S44", (23, 'He', 1), "night", "street_night", "LeBron holds the tiny juice box in two fingers, inspecting it"),
    ("S45", (24, "It's", 1), "night", "street_night", "LeBron close, deadpan: it's warm"),
    ("S46", (25, 'He', 1), "night", "street_night", "the door shuts in the narrator's face; the porch light clicks off"),
    ("S47", (26, 'Still', 1), "night", "street_night", "the narrator sits alone on the dark porch step"),
    ("S48", (27, 'But', 1), "night", "street_night", "the cat walks up and sits next to the narrator"),
    ("S49", (28, 'Then', 1), "night", "street_night", "ENDING: the cat drinks the narrator's juice box, then stares at us; slow blink"),
]
ACTIONS = [
    (1, "LeBron", 1, "hit", -8), (2, "mailman", 1, "hit", -10), (2, "mayor", 1, "ding", -8), (2, "Rose", 1, "squeak", -8),
    (3, "cat", 1, "sparkle", -8), (3, "anybody", 1, "zap", -10), (3, "Mother", 1, "step", -8), (4, "count", 1, "pop", -10),
    (6, "guy", 1, "boing", -10), (7, "dog", 1, "thud", -8), (8, "everybody", 1, "sparkle", -10), (10, "harder", 1, "hit", -6),
    (11, "moves", 1, "swish", -6), (11, "perfectly", 1, "sparkle", -6), (11, "back", 1, "boing", -8), (12, "away", 1, "step", -8),
    (13, "invite", 1, "pop", -6), (14, "not", 1, "thud", -6),
    (15, "knocked", 1, "door", -6), (16, "LeBron", 1, "creak", -6), (17, "long", 1, "riser", -14),
    (18, "Second", 1, "zap", -8), (18, "juice", 1, "sparkle", -6), (19, "took", 1, "whoosh", -6), (19, "drank", 1, "squeak", -6),
    (20, "forgiven", 1, "thud", -3), (21, "Twenty", 1, "boing", -12), (22, "ran", 1, "whoosh", -6), (22, "Apple", 1, "sparkle", -6),
    (24, "warm", 1, "thud", -10), (25, "door", 1, "door", -4), (26, "friends", 1, "click", -8),
    (27, "sat", 1, "pop", -10), (28, "drank", 1, "squeak", -6),
]
REACTS = []
ACCENT = {(1, "lebron"), (8, "everybody"), (11, "back"), (14, "you"), (18, "juice"), (20, "forgiven"), (24, "warm"), (28, "juice")}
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
