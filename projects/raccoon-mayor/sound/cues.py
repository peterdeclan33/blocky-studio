"""Every sound, tied to its shot and word -> plan/cues.json. A soft whoosh on every camera cut, a sound on every action."""
import json, re
s = open("src/coat/words.gen.ts").read()
W = json.loads(re.search(r"WORDS[^=]*= (.*);", s)[1]); G = json.loads(re.search(r"RANGE[^=]*= (.*);", s)[1]); DUR = float(re.search(r"DUR = ([\d.]+)", s)[1])
film = open("src/coat/Film.tsx").read(); film = film[film.index("export const FILM"):film.index("function Shout")]
st = [0.0] + [W[a][1] for a, _ in G[1:]]
w = lambda n, k: W[G[n - 1][0] + k][1]
C = []; v = 0
def add(t, kind, gain, var=None):
    global v; v += 1; C.append({"t": round(max(0, t), 3), "kind": kind, "var": v % 4 if var is None else var, "gain": gain})
for i, b in enumerate(re.split(r"\n  // \d+ ", film)[1:], 1):  # camera cuts
    m = b[b.index("cams: ["):b.index("node:")]
    for j, k in enumerate(re.findall(r"\[(\d+), (?:\{ \.\.\.)?c\(", m)):
        if i == 1 and j == 0: continue
        add(st[i - 1] if j == 0 else w(i, int(k)), "cut", -14 if j == 0 else -18)
