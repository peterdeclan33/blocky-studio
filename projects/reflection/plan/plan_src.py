"""Plan source for "The Reflection" (a vertical blocky Short): shots, sound cues and editing hits anchored to WORDS of
the voice-over. Re-run after every VO change. Writes src/plan.gen.ts, plan/cues.json and plan/SHOTS.md.

    python plan/plan_src.py vo/timings.json

LOOP: the last shot (the swapped kid climbing out of the mirror to be sent to school) is the first frame of S01.
"""
import json, sys
from pathlib import Path

FPS = 30
LEAD = 2  # captions appear 2 frames before the word

SHOTS = [
    # id, anchor (turn, word, nth), mood, place (ambience bed), what we see
    ("S01", (1, "In", 1), "bath", "quiet", "HOOK (= loop point): bathroom, morning. A kid climbs OUT of the mirror over the sink; Mira watches, holding out the school bag"),
    ("S02", (1, "go", 1), "autumn", "suburb", "outside Mira's house (teal door): the reflection walks down the path with her school bag; Mira in pyjamas waves from the doorway"),
    ("S03", (2, "You", 1), "bath", "quiet", "insert: Mira's knuckle taps the glass twice; her reflection taps back"),
    ("S04", (2, "and", 1), "bath", "quiet", "the reflection's hands come through the glass; it climbs over the sink"),
    ("S05", (3, "Everyone", 1), "autumn", "suburb", "the main crossroads: reflections stream in from every street toward the school, leaves falling"),
    ("S06", (3, "Reflections", 1), "school", "quiet", "classroom: rows of reflections sit bolt upright, hands folded"),
    ("S07", (3, "They", 1), "school", "quiet", "the teacher scolds; Mira's reflection just smiles, mouth shut"),
    ("S08", (3, "They", 2), "autumn", "suburb", "3:00 by the school clock: reflections walk home down a side street, each turning into its own driveway"),
    ("S09", (4, "So", 1), "home", "quiet", "Mira sprawled on the couch in pyjamas with snacks and her phone, every day"),
    ("S11", (4, "day.", 1), "school", "quiet", "the reflection writes a test, fast"),
    ("S12", (4, "Gym.", 1, -0.16), "gym", "quiet", "the reflection sinks a basket"),
    ("S13", (4, "Picture", 1), "gym", "quiet", "picture day: the reflection on the stool, FLASH"),
    ("S14", (5, "But", 1), "home", "quiet", "Mira close on the couch, to the lens: the weird part"),
    ("S15", (5, "My", 1), "home", "quiet", "the reflection hands Mom an A+ paper; Mom beams"),
    ("S16", (5, "better", 1), "home", "quiet", "insert: on the fridge, its A+ next to Mira's C"),
    ("S17", (6, "Then", 1), "home", "quiet", "kitchen: Mom and the reflection; Mira walks in, ignored"),
    ("S18", (6, "laughing", 1), "home", "quiet", "Mom close, laughing hard at the reflection's joke"),
    ("S19", (7, "Then", 1), "home", "quiet", "the dog wags and leans on the reflection"),
    ("S20", (7, "and", 1), "home", "quiet", "the dog turns on Mira: crouched, growling; Mira backs off"),
    ("S21", (8, "Last", 1), "autumn", "suburb", "Friday, low sun: Mira's reflection walks home alone up her street, too calm"),
    ("S22", (8, "came", 1), "bath", "quiet", "the reflection walks into the bathroom; Mira waits at the mirror"),
    ("S23", (8, "But", 1), "bathWrong", "quiet", "it does NOT climb in; it stands still, staring at Mira, the light dims"),
    ("S24", (8, "It", 3), "bathWrong", "quiet", "insert: its hand grabs Mira's wrist"),
    ("S25", (8, "and", 1), "bathWrong", "quiet", "it raises her hand and taps the glass twice with it"),
    ("S26", (9, "Then", 1), "bathWrong", "quiet", "FLASH: Mira is yanked into the glass"),
    ("S27", (9, "other", 1), "void", "quiet", "Mira inside the mirror world, turning, shock; then the beat"),
    ("S28", (10, "I", 1), "void", "quiet", "from inside: Mira's palms on the glass; outside, the reflection waves bye"),
    ("S29", (10, "It", 1), "void", "quiet", "insert: her fists pound the glass; nothing moves"),
    ("S30", (11, "Now", 1), "dinner", "quiet", "dinner wide: the family eats, Mira trapped in the hall mirror at the end of the table"),
    ("S31", (11, "It's", 1), "void", "quiet", "from inside the mirror: the reflection at the head of the table stares at her"),
    ("S32", (11, "than", 1), "dinner", "quiet", "the reflection close: a slow sly smile"),
    ("S33", (12, "And", 1), "bathWrong", "quiet", "next morning: the reflection at the bathroom mirror, Mira inside; it taps twice"),
    ("S34", (12, "sending", 1), "bath", "quiet", "LOOP: Mira climbs out of the mirror, bag held out for her; this is the first frame of S01"),
]
ACTIONS = [
    (2, "tap", 1, "knock", -6), (2, "twice,", 1, "knock", -6), (2, "climbs", 1, "swish", -6), (3, "polite.", 1, "ding", -10),
    (3, "three.", 1, "ding", -8), (4, "Tests.", 1, "pop", -6), (4, "Gym.", 1, "boing", -6), (4, "day.", 2, "flash", -4),
    (5, "grades", 1, "ding", -6), (6, "laughing", 1, "laugh", -8), (7, "growling", 2, "growl", -2),
    (8, "three,", 1, "tick", -4), (8, "didn't", 1, "riser", -8), (8, "hand,", 1, "grab", -4), (8, "tapped", 1, "knock", -4),
    (8, "twice.", 1, "knock", -4), (9, "Then", 1, "whoosh", -2), (9, "side.", 1, "hit", -4), (10, "pushed", 1, "thud", -6),
    (10, "hard.", 1, "thud", -4), (11, "dinner", 1, "clink", -10), (12, "sending", 1, "swish", -6),
]
REACTS = []
# (time s, kind, gain): negative = from the end. The breach is at 0.2 s (Film.tsx HOOK.breach)
HOOK_CUES = [(-0.47, "thud", -14), (-0.30, "thud", -12), (0.12, "whoosh", -3), (0.2, "hit", -2), (0.2, "knock", -6)]
FX = [
    (1, "reflection", 1, "punch"), (2, "climbs", 1, "punch"), (4, "Picture", 1, "flash"), (5, "weird", 1, "punch"),
    (7, "growling", 2, "shake"), (8, "didn't", 1, "punch"), (8, "tapped", 1, "shake"), (9, "Then", 1, "flash"),
    (9, "side.", 1, "punch"), (10, "hard.", 1, "shake"), (11, "me", 1, "punch"),
]  # nothing in the last 0.6 s: the loop seam must match the first frame exactly
ACCENT = {(1, "reflection"), (5, "weird"), (7, "me"), (8, "didn't"), (9, "side"), (11, "me"), (12, "me")}
TAGS = []
CHUNK_WORDS = 1  # one word at a time (the reference style)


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
    for i, (sid, anc, mood, place, note) in enumerate(SHOTS):
        tn, wd, nth = anc[:3]
        t0 = 0.0 if i == 0 else find(words, tn, wd, nth)["t"] + (anc[3] if len(anc) > 3 else 0.0)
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
    # the hook, not on a word: palms thump the glass from inside at the end of S34, then she bursts out at 0.2 s
    for t, kind, gain in HOOK_CUES:
        cues.append({"t": round(t if t >= 0 else total + t, 3), "kind": kind, "var": len(cues), "gain": gain, "word": "(hook)"})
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
