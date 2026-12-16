"""The Cucumber: shots, sound actions and accents anchored to words of vo/cucumber/final/timings.json.
    python plan/cucumber_src.py   -> src/cucumber/plan.gen.ts, plan/cucumber/cues.json, plan/cucumber/SHOTS.md"""
import sys
from plan_lib import run

SHOTS = [
    ("C01", (1, "I", 1), "home", "quiet", "HOOK: the cat frozen mid-air over the kitchen, screaming, legs out; the cucumber tiny below"),
    ("C02", (2, "I've", 1), "home", "quiet", "the cat on the couch, cool, smug: stared down the vacuum"),
    ("C03", (2, "I've", 2), "home", "quiet", "the cat swats the sleeping dog on the rug"),
    ("C04", (2, "He", 1), "home", "quiet", "the dog, oblivious and happy"),
    ("C05", (3, "This", 1), "home", "quiet", "morning: the cat walks to its bowl"),
    ("C06", (4, "And", 1), "home", "quiet", "the cat eating; behind it, Mother's hand sets down a cucumber"),
    ("C07", (5, "Long", 1), "shade", "hollow", "low insert: the cucumber, ominous push"),
    ("C08", (5, "Silent", 1), "home", "quiet", "the cat chewing, unaware, an ear twitches"),
    ("C09", (5, "It", 1), "shade", "hollow", "the cat turns its head and sees it: eyes go wide"),
    ("C10", (6, "I", 1), "home", "quiet", "THE JUMP: straight up, screaming, legs out"),
    ("C11", (6, "I", 2), "home", "quiet", "at the top, by the ceiling: wide eyes"),
    ("C12", (6, "Neither", 1), "home", "quiet", "the fridge, below, 'shocked'"),
    ("C13", (7, "I", 1), "home", "quiet", "the cat drops into the sink"),
    ("C14", (7, "I", 2), "home", "quiet", "the cat in the sink, only its head over the rim: I live here now"),
    ("C15", (8, "From", 1), "shade", "hollow", "over the cat in the sink: the cucumber far below"),
    ("C16", (8, "It", 1), "shade", "hollow", "the cucumber: it didn't move"),
    ("C17", (8, "how", 1), "shade", "hollow", "the cat in the sink, squinting: it's planning something"),
    ("C18", (9, "Mother", 1), "home", "quiet", "Mother filming on her phone"),
    ("C19", (9, "Mother", 2), "home", "quiet", "Mother laughing"),
    ("C20", (9, "Mother", 3), "home", "quiet", "Mother close-up, sly: in on it"),
    ("C21", (10, "Then", 1), "home", "quiet", "the dog walks up and licks the cucumber"),
    ("C22", (11, "He", 1), "home", "quiet", "the cat in the sink, horrified"),
    ("C23", (12, "Then", 1), "home", "quiet", "the dog chomps: half the cucumber gone"),
    ("C24", (13, "He's", 1), "home", "quiet", "the dog chewing, delighted"),
    ("C25", (13, "or", 1), "home", "quiet", "the cat, flat squint: the dumbest"),
    ("C26", (14, "So", 1), "home", "quiet", "the cat climbs out of the sink and drops down"),
    ("C27", (14, "Slowly", 1), "shade", "hollow", "the slow creep across the floor, low"),
    ("C28", (14, "walked", 1), "shade", "hollow", "low behind the half cucumber: the cat approaching"),
    ("C29", (15, "I", 1), "shade", "hollow", "the sniff, close"),
    ("C30", (15, "It", 1), "home", "quiet", "the cat, disgusted: a sad salad"),
    ("C31", (16, "I", 1), "home", "quiet", "the swat: the cucumber rolls away"),
    ("C32", (16, "I", 2), "home", "quiet", "the cat, tail up, triumphant: I won"),
    ("C33", (17, "Mother", 1), "home", "quiet", "Mother laughing: it's just a cucumber, baby"),
    ("C34", (18, "Just", 1), "home", "quiet", "the cat squints at her"),
    ("C35", (18, "That's", 1), "shade", "hollow", "the half cucumber, ominous push: that's what it wants you to think"),
    ("C36", (19, "That", 1), "night", "room_night", "night: Mother asleep in bed"),
    ("C37", (20, "At", 1), "night", "room_night", "3:00: the cat walks in carrying the half cucumber"),
    ("C38", (20, "rolled", 1), "night", "room_night", "Mother rolls over, eyes opening"),
    ("C39", (21, "Long", 1), "night", "room_night", "on the pillow next to her face: the half cucumber"),
    ("C40", (21, "Half", 1), "night", "room_night", "Mother's eyes go wide"),
    ("C41", (22, "She", 1), "night", "room_night", "Mother screams"),
    ("C42", (22, "dog", 1), "night", "room_night", "the dog barking at the door"),
    ("C43", (23, "I've", 1), "night", "room_night", "ENDING: the cat on the floor by the bed, proud, slow push"),
]
ACTIONS = [
    (1, "I", 1, "riser", -10), (2, "beaten", 1, "hit", -8), (3, "bowl", 1, "click", -10), (4, "thing", 1, "hit", -6),
    (6, "jumped", 1, "boing", -4), (7, "landed", 1, "thud", -4), (10, "licked", 1, "squeak", -8), (12, "ate", 1, "pop", -6),
    (14, "climbed", 1, "thud", -10), (15, "sniffed", 1, "swish", -10), (16, "hit", 1, "hit", -6), (16, "rolled", 1, "swish", -8),
    (16, "won", 1, "ding", -8), (17, "cucumber", 1, "sparkle", -10), (20, "pillow", 1, "hit", -8), (22, "screamed", 1, "zap", -6),
    (22, "barked", 1, "boing", -8), (23, "prouder", 1, "ding", -8),
]
ACCENT = {(1, "anything"), (5, "green"), (6, "fridge"), (7, "sink"), (13, "dumbest"), (16, "won"), (17, "cucumber"), (21, "eaten"), (23, "prouder")}

if __name__ == "__main__":
    sys.exit(run("cucumber", SHOTS, ACTIONS, ACCENT, sys.argv[1] if len(sys.argv) > 1 else "vo/cucumber/final/timings.json"))