A = [ # shot, word (or None = seconds from the shot start), offset, sound, gain
 (1,0,0,"cheer",-12),(1,6,0,"pop",-6),(1,7,0,"chitter",-8),(1,12,.05,"whistle",-7),(2,0,0,"stop",-4),(2,1,0,"hit",-10),
 (3,5,-.55,"swish",-8),(3,5,-.05,"thud",-8),(3,10,0,"creak",-8),(3,12,0,"creak",-6),(3,13,0,"boing",-10),(4,3,-.25,"pop",-6),(4,4,.12,"sneeze",0),(4,4,.2,"splash",-14),(4,7,0,"aww",-14),
 (5,0,.1,"creak",-6),(5,9,0,"whoosh",-8),(5,10,0,"yelp",-7),(5,12,.25,"clang",-5),(6,0,.45,"step",-4),(6,3,0,"tick",-6),(6,3,.12,"clang",-24),
 (7,4,0,"swish",-6),(7,5,0,"ding",-10),(7,10,0,"squeak",-6),(8,1,.1,"splash",-9),(8,4,0,"splash",-7),(8,7,0,"splash",-8),(9,1,0,"horn",-7),(9,4,0,"boing",-8),(9,5,0,"pop",-9),(9,8,0,"squeak",-8),
 (10,1,0,"click",-6),(10,3,0,"click",-6),(10,5,0,"click",-6),(10,8,0,"pop",-10),(11,5,.25,"thud",-4),(11,6,.1,"creak",-14),(12,3,0,"bloop",-10),(12,5,-.1,"chitter",-20),(12,9,0,"flap",-14),
 (13,5,0,"boing",-9),(13,8,0,"swish",-8),(13,10,0,"ding",-10),(14,4,0,"boing",-5),(14,4,.3,"ding",-14),(15,1,0,"cheer",-12),(15,7,0,"aww",-13),(15,11,0,"pop",-3),(15,11,.05,"flap",-4),(15,12,.1,"yelp",-3),
 (16,1,0,"yelp",-8),(16,2,0,"thud",-10),(16,3,0,"thud",-11),(16,4,.2,"thud",-10),(17,1,0,"swish",-10),(17,5,0,"tick",-10),(17,7,.6,"tick",-6),(17,7,.95,"tick",-6),(17,7,.45,"chitter",-14),
 (18,3,0,"swish",-6),(18,4,.1,"whistle",-6),(18,6,.1,"whistle",-10),(19,2,0,"squeak",-10),(19,5,0,"bloop",-7),(19,6,0,"creak",-7),(19,6,.4,"squeak",-7),(19,6,1.35,"riser",-7),(20,0,0,"hit",-3),(20,0,.4,"gasp",-5),(20,0,.95,"chitter",-9),
 (21,0,.2,"clang",-8),(21,0,.5,"yelp",-9),(21,1,.08,"clang",-5),(22,0,.05,"aww",-12),(22,4,0,"giggle",-9),(22,7,0,"crunch",-6),(22,8,0,"ding",-13),(23,3,0,"tick",-8),(23,5,.15,"crunch",-4),(23,6,0,"sparkle",-9),(23,8,0,"crunch",-9),
 (24,1,0,"siren",-5),(24,2,.05,"gasp",-6),(25,0,.5,"thud",3),(25,0,.55,"hit",-6),(25,7,0,"whoosh",-6),(25,11,0,"net",-10),(25,0,1.6,"siren",-14),(26,2,0,"hit",-14),(26,3,0,"creak",-12),(27,3,0,"squeak",-8),
 (27,6,0,"step",-3),(27,6,.18,"step",-4),(27,6,.36,"step",-3),(27,6,.54,"step",-5),(27,6,.72,"step",-4),(27,6,.9,"step",-4),(27,11,0,"gasp",-8),(28,1,0,"flap",-3),(28,1,.25,"flap",-4),(28,3,-.05,"flap",-4),(28,3,.2,"flap",-5),
 (28,4,.32,"thud",-2),(28,4,.4,"yelp",-7),(28,5,.32,"thud",-2),(28,5,.4,"yelp",-7),(28,6,.32,"thud",0),(28,6,.4,"chitter",-7),(29,1,.12,"net",2),(29,2,.25,"creak",-9),(30,1,.0,"step",-3),(30,1,.15,"step",-3),(30,1,.3,"step",-3),(30,1,.45,"step",-3),(30,1,.6,"step",-3),(30,1,.75,"step",-3),(30,1,.9,"step",-3),
 (30,7,0,"flap",-2),(30,8,0,"boing",-4),(30,9,0,"chitter",-7),(30,10,0,"yelp",-9),(30,11,.1,"net",2),(31,2,.2,"splash",-1),(31,5,0,"bloop",-9),(31,7,.05,"net",2),(32,2,0,"flap",-3),(32,3,0,"yelp",-5),(32,4,.3,"flap",-9),
 (33,0,.1,"creak",-12),(33,3,-.05,"pop",0),(33,3,0,"flap",-2),(33,3,.2,"gasp",-8),(33,5,.2,"chitter",-14),(33,11,.2,"chitter",-13),(33,4,0,"sparkle",-14),(34,2,0,"whoosh",-13),(34,6,0,"tick",-4),(34,6,.12,"tick",-4),(34,6,.24,"tick",-5),(34,6,.36,"tick",-4),(34,6,.48,"tick",-5),(34,6,.6,"tick",-4),(34,8,.2,"bloop",-12),(34,12,0,"bloop",-10),(34,14,.1,"ding",-14),
 (35,3,0,"ding",-7),(35,3,.05,"hit",-14),(35,9,.2,"squeak",-11),(35,11,0,"gasp",-13),(35,14,0,"squeak",-11),(35,16,.1,"gasp",-12),(36,4,0,"squeak",-9),(36,7,0,"hit",-12),(36,13,0,"hit",-6),(36,16,0,"wag",-1),(36,18,0,"wag",0),(36,18,.7,"yelp",-14),
 (37,1,.1,"clang",-20),(37,1,.9,"thud",-6),(37,6,0,"step",0),(37,7,.05,"step",0),(37,8,.15,"step",0),(37,10,0,"step",0),(37,11,0,"step",0),(38,3,0,"swish",-6),(38,6,.1,"gasp",-6),(38,8,0,"stop",-10),(38,8,.75,"tick",-5),(38,8,1.15,"tick",-5),
 (39,0,0,"pop",-2),(39,0,.12,"bark",-9),(39,3,.35,"yelp",-14),(40,1,.35,"clang",-12),(40,1,.4,"net",-7),(40,3,0,"flap",-1),(40,3,.02,"pop",-3),(40,8,.35,"yelp",-14),(41,4,0,"swish",-10),(41,5,0,"ding",-8),(41,5,.05,"cheer",-13),(41,6,.1,"bark",-6),(41,7,.2,"bark",-7),(41,9,0,"bark",-6),(41,10,.0,"bark",-7),(41,11,.1,"bark",-6),(41,12,.2,"bark",-7),(41,12,.55,"bark",-6),
 (42,0,.05,"whoosh",-6),(42,1,0,"cheer",-6),(42,4,0,"flap",-6),(43,1,0,"ding",-11),(43,4,0,"chitter",-11),(43,9,0,"cheer",-8),(43,9,.02,"sparkle",-10),(44,3,0,"giggle",-5),(44,5,0,"giggle",-6),(44,8,0,"creak",-13),(44,10,0,"pop",2),(44,10,.05,"zap",-16),(44,10,.55,"tick",-3),(44,10,.75,"tick",-6),(44,10,.88,"tick",-10),
 (45,0,.1,"stop",-14),(45,5,0,"bloop",-9),(45,6,.05,"shh",3),(46,1,0,"creak",-13),(46,3,0,"pop",-4),(46,6,0,"hit",-9),(46,7,0,"swish",-7),(46,10,0,"sparkle",-10),(46,11,.2,"crunch",-8),(47,2,0,"click",-3),(47,3,.05,"click",-3),(47,5,0,"click",-3),(47,6,.1,"pop",-8),(48,4,.1,"bloop",-9),(48,4,.45,"wag",1),(48,4,.75,"squeak",-10)]
for n, k, d, kind, g in A: add(w(n, k) + d, kind, g)
P = {**{i: "suburb" for i in range(1, 49)}, 6: "street_night", 48: "street_night", 12: "room_night", 8: "hallway", 14: "hallway", 31: "hallway", 10: "quiet", 22: "store", 23: "store", 24: "store", 44: "room_night", 45: "room_night", 46: "room_night", 47: "room_night", 35: "quiet", 36: "quiet", 38: "quiet", 39: "quiet"}
beds = [{"t": st[i], "end": st[i + 1] if i < 47 else DUR, "place": P[i + 1]} for i in range(48)]
C.sort(key=lambda c: c["t"]); json.dump({"duration": DUR, "cues": C, "beds": beds}, open("plan/cues.json", "w"))
ts = [c["t"] for c in C]; print(len(C), "sounds, longest gap", round(max(b - a for a, b in zip(ts, ts[1:])), 2), "s")
