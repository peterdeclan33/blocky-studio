# Sound cues for Tree Town: a cut whoosh on every hard cut + the actions, beds per place. Writes plan/cues.json.
import json, re
src = open('src/plan.gen.ts').read()
SH = json.loads(re.search(r"export const SHOTS = (\[.*?\]);", src, re.S).group(1))
dur = int(re.search(r"export const DURATION = (\d+);", src).group(1)) / 30
T = {s['id']: s['t'] for s in SH}
cues = [{"t": s['t'], "kind": "cut", "var": i, "gain": -11} for i, s in enumerate(SH) if i > 0]
A = [  # (shot, offset s, kind, gain)
 ("S001", 0.05, "sparkle", -14), ("S006", 0.2, "sparkle", -10), ("S006", 0.7, "riser", -14),
 ("S007", 0.3, "creak", -12), ("S008", 0.05, "pop", -6), ("S008", 0.38, "thud", -10), ("S008", 0.45, "boing", -12),
 ("S010", 0.2, "swish", -14), ("S012", 0.1, "boing", -10), ("S013", 0.25, "swish", -8), ("S013", 0.45, "swish", -10),
 ("S014", 0.1, "bloop", -12), ("S016", 0.05, "whoosh", -10), ("S017", 0.1, "sparkle", -10), ("S019", 0.2, "sparkle", -14),
 ("S020", 0.2, "squeak", -12), ("S021", 0.02, "hit", -6), ("S021", 0.1, "zap", -14),
 ("S022", 0.0, "step", -12), ("S022", 0.4, "step", -12), ("S022", 0.8, "step", -12), ("S022", 1.8, "squeak", -10),
 ("S023", 0.3, "tick", -14), ("S024", 0.6, "bloop", -10), ("S027", 0.1, "swing", -12), ("S028", 0.2, "click", -12),
 ("S029", 0.2, "swing", -14), ("S030", 0.1, "thud", -10), ("S030", 0.6, "thud", -10), ("S030", 1.1, "thud", -10),
 ("S031", 0.1, "thud", -9), ("S032", 0.1, "bloop", -10), ("S033", 0.0, "tick", -12), ("S033", 0.5, "tick", -12), ("S033", 1.0, "tick", -12),
 ("S035", 0.45, "bloop", -8), ("S036", 0.3, "ding", -12), ("S037", 0.1, "creak", -10), ("S037", 0.7, "creak", -12),
 ("S038", 0.0, "whoosh", -10), ("S039", 0.1, "swish", -10), ("S041", 0.1, "riser", -10), ("S041", 0.9, "sparkle", -8),
 ("S043", 0.3, "hit", -4), ("S043", 0.3, "zap", -8), ("S043", 0.5, "pop", -10), ("S044", 0.2, "sparkle", -14),
 ("S046", 0.2, "sparkle", -14), ("S047", 0.0, "whoosh", -12), ("S049", 0.15, "boing", -8),
]
cues += [{"t": round(T[s] + o, 3), "kind": k, "var": 100 + i, "gain": g} for i, (s, o, k, g) in enumerate(A)]
cues.sort(key=lambda c: c['t'])
PL = {"street": "suburb", "school": "park"}
def bed(s):
    if s['mood'] in ("night", "storm"): return "street_night"
    if s['mood'] == "memory": return "quiet"
    return "park" if s['place'] == "schoolyard" else "suburb"
beds = [{"t": s['t'], "end": s['end'], "place": bed(s)} for s in SH]
json.dump({"duration": dur, "cues": cues, "beds": beds}, open('plan/cues.json', 'w'), indent=1)
print(len(cues), "cues,", len(beds), "beds,", dur, "s")
