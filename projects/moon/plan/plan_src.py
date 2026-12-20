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
    ("S01", (1, 'In', 1), "day", "suburb", "HOOK: the plaza; the claw's cable runs up out of the machine to the moon hanging over the town; the kid stares up, the town frozen"),
    ("S02", (1, 'a', 1), "day", "suburb", "the claw machine close: plush pets inside, the claw hovering, lights blinking"),
    ("S03", (2, 'Mine', 1), "day", "suburb", "the kid close, sheepish grin, the huge moon behind him"),
    ("S04", (3, 'My', 1), "day", "quiet", "the bathroom: the shark in the tub snaps; Dad with a towel jumps back"),
    ("S05", (3, 'We', 1), "day", "quiet", "the shark close, rubber duck bobbing, it grins at the lens"),
    ("S06", (4, 'My', 1), "day", "park", "the park: the sister walks a tornado on a pink leash, proud"),
    ("S07", (4, 'Never', 1), "day", "quiet", "the living room: the tornado indoors, cushions and stuff whirling; the sister hangs on"),
    ("S08", (5, 'Grandma', 1), "day", "park", "the park: Grandma feeds the T-rex a lettuce"),
    ("S09", (5, "It's", 1), "day", "park", "the T-rex munches, then roars at the lens; Grandma pats its leg"),
    ("S10", (6, 'On', 1), "day", "suburb", "the plaza, birthday: the town watches; the kid puts one coin in"),
    ("S11", (7, 'The', 1), "day", "suburb", "inside the glass: the claw drops toward the plush pets"),
    ("S12", (7, 'Up.', 1), "day", "suburb", "low: the claw shoots up and bursts out through the machine's roof"),
    ("S13", (8, 'Through', 1), "day", "space", "the sky: the claw rockets up through the clouds"),
    ("S14", (9, 'It', 1), "day", "suburb", "the plaza: the claw comes back down holding the moon; the town looks up"),
    ("S15", (10, 'The', 1), "day", "suburb", "the town frozen, mouths open"),
    ("S16", (10, 'Then', 1), "night", "street_night", "the plaza goes dark: night, no moon in the sky"),
    ("S17", (11, 'Because', 1), "night", "street_night", "the backyard: the moon sits on the lawn, glowing; the kid beside it"),
    ("S18", (12, 'Having', 1), "night", "street_night", "the kid deadpan; the moon bobs like a balloon, curious"),
    ("S19", (13, 'It', 1), "night", "room_night", "the bedroom: blazing light through the window; the kid in bed, wide awake"),
    ("S20", (14, 'It', 1), "night", "street_night", "the moon heaves; the water rises over the street"),
    ("S21", (14, 'The', 2), "day", "hallway", "the school hallway: sand on the floor, water lapping, the kid at his locker"),
    ("S22", (15, 'Every', 1), "night", "street_night", "night street: dogs howl up at the kid's glowing window"),
    ("S23", (16, 'The', 1), "night", "street_night", "the backyard: the mayor points at the moon: put it back"),
    ("S24", (18, 'The', 1), "night", "suburb", "the plaza at night: the kid tries to push the moon back at the machine"),
    ("S25", (19, 'No', 1), "night", "suburb", "the machine's screen: NO RETURNS, flashing red"),
    ("S26", (20, 'So', 1), "night", "street_night", "the backyard: the kid hugs the moon"),
    ("S27", (20, 'I', 2), "night", "street_night", "the kid polishes a crater with a cloth; sparkles"),
    ("S28", (20, 'I', 3), "night", "street_night", "the kid holds up cheese; the moon opens wide"),
    ("S29", (20, 'It', 3), "night", "street_night", "the moon chews happily; a pile of cheese; the kid shrugs"),
    ("S30", (21, 'And', 1), "night", "street_night", "the moon blushes, hearts; the kid smiles"),
    ("S31", (22, 'Then', 1), "night", "street_night", "the sky cracks open over the town; the kid and the moon look up"),
    ("S32", (23, 'A', 1), "night", "street_night", "a giant claw descends through the crack"),
    ("S33", (23, 'Bigger', 1), "night", "street_night", "wide: the claw is bigger than the whole town"),
    ("S34", (24, 'It', 1), "night", "street_night", "the claw sweeps over the mayor; he ducks"),
    ("S35", (24, 'Past', 2), "night", "street_night", "over the T-rex; it ducks and squeaks"),
    ("S36", (24, 'Past', 3), "night", "street_night", "over the sister and the tornado"),
    ("S37", (25, 'And', 1), "night", "street_night", "the claw closes on the kid and yanks him up; the moon reaches after him"),
    ("S38", (26, 'Somebody', 1), "day", "space", "up there: a giant girl in a party hat beams down"),
    ("S39", (27, 'Now', 1), "day", "room_night", "the kid in a glass jar on a giant table, deadpan"),
    ("S40", (28, 'She', 1), "day", "room_night", "ENDING: the giant girl's face fills the frame behind the jar; the tag says MOON"),
]
ACTIONS = [
    (1, "claw", 1, "ding", -10), (2, "moon", 1, "sparkle", -6), (3, "shark", 1, "hit", -6), (3, "bathtub", 1, "squeak", -10),
    (4, "tornado", 1, "whoosh", -6), (4, "indoors", 1, "swish", -6), (4, "hard", 1, "thud", -6), (5, "T-rex", 1, "thud", -6),
    (5, "terrifying", 1, "zap", -4), (6, "coin", 1, "ding", -6), (7, "dropped", 1, "whoosh", -8), (7, "Up", 1, "riser", -6),
    (8, "roof", 1, "hit", -4), (8, "clouds", 1, "whoosh", -6), (9, "moon", 1, "sparkle", -4), (10, "silent", 1, "click", -10),
    (10, "dark", 1, "thud", -4), (11, "backyard", 1, "pop", -8), (13, "glows", 1, "sparkle", -8), (14, "ocean", 1, "whoosh", -6),
    (14, "school", 1, "boing", -8), (15, "howls", 1, "squeak", -8), (17, "back", 1, "thud", -6), (19, "returns", 1, "zap", -4),
    (20, "polished", 1, "swish", -8), (20, "cheese", 1, "pop", -8), (21, "like", 1, "sparkle", -6), (22, "cracked", 1, "hit", -3),
    (23, "town", 1, "riser", -8), (24, "mayor", 1, "whoosh", -8), (24, "T-rex", 1, "whoosh", -8), (24, "tornado", 1, "whoosh", -8),
    (25, "up", 1, "boing", -4), (26, "twelve", 1, "ding", -6), (28, "Moon", 1, "thud", -4),
]
REACTS = []
ACCENT = {(2, "moon"), (3, "shark"), (4, "tornado"), (5, "t-rex"), (10, "dark"), (19, "returns"), (20, "cheese"), (26, "twelve"), (28, "moon")}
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
