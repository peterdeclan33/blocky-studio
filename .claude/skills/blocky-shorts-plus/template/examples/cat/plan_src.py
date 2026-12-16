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
    ("S01", (1, "Today", 1), "home", "quiet", "HOOK: cat close-up, bored; Mother's hand reaches in to pet; the cat leans away"),
    ("S02", (1, "attention", 1), "home", "quiet", "'Not today': the cat turns its head away, side-eye, the hand pets air"),
    ("S03", (2, "She", 1), "home", "quiet", "Mother crouched, heart eyes, arms open: pretty kitty"),
    ("S04", (2, "Correct", 1), "home", "quiet", "the cat, smug, walks out of her arms, tail up"),
    ("S05", (3, "Now", 1), "shade", "quiet", "low angle up the fridge: the cat lying on top, eyes on her"),
    ("S06", (4, "She", 1), "home", "quiet", "high angle from the fridge: Mother at the counter, back turned"),
    ("S07", (5, "She", 1), "home", "quiet", "Mother glances straight up at the fridge (at us)"),
    ("S08", (6, "She", 1), "home", "quiet", "Mother shakes the treat bag up at the fridge"),
    ("S09", (6, "I", 1), "shade", "quiet", "the cat, a statue, bored"),
    ("S10", (6, "am", 1), "home", "quiet", "the dog losing his mind at her feet, jumping for the bag"),
    ("S11", (7, "She", 1), "home", "quiet", "insert: the bag shakes again"),
    ("S12", (7, "One", 1), "shade", "quiet", "the cat: one ear twitches, nothing else"),
    ("S13", (8, "I", 1), "shade", "quiet", "the cat's slow, evil blink"),
    ("S14", (8, "Maybe", 1), "night", "room_night", "flash-forward: the clock on 3:00 in the dark bedroom"),
    ("S15", (9, "But", 1), "shade", "quiet", "the cat turns its back to her on the fridge"),
    ("S16", (10, "Then", 1), "home", "quiet", "the living room: Mother flops onto the couch"),
    ("S17", (10, "picked", 1), "home", "quiet", "she scoops up the dog"),
    ("S18", (11, "The", 1), "shade", "quiet", "TWIST: snap push-in on the cat, eyes going wide"),
    ("S19", (12, "She's", 1), "home", "quiet", "Mother scratching the dog's ears, hearts"),
    ("S20", (12, "He's", 1), "home", "quiet", "dog close-up: tongue out, tail spinning"),
    ("S21", (13, "She", 1), "home", "quiet", "Mother nose to nose with the dog, heart eyes"),
    ("S22", (14, "I", 1), "shade", "quiet", "the cat on the fridge, thinking, one eye squinting"),
    ("S23", (14, "I've", 1), "shade", "quiet", "the cat close-up, side-eye"),
    ("S24", (15, "I", 1), "home", "quiet", "the cat jumps down from the fridge"),
    ("S25", (15, "Walked", 1), "home", "quiet", "the slow strut past the couch, tail up"),
    ("S26", (15, "Tail", 1), "home", "quiet", "low: tail up in front, Mother behind still on the dog"),
    ("S27", (16, "So", 1), "home", "quiet", "on the table: paw on the phone, eye contact, push"),
    ("S28", (17, "Now", 1), "home", "quiet", "Mother, shocked; the phone on the rug"),
    ("S29", (18, "She", 1), "home", "quiet", "the cat in Mother's arms, petted"),
    ("S30", (18, "Three", 1), "home", "quiet", "cat close-up in her arms, annoyed: three, max"),
    ("S31", (18, "Then", 1), "home", "quiet", "the cat hops down and walks off"),
    ("S32", (19, "That", 1), "night", "room_night", "the bedroom at night: Mother asleep, the door ajar"),
    ("S33", (20, "Three", 1), "night", "room_night", "3:00: the cat sits on her face"),
    ("S34", (21, "Mother", 1), "night", "room_night", "the cat close-up, staring down, deadly serious"),
    ("S35", (22, "She", 1), "night", "room_night", "Mother rolls over; the cat slides onto the pillow"),
    ("S36", (22, "not", 1), "night", "room_night", "Mother close-up, eyes closed, calm: not today"),
    ("S37", (23, "I've", 1), "night", "room_night", "ENDING: the cat frozen, eyes huge, slow push-in, a tiny nod"),
]
ACTIONS = [
    (2, "kitty", 1, "sparkle", -6), (2, "walked", 1, "step", -10), (6, "shook", 1, "tick", -4), (6, "dog", 1, "boing", -6),
    (7, "shook", 1, "tick", -4), (7, "ear", 1, "click", -6), (8, "three", 1, "tick", -8), (10, "sat", 1, "thud", -8),
    (11, "dog", 1, "hit", -4), (12, "happy", 1, "sparkle", -6), (13, "good", 1, "sparkle", -6), (15, "jumped", 1, "whoosh", -6),
    (15, "down", 1, "thud", -8), (16, "off", 1, "thud", -4), (18, "picked", 1, "swish", -8), (18, "left", 1, "step", -8),
    (20, "sat", 1, "thud", -6), (22, "rolled", 1, "swish", -6), (23, "respected", 1, "ding", -8),
]
REACTS = []
ACCENT = {(1, "today"), (11, "dog"), (16, "knocked"), (22, "today"), (23, "respected")}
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
