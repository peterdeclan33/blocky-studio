"""Dinner Is at Six: shots, sound actions and accents anchored to words of vo/dinner/final/timings.json.
    python plan/dinner_src.py   -> src/dinner/plan.gen.ts, plan/dinner/cues.json, plan/dinner/SHOTS.md"""
import sys
from plan_lib import run

SHOTS = [
    ("D01", (1, "Mother", 1), "dusk", "quiet", "COLD OPEN 5:55: the cat on the counter screaming up at Mother, over her shoulder"),
    ("D02", (1, "MOTHER", 3), "dusk", "quiet", "snap push-in: the screaming face, nose to nose"),
    ("D03", (2, "I", 1), "home", "quiet", "calm day: the cat loafing on the couch, bored, 'I do not need Mother'"),
    ("D04", (2, "I", 2), "home", "quiet", "the cat close-up, deadpan, 'on the record'"),
    ("D05", (3, "Nine", 1), "home", "quiet", "9:00 on the wall clock, Mother waves good morning up at the fridge"),
    ("D06", (3, "I", 1), "shade", "quiet", "the cat on the fridge turns to look at the wall"),
    ("D07", (4, "Noon", 1), "home", "quiet", "12:00: Mother reaches to pet the cat on the couch"),
    ("D08", (4, "I", 1), "home", "quiet", "the cat shuffles one inch left, the hand misses"),
    ("D09", (4, "Exactly", 1), "home", "quiet", "close-up: smug, the hand just out of reach"),
    ("D10", (5, "Three", 1), "home", "quiet", "3:00: Mother calls, hands cupped round her mouth"),
    ("D11", (5, "I", 1), "shade", "quiet", "the cat on the fridge, eyes closed, at peace; an ear flicks"),
    ("D12", (6, "Five", 1), "dusk", "quiet", "5:55: snap push-in on the clock"),
    ("D13", (7, "Mother", 1), "dusk", "quiet", "the cat sprints across the kitchen to Mother, screaming"),
    ("D14", (8, "I", 1), "dusk", "quiet", "the cat rubbing round Mother's legs, hearts"),
    ("D15", (8, "Look", 1), "dusk", "quiet", "low: rubbing harder, the whole cat leaning in"),
    ("D16", (9, "I'm", 1), "dusk", "quiet", "the cat falls over on its side"),
    ("D17", (10, "She", 1), "dusk", "quiet", "Mother looks down and points at the clock: not time yet"),
    ("D18", (11, "It's", 1), "dusk", "quiet", "5:57 on the clock, push"),
    ("D19", (11, "In", 1), "dusk", "quiet", "the cat close-up, squint: next week"),
    ("D20", (12, "I", 1), "dusk", "quiet", "screaming at the empty bowl"),
    ("D21", (12, "screamed", 2), "dusk", "quiet", "screaming at the cupboard"),
    ("D22", (12, "screamed", 3), "dusk", "quiet", "screaming at the dog"),
    ("D23", (12, "He", 1), "dusk", "quiet", "the dog, offended, turns away"),
    ("D24", (13, "I", 1), "dusk", "quiet", "the cat sits on Mother's laptop on the coffee table"),
    ("D25", (13, "It", 1), "dusk", "quiet", "insert: the screen types ffffffff"),
    ("D26", (13, "She", 1), "dusk", "quiet", "Mother on the couch, flat look: she knew"),
    ("D27", (14, "Six", 1), "dusk", "quiet", "6:00: Mother opens the can, the cat at her feet"),
    ("D28", (15, "The", 1), "dusk", "quiet", "the cat close-up, eyes huge: the most beautiful sound"),
    ("D29", (16, "She", 1), "dusk", "quiet", "Mother crouches, puts the bowl down"),
    ("D30", (16, "aww", 1), "dusk", "quiet", "Mother close-up, heart eyes: you do love me"),
    ("D31", (17, "I", 1), "dusk", "quiet", "the cat eats: three bites"),
    ("D32", (18, "Then", 1), "dusk", "quiet", "the cat walks away, tail up"),
    ("D33", (19, "She", 1), "dusk", "quiet", "Mother, arms out: hey, come back"),
    ("D34", (19, "I", 1), "dusk", "quiet", "Mother close-up, sad"),
    ("D35", (20, "We", 1), "dusk", "quiet", "the cat looks back over its shoulder: it was dinner"),
    ("D36", (21, "Seven", 1), "evening", "quiet", "7:00, evening: Mother says goodnight from the kitchen"),
    ("D37", (21, "I", 1), "evening", "quiet", "the cat on the couch turns to the wall"),
    ("D38", (22, "See", 1), "evening", "quiet", "ENDING: the cat side-eyes the lens, slow push: see you at breakfast"),
]
ACTIONS = [
    (1, "Mother", 1, "hit", -6), (7, "Mother", 1, "whoosh", -6), (8, "love", 1, "sparkle", -8), (9, "fell", 1, "thud", -5),
    (4, "moved", 1, "swish", -10), (5, "called", 1, "pop", -10), (11, "fifty-seven", 1, "tick", -6), (12, "bowl", 1, "hit", -8),
    (12, "dog", 1, "boing", -8), (13, "sat", 1, "thud", -8), (13, "ffffffff", 1, "click", -6), (14, "opened", 1, "pop", -4),
    (15, "beautiful", 1, "sparkle", -6), (16, "down", 1, "thud", -10), (16, "aww", 1, "sparkle", -8), (17, "bites", 1, "click", -8),
    (18, "walked", 1, "step", -10), (20, "dinner", 1, "ding", -8), (22, "breakfast", 1, "ding", -10),
]
ACCENT = {(1, "mother"), (2, "need"), (7, "mother"), (11, "week"), (13, "ffffffff"), (20, "dinner"), (22, "breakfast")}

if __name__ == "__main__":
    sys.exit(run("dinner", SHOTS, ACTIONS, ACCENT, sys.argv[1] if len(sys.argv) > 1 else "vo/dinner/final/timings.json"))
