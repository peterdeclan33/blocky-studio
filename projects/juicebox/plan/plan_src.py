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
    ("S01", (1, 'In', 1), "day", "park", 'HOOK: the town court, kids in red 23s everywhere, mid-dunk and mid-flex; the narrator (lime 1) in the middle, unimpressed'),
    ("S02", (1, 'wants', 1), "day", "park", 'a giant red 23 banner over the court; three kids copy the same dunk pose under it'),
    ("S03", (2, 'Huss', 1), "day", "park", 'the whole crowd chants, fists pumping on each Huss; push-in'),
    ("S04", (3, 'Except', 1), "day", "park", "the narrator close, flat face, the only one not chanting; on 'like' the crowd behind freezes and gasps, a ball drops"),
    ("S05", (4, 'I', 1), "day", "quiet", "the narrator's bedroom: a huge Boban poster (a very tall blocky player in blue), the narrator with heart eyes"),
    ("S06", (5, 'Seven', 1), "day", "quiet", 'tilt up the poster: it runs floor to ceiling and keeps going'),
    ("S07", (5, 'Hands', 1), "day", "quiet", 'insert: the narrator holds up a pizza box next to their tiny hand'),
    ("S08", (6, 'Small', 1), "day", "hallway", "the school hallway: a height chart on the wall, the narrator's mark at the very bottom"),
    ("S09", (6, "I'm", 1), "day", "park", 'PE on the court: the class lines up by height, the narrator at the end, a head shorter than everyone'),
    ("S10", (7, 'So', 1), "day", "park", 'the court: the narrator drags a bucket to the free-throw line, determined; whoosh'),
    ("S11", (8, 'I', 1), "day", "park", "on the bucket at the line, wobbling; on 'Airball' the shot falls way short of the rim and the bucket tips"),
    ("S12", (9, 'I', 1), "day", "park", "Grandpa's giant shoes: the narrator clomps across the court"),
    ("S13", (9, 'Faceplant', 1), "day", "park", 'faceplant flat on the court, shoes in the air'),
    ("S14", (10, 'I', 1), "night", "street_night", 'night: the narrator hangs from the monkey bars under the stars, legs dangling'),
    ("S15", (10, 'every', 1), "night", "street_night", "close: the narrator's face straining, arms at full stretch"),
    ("S16", (10, 'Zero', 1), "day", "quiet", 'the doorframe height marks: the new pencil line exactly on the old one'),
    ("S17", (11, 'Jax', 1), "day", "park", 'Jax (blond, tall, red 23) spins a ball on one finger, smirking'),
    ("S18", (11, 'Now', 1), "day", "park", 'the kids laugh and point; the narrator deadpan in front'),
    ("S19", (12, 'Then', 1), "night", "street_night", 'night street: every window goes dark at once; the router light blinks red'),
    ("S20", (13, 'The', 1), "night", "room_night", "Grandpa's living room: an old boxy TV glows, Grandpa asleep in his armchair"),
    ("S21", (13, "Grandpa's", 1), "night", "room_night", 'push in on the old boxy TV: the screen flickers on, the only light in the room'),
    ("S22", (14, 'And', 1), "night", "room_night", 'TWIST: the TV close-up: a game, a player in red 23 (seen from behind) takes the ball'),
    ("S23", (15, 'Fine', 1), "night", "room_night", 'the narrator flops onto the couch, arms crossed, sly: fine. One.'),
    ("S24", (16, 'He', 1), "night", "room_night", 'on the TV: number 23 flies down the court and pins a shot to the backboard'),
    ("S25", (16, 'pinned', 1), "night", "room_night", "the narrator's face lit by the TV: the jaw drops"),
    ("S26", (17, 'He', 1), "night", "room_night", 'on the TV: a behind-the-back pass to a wide-open teammate'),
    ("S27", (17, 'guy', 1), "night", "room_night", 'on the TV: the open teammate catches it and scores'),
    ("S28", (18, 'He', 1), "night", "room_night", 'on the TV: 23 lifts a teammate off the floor in a hug'),
    ("S29", (18, 'like', 1), "night", "room_night", 'the narrator close: heart eyes, leaning toward the screen'),
    ("S30", (19, 'One', 1), "night", "room_night", 'time-lapse: snacks pile up, the window goes from night to dawn, Grandpa still asleep'),
    ("S31", (20, 'By', 1), "day", "quiet", 'the bedroom at sunrise: a big red 23 poster pasted right over the Boban poster'),
    ("S32", (20, 'had', 1), "day", "quiet", 'close: the narrator slaps the last corner of tape on the 23 poster'),
    ("S33", (21, 'I', 1), "day", "quiet", 'the transformation: the narrator pops into the red 23 jersey (pop), then the headband (pop)'),
    ("S34", (21, 'sweatbands', 1), "day", "quiet", 'sweatbands pop on (pop), then the socks pull up (pop): full 23 kit, a proud pose'),
    ("S35", (22, 'At', 1), "night", "park", 'game night at the court: packed stands; the narrator in full 23 kit on the bench, chanting'),
    ("S36", (22, 'chanted', 1), "night", "park", 'the narrator chants, mouth wide, fists up, among the crowd'),
    ("S37", (23, 'Huss', 1), "night", "park", 'the narrator standing on the bench, the loudest of the whole crowd'),
    ("S38", (24, 'Did', 1), "day", "park", 'the next day: the narrator on the court in the 23 kit, ball in hand, full of confidence'),
    ("S39", (25, 'No', 1), "day", "park", 'deadpan close-up: no. Then the bucket comes back into frame'),
    ("S40", (26, 'airball', 1), "day", "park", 'the bucket again: airball again, in the 23 kit'),
    ("S41", (27, 'I', 1), "day", "park", "Grandpa's shoes again: faceplant again"),
    ("S42", (28, 'But', 1), "day", "park", 'low angle from the floor: the narrator face-down on the court, a missed ball rolling away'),
    ("S43", (28, 'whole', 1), "day", "park", "the stands: the whole town cups their hands and chants 'give up', laughing"),
    ("S44", (29, 'But', 1), "day", "park", 'the narrator pushes up off the floor, determined, and turns to the giant 23 banner'),
    ("S45", (29, 'like', 1), "day", "park", 'low hero angle: the narrator in full 23 kit in front of the glowing 23 banner'),
    ("S46", (30, 'Huss', 1), "day", "park", 'the narrator chants alone, fists pumping on each Huss; the stands go quiet'),
    ("S47", (31, 'And', 1), "day", "park", 'Jax in the stands: the smirk slowly turns into a grin'),
    ("S48", (31, 'Now', 1), "day", "park", 'ENDING: the kids point and grin, the narrator strikes the proudest 23 pose with the ball; slow push-in'),
]
ACTIONS = [
    (2, "Huss", 1, "hit", -8), (2, "Huss", 2, "hit", -8), (2, "Huss", 3, "hit", -6),
    (3, "like", 1, "thud", -10), (4, "Boban", 1, "sparkle", -6), (5, "Seven", 1, "riser", -14), (5, "pizza", 1, "pop", -8),
    (8, "Airball", 1, "boing", -6), (9, "shoes", 1, "step", -8), (9, "Faceplant", 1, "thud", -4), (10, "Zero", 1, "ding", -10),
    (11, "Baby", 2, "squeak", -10), (12, "down", 1, "click", -6), (13, "TV", 1, "zap", -10), (16, "pinned", 1, "hit", -4),
    (17, "pass", 1, "swish", -8), (18, "family", 1, "sparkle", -8), (19, "twelve", 1, "tick", -8),
    (21, "jersey", 1, "pop", -6), (21, "headband", 1, "pop", -6), (21, "sweatbands", 1, "pop", -6), (21, "socks", 1, "pop", -6),
    (23, "Huss", 1, "hit", -8), (23, "Huss", 2, "hit", -8), (23, "Huss", 3, "hit", -6),
    (26, "airball", 1, "boing", -6), (27, "faceplant", 1, "thud", -4),
    (28, "up", 1, "boing", -10), (29, "king", 1, "sparkle", -6),
    (30, "Huss", 1, "hit", -8), (30, "Huss", 2, "hit", -8), (30, "Huss", 3, "hit", -6), (31, "Bron", 1, "ding", -8),
]
REACTS = []
ACCENT = {(1, "lebron"), (4, "boban"), (8, "airball"), (9, "faceplant"), (14, "video"), (19, "twelve"), (25, "no"), (29, "king"), (31, "bron")}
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
