"""Plan source for "Presents Make You Older" (a vertical blocky Short): shots, accents, tags, sound cues and reactions anchored to WORDS of the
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
    ("S01", (1, "In", 1), "street", "street_night", "HOOK (= the loop point): snowy street, Wren and Grandpa (80) in front with presents; behind them a man opens one and a beard pops out of his chin"),
    ("S02", (1, "makes", 1), "street", "street_night", "the man close: beard grown, hair greying, he sighs at the empty box"),
    ("S03", (2, "babies", 1), "home", "quiet", "a baby (tiny kid) sits under the tree with nothing in front of it, happy"),
    ("S04", (2, "Kids", 1), "home", "quiet", "a kid kneels by one present, picking at the tape with one finger"),
    ("S05", (2, "very", 1), "home", "quiet", "insert: the tape peels off sooo slowly, push-in"),
    ("S06", (2, "Grown-ups", 1), "home", "quiet", "Mom and Dad on the couch, a present each, faces sour"),
    ("S07", (2, "complain", 1), "home", "quiet", "Dad close: opens his, a grey streak, groans"),
    ("S08", (3, "And", 1), "home", "quiet", "Wren close, deadpan, one finger up: one rule"),
    ("S09", (3, "It", 1), "home", "quiet", "insert: a gift tag TO: WREN on a red present"),
    ("S10", (3, "because", 1), "home", "quiet", "Dad opens Wren's present by mistake; HE gets older, she does not"),
    ("S11", (4, "Homemade", 1), "home", "quiet", "insert: a lumpy homemade present with a hand-drawn tag, warm glow"),
    ("S12", (4, "They", 1), "street", "street_night", "a neighbour opens a homemade present and his grey hair goes dark: younger"),
    ("S13", (4, "exactly", 1), "home", "quiet", "Mrs. Pell knitting fast by her window, needles a blur"),
    ("S14", (5, "But", 1), "home", "quiet", "Wren close, sly: here's the weird part"),
    ("S15", (5, "Every", 1), "home", "quiet", "Christmas morning wide: the tree, sunlight, the pile of presents"),
    ("S16", (5, "my", 1), "home", "quiet", "insert: Wren's presents, every one already opened and closed again"),
    ("S17", (5, "with", 1), "home", "quiet", "insert: tape everywhere, a mummy of tape; Wren's face in the background"),
    ("S18", (6, "Mom", 1), "home", "quiet", "Mom in the kitchen, shrugging: the cat"),
    ("S19", (6, "We", 1), "home", "quiet", "insert: the empty CAT bowl on the kitchen floor; Wren deadpan behind"),
    ("S20", (7, "My", 1), "home", "quiet", "Wren to the lens, small wave: my name is Wren"),
    ("S21", (7, "and", 1), "home", "quiet", "Wren at the table, a craft mess, glue on her hands"),
    ("S22", (7, "My", 2), "home", "quiet", "Wren holds up the scarf, proud"),
    ("S23", (7, "It", 1), "home", "quiet", "insert: the scarf: five holes, one sleeve flops out"),
    ("S24", (7, "Kids", 1), "hall", "hallway", "school hall: kids point and laugh, Wren with the scarf"),
    ("S25", (7, "Now", 1), "street", "street_night", "even Mrs. Pell and Dad wave: hi Lumpy; Wren deadpan"),
    ("S26", (8, "Then", 1), "home", "quiet", "Grandpa in his chair by the window, very old, stooped"),
    ("S27", (8, "He's", 1), "home", "quiet", "Grandpa close: white beard, glasses, tired eyes"),
    ("S28", (8, "He", 1), "home", "quiet", "Grandpa standing up slowly, creaking"),
    ("S29", (8, "and", 1), "home", "quiet", "Wren offers Grandpa a present; he pushes it back"),
    ("S30", (9, "Grandpa", 1), "home", "quiet", "two-shot: Wren and Grandpa, he pats her beanie"),
    ("S31", (9, "I've", 1), "home", "quiet", "Grandpa close, smiling: I've got enough years"),
    ("S32", (10, "Then", 1), "street", "street_night", "the house at night in the snow, one window glowing: Christmas Eve"),
    ("S33", (10, "I", 1), "night", "room_night", "Wren in bed, wide awake, staring at the ceiling"),
    ("S34", (10, "crept", 1), "tree", "quiet", "Wren creeping in from the dark doorway, on tiptoe"),
    ("S35", (10, "and", 1), "tree", "quiet", "reveal: Grandpa on the floor by the glowing tree, presents round him"),
    ("S36", (10, "sitting", 1), "tree", "quiet", "Grandpa close, lit by the tree, a present in his hands"),
    ("S37", (10, "opening", 1), "tree", "quiet", "insert: his hands tearing the paper off Wren's present"),
    ("S38", (10, "Rip", 1), "tree", "quiet", "RIP, RIP: a present bursts open, his beard drops longer, then another"),
    ("S40", (10, "Rip", 3), "tree", "quiet", "RIP: another, longer still"),
    ("S41", (10, "His", 1), "tree", "quiet", "wide: the beard reaches his knees; Wren frozen in the doorway"),
    ("S43", (10, "all", 1), "tree", "quiet", "Wren close in the doorway, shock"),
    ("S42", (11, "Then", 1), "tree", "quiet", "Grandpa tips over sideways into the paper and lies still"),
    ("S44", (12, "Mom", 1), "tree", "quiet", "Mom on the phone in the kitchen, lights on, panic"),
    ("S45", (12, "The", 2), "tree", "quiet", "the doctor kneels by Grandpa, shakes his head"),
    ("S46", (12, "He's", 1), "tree", "quiet", "doctor close: he's out of years"),
    ("S47", (13, "Dad", 1), "street", "street_night", "Dad runs down the snowy street"),
    ("S48", (13, "bought", 1), "tree", "quiet", "Dad bursts in with a wrapped medicine box"),
    ("S49", (13, "Grandpa", 1), "tree", "quiet", "Grandpa opens it; his beard grows longer: older"),
    ("S50", (14, "The", 1), "tree", "quiet", "the neighbours at the door, snow behind them"),
    ("S51", (14, "Mrs", 1), "tree", "quiet", "Mrs. Pell hands over socks, smiling"),
    ("S52", (14, "so", 1), "tree", "quiet", "Grandpa: nothing; one hair turns brown"),
    ("S53", (14, "Ruby", 1), "tree", "quiet", "Ruby holds out the cookie plate"),
    ("S54", (14, "One", 1), "tree", "quiet", "Grandpa still grey and limp; Ruby's face falls"),
    ("S55", (15, "That's", 1), "tree", "quiet", "Wren close: the penny drops, slow push"),
    ("S56", (15, "Grandpa", 1), "tree", "quiet", "FLASHBACK: Grandpa at night re-taping her opened presents"),
    ("S57", (15, "every", 1), "tree", "quiet", "flashback: year after year, he gets older each time"),
    ("S58", (15, "He", 1), "tree", "quiet", "Wren close, eyes shining"),
    ("S59", (16, "And", 1), "tree", "quiet", "Wren looks at her own hands, then up: an idea"),
    ("S60", (17, "I", 1), "night", "room_night", "Wren runs into her room"),
    ("S61", (17, "Under", 1), "night", "room_night", "Wren on the floor, looking under the bed"),
    ("S62", (17, "The", 1), "night", "room_night", "insert: the lumpy scarf"),
    ("S63", (17, "A", 1), "night", "room_night", "insert: the mug that took all summer"),
    ("S64", (17, "A", 2), "night", "room_night", "insert: the birdhouse, crooked"),
    ("S65", (18, "I", 1), "night", "room_night", "Wren wrapping fast, paper flying"),
    ("S66", (18, "with", 1), "night", "room_night", "insert: three presents mummified in tape"),
    ("S67", (19, "Grandpa", 1), "tree", "quiet", "Grandpa, weak, opens the scarf"),
    ("S68", (19, "and", 1), "tree", "quiet", "his back straightens a little"),
    ("S69", (19, "Not", 1), "tree", "quiet", "Wren worried, the others behind her"),
    ("S70", (19, "He", 1), "tree", "quiet", "he opens the mug"),
    ("S71", (19, "and", 2), "tree", "quiet", "his beard and hair turn grey, shorter"),
    ("S72", (19, "Then", 1), "tree", "quiet", "Wren hands him the birdhouse"),
    ("S73", (19, "Four", 1), "tree", "quiet", "Wren close: four whole years"),
    ("S74", (19, "Crack", 1), "tree", "quiet", "CRACK: the birdhouse breaks open in his hands"),
    ("S75", (19, "fell", 1), "tree", "quiet", "insert: the pieces in his hands"),
    ("S76", (20, "His", 1), "tree", "quiet", "the beard shrinks and turns brown"),
    ("S77", (20, "His", 2), "tree", "quiet", "Grandpa close: his eyes open"),
    ("S78", (20, "He", 1), "tree", "quiet", "he sits up and looks at Wren"),
    ("S79", (20, "looked", 1), "tree", "quiet", "Wren close, holding her breath"),
    ("S80", (21, "Lumpy", 1), "tree", "quiet", "Grandpa close: Lumpy, he said"),
    ("S81", (21, "Now", 1), "tree", "quiet", "two-shot: he hugs her; now I've got enough years"),
    ("S82", (22, "Now", 1), "home", "quiet", "ENDING, day: Grandpa (brown beard) and Wren crafting together at the table"),
    ("S83", (22, "very", 1), "home", "quiet", "insert: two terrible crooked presents, glue everywhere"),
    ("S84", (22, "He", 1), "street", "street_night", "LOOP: out on the snowy street, Grandpa (80) and Wren walk into the exact first frame of S01; the film cuts straight back to the start"),
]
ACTIONS = [
    (1, "open", 1, "boing", -6), (2, "very", 1, "squeak", -8), (2, "complain", 1, "thud", -8), (3, "rule", 1, "ding", -6),
    (3, "opens", 1, "boing", -6), (4, "back", 1, "sparkle", -5), (5, "tape", 1, "squeak", -6), (6, "cat", 2, "ding", -8),
    (7, "sleeve", 1, "boing", -8), (7, "Lumpy", 1, "zap", -8), (8, "150", 1, "creak", -6), (9, "years", 1, "sparkle", -8),
    (10, "Eve", 1, "riser", -10), (10, "crept", 1, "creak", -6), (10, "Rip", 1, "swish", -2), (10, "Rip", 2, "swish", -2),
    (10, "Rip", 3, "swish", -2), (10, "knees", 1, "boing", -6), (11, "fell", 1, "thud", -2), (12, "doctor", 1, "door", -8),
    (13, "ran", 1, "step", -8), (13, "older", 1, "boing", -6), (14, "Pell", 1, "door", -8), (14, "minutes", 2, "sparkle", -10),
    (14, "enough", 1, "thud", -8), (15, "understood", 1, "ding", -6), (17, "upstairs", 1, "step", -6), (18, "tape", 1, "squeak", -6),
    (19, "straighter", 1, "sparkle", -6), (19, "grey", 1, "sparkle", -5), (19, "Crack", 1, "hit", -2), (20, "brown", 1, "sparkle", -4),
    (20, "opened", 1, "ding", -6), (21, "years", 1, "sparkle", -6), (22, "80", 1, "bloop", -6),
]
REACTS = []
# editing hits, on the word: punch (a fast 10 % zoom-in that eases back), shake (impact), flash (white flash: magic)
FX = [
    (1, "older", 1, "punch"), (3, "rule", 1, "punch"), (4, "backwards", 1, "flash"), (7, "Lumpy", 1, "punch"),
    (8, "150", 1, "punch"), (10, "Rip", 1, "shake"), (10, "Rip", 2, "shake"), (10, "Rip", 3, "shake"),
    (10, "knees", 1, "punch"), (11, "fell", 1, "shake"), (12, "years", 1, "punch"), (15, "understood", 1, "punch"),
    (19, "straighter", 1, "flash"), (19, "grey", 1, "flash"), (19, "Crack", 1, "shake"), (20, "brown", 1, "flash"),
    (20, "opened", 1, "punch"), (21, "Lumpy", 1, "punch"),
]  # nothing in the last 0.6 s: the loop seam must match the first frame exactly
ACCENT = {(1, "older"), (3, "rule"), (4, "backwards"), (7, "lumpy"), (10, "rip"), (19, "crack"), (21, "lumpy")}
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
    total = words[-1]["end"] + 0.25  # LOOP: no silent hold; the last line runs into the first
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
        f"export const FX = {json.dumps([{'t': round(find(words, tn, wd, nth)['t'], 3), 'kind': k, 'word': wd} for tn, wd, nth, k in FX])} as const;\n"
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
