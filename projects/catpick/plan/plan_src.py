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
    ("S01", (1, 'In', 1), "day", "park", "HOOK: the court; the cat sits on the narrator's shoe, the narrator frozen in horror, LeBron and the whole town staring"),
    ("S02", (1, 'best', 1), "day", "park", "the park bench: LeBron and his cat side by side, hearts"),
    ("S03", (2, 'It', 1), "day", "park", "a kid reaches for the cat on the bench; the cat side-eyes, the kid backs off"),
    ("S04", (2, 'Until', 1), "day", "park", "close on the cat: its eyes snap wide; it has seen someone"),
    ("S05", (3, 'It', 1), "day", "park", "the cat sits on the narrator's shoe; push in on the narrator's face: worst day, a sweat drop"),
    ("S07", (4, 'For', 1), "day", "park", "the bench: three townsfolk kneel in front of the cat, offering things"),
    ("S08", (5, 'The', 1), "day", "park", "the mailman kneels and holds out a can of tuna"),
    ("S09", (5, 'The', 2), "day", "park", "the mayor bows in a fish hat"),
    ("S10", (6, 'Grandma', 1), "day", "park", "Grandma Rose rubs catnip on her face, green sparkles"),
    ("S11", (7, 'The', 1), "day", "park", "the cat hisses; all three jump back"),
    ("S12", (8, 'Today,', 1), "day", "park", "the court: the town in a line, the bleachers full, LeBron in the middle"),
    ("S13", (9, 'I', 1), "day", "park", "the narrator at the end of the line, empty hands, bored"),
    ("S14", (10, 'The', 1), "day", "park", "low: the cat walks past the mailman's tuna"),
    ("S15", (10, 'Past', 2), "day", "park", "the cat walks past Grandma (kissy face) and past the dog (wagging)"),
    ("S16", (11, 'And', 1), "day", "park", "the cat sits on the narrator's shoe; the narrator looks down"),
    ("S17", (12, 'The', 1), "day", "park", "the crowd gasps; the line gasps"),
    ("S18", (13, 'LeBron', 1), "day", "park", "LeBron lifts the narrator high and spins"),
    ("S19", (14, 'Best', 1), "day", "park", "LeBron close, arms up: BEST FRIEND; sparkles"),
    ("S20", (15, 'For', 1), "day", "park", "the park: LeBron and the narrator walk together, an arm on the shoulder"),
    ("S21", (15, 'Front', 1), "day", "park", "the front row of the bleachers: the narrator with a juice box, cheering"),
    ("S22", (15, 'Our', 1), "day", "park", "the court: the narrator and LeBron do their handshake, sparkles"),
    ("S23", (16, 'Then', 1), "night", "street_night", "night street: LeBron on the narrator's porch, knocking"),
    ("S24", (17, 'He', 1), "night", "street_night", "the door opens: LeBron on the porch holding a suitcase"),
    ("S25", (17, 'And', 1), "night", "street_night", "low: the cat sits on the porch by the suitcase, staring up"),
    ("S26", (18, 'She', 1), "night", "street_night", "LeBron points at the narrator: she picked you"),
    ("S27", (18, 'yours', 1), "night", "street_night", "LeBron pushes the suitcase over; the narrator in the doorway, shocked"),
    ("S28", (19, 'Twenty', 1), "night", "street_night", "LeBron close, a tear, relieved"),
    ("S29", (19, 'Twenty', 2), "night", "street_night", "LeBron pats the narrator's shoulder, nodding"),
    ("S30", (20, 'Then', 1), "night", "street_night", "LeBron sprints down the night street; speed lines"),
    ("S31", (20, 'LeBron', 1), "night", "street_night", "the porch: the narrator and the cat watch him go"),
    ("S32", (21, 'The', 1), "day", "quiet", "the narrator's living room: the cat on the coffee table, staring at the narrator"),
    ("S33", (21, 'Then', 1), "day", "quiet", "close: the cat's paw pushes the juice box slowly to the edge"),
    ("S34", (21, 'off', 1), "day", "quiet", "the juice box falls; the narrator behind, shocked"),
    ("S35", (22, 'So', 1), "day", "park", "the park: the narrator holds up a tuna can, sly"),
    ("S36", (23, 'I', 1), "day", "park", "the narrator puts the tuna on the mailman's shoes; the mailman confused"),
    ("S37", (24, 'The', 1), "day", "park", "low: the cat walks past the tuna"),
    ("S38", (25, 'And', 1), "day", "park", "the cat sits on the narrator's shoe"),
    ("S39", (25, 'Again.', 1), "day", "park", "ENDING: the cat stares into the lens, slow blink; the narrator gives up"),
]
ACTIONS = [
    (1, "LeBron's", 1, "ding", -10), (2, "never", 1, "zap", -10), (2, "today", 1, "riser", -14), (3, "me", 1, "pop", -8),
    (3, "Worst", 1, "thud", -6), (5, "tuna", 1, "ding", -10), (5, "fish", 1, "boing", -8), (6, "catnip", 1, "sparkle", -8),
    (7, "hissed", 1, "zap", -4), (8, "court", 1, "hit", -10), (10, "tuna", 1, "step", -10), (10, "Grandma", 1, "step", -10),
    (10, "dog", 1, "step", -10), (11, "sat", 1, "pop", -6), (12, "gasped", 1, "whoosh", -6), (13, "spun", 1, "swish", -6),
    (14, "Best", 1, "hit", -4), (15, "juice", 1, "pop", -8), (15, "handshake", 1, "sparkle", -6), (16, "knocked", 1, "door", -6),
    (17, "suitcase", 1, "thud", -8), (17, "cat", 1, "squeak", -8), (18, "yours", 1, "thud", -4), (19, "man", 1, "boing", -12),
    (20, "ran", 1, "whoosh", -4), (21, "knocked", 1, "click", -8), (21, "table", 1, "thud", -6), (22, "tuna", 1, "ding", -8),
    (23, "shoes", 1, "pop", -8), (24, "tuna", 1, "step", -10), (25, "sat", 1, "pop", -6), (25, "Again", 1, "thud", -4),
]
REACTS = []
ACCENT = {(1, "lebron's"), (3, "me"), (3, "worst"), (5, "tuna"), (11, "shoe"), (14, "best"), (14, "friend"), (18, "yours"), (21, "table"), (25, "again")}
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
