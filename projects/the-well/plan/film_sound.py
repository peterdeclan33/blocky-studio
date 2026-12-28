"""Sound cues for 24.3 s - the end, added to the approved first part in plan/film_cues.json. Times are the ones the animation uses."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(HERE, "film_cues.json")
d = json.load(open(F)); END = 150.6; S = 24.3
d["duration"] = END; d["cues"] = [c for c in d["cues"] if c["t"] < S]; d["beds"] = [b for b in d["beds"] if b["t"] < S]
n = {}
def c(t, kind, gain=-8, var=None):
    k = n.get(kind, 0); n[kind] = k + 1; d["cues"].append(dict(t=round(t, 3), kind=kind, var=k % 9 if var is None else var, gain=gain))
def many(a, b, k, kind, gain):
    for i in range(k): c(a + (b - a) * i / max(1, k - 1), kind, gain)
CUT3 = [25.6,27.95,30.42,32.5,35.0,37.3,39.05,40.36,42.12,44.0,45.06,46.62,48.3,50.36,52.2,53.6,54.5,56.46,58.94,60.62,62.32,63.18,66.42,67.8,70.72,73.14]
CUT4 = [74.2,75.28,76.4,77.3,79.0,80.6,83.16,84.78,85.78,88.62,90.7,92.44,94.0,94.78,96.04,97.98,101.58,103.5,104.72,106.16,107.36,109.02,111.34,112.6,115.7,117.6,119.0,121.08,122.82,124.02,125.44,126.88,127.66,130.56,131.74,134.5,137.28,138.98,141.7,144.22,145.88,147.42]
for t in CUT3 + CUT4: c(t, "cut", -12)
def yoink(t, g=-2): c(t - .12, "creak", -10); c(t, "whoosh", g); c(t + .02, "boing", -7); c(t + .04, "zap", -14); c(t + .36, "bloop", -7)
# --- the town
c(24.4,"bloop",-6); c(24.46,"pop",-8); c(24.7,"squeak",-9)
for a, land in ((26.45,27.24),(28.2,28.98),(30.55,31.26)):
    c(a-.55,"riser",-13); c(a,"whoosh",-4); c(a+.02,"bloop",-5); c(land-.2,"swish",-9); c(land,"thud",-3); c(land+.02,"hit",-9)
c(27.2,"bloop",-5); many(27.4,27.85,4,"bloop",-14); c(29.6,"pop",-6); c(29.65,"sparkle",-11); c(31.45,"boing",-9); c(31.75,"sparkle",-10); c(31.8,"ding",-13)
c(33.2,"whoosh",-7); c(33.42,"hit",-2); c(33.43,"thud",-3); c(33.6,"squeak",-12)
for t in (35.05,35.45): c(t,"hit",-7)
c(36.1,"thud",-8); c(36.72,"thud",-7); many(37.8,38.1,3,"pop",-12)
c(39.6,"whoosh",-12); many(39.3,40.25,9,"bloop",-15); c(41.0,"swish",-10); c(41.45,"thud",-9); c(41.5,"squeak",-13)
c(43.17,"hit",-4); c(43.2,"ding",-12); many(42.4,43.0,4,"step",-13); c(44.35,"creak",-9); c(44.5,"swing",-10); c(44.55,"squeak",-12)
c(45.1,"riser",-9); c(45.54,"hit",-3); c(45.55,"creak",-1,2); c(45.6,"bloop",-3); many(45.7,46.4,8,"bloop",-10)
c(46.9,"riser",-10); c(47.0,"bloop",-5); c(47.05,"whoosh",-6); c(47.45,"creak",-7); c(47.5,"ding",-15)
c(48.4,"whoosh",-8); c(48.62,"creak",-8); c(48.95,"sparkle",-9); c(49.4,"boing",-13); c(50.9,"swish",-9); c(51.12,"thud",-4); c(51.14,"squeak",-9); many(51.55,52.1,4,"step",-10)
c(52.32,"swish",-11); c(52.56,"thud",-5); c(52.58,"boing",-11); many(52.78,53.6,12,"tick",-16)
yoink(53.72); c(54.44,"swish",-11); c(54.75,"whoosh",-9); c(55.1,"creak",-8)
for i in range(6): c(55.66+i*.09,"pop",-8,i)
many(55.7,56.4,7,"bloop",-15); yoink(56.58,-1); c(56.62,"bloop",-3)
for i in range(6): c(57.3+i*.09,"pop",-7,i)
for i in range(4): c(57.55+i*.16,"thud",-8)
many(59.0,60.5,10,"step",-6); c(60.68,"squeak",-7); c(60.7,"swish",-10); c(60.97,"whoosh",-11); c(61.36,"sparkle",-7); c(61.38,"boing",-11); yoink(62.42)
for i,t in enumerate((63.75,64.05,64.35,64.6,64.85,65.08)): c(t-.06,"creak",-14); c(t,"whoosh",-6); c(t+.02,"boing",-11)
c(65.5,"swing",-13); c(66.2,"tick",-9); c(66.5,"swing",-9); c(66.92,"ding",-9); c(66.93,"hit",-10); c(67.92,"pop",-7); c(67.95,"whoosh",-13); c(68.55,"hit",-6); c(69.4,"pop",-3); c(69.42,"swish",-9); c(69.95,"sparkle",-13)
c(71.05,"swish",-11); c(72.27,"hit",-5); c(72.0,"riser",-13); many(73.16,73.4,3,"step",-7); c(73.42,"boing",-7); c(73.45,"whoosh",-5); c(74.0,"bloop",-6)
# --- the lake
c(74.22,"whoosh",-7); c(74.7,"hit",-5); c(74.71,"bloop",-1); many(74.85,75.3,4,"bloop",-10); c(75.95,"thud",-9); c(75.96,"squeak",-12); c(76.42,"whoosh",-6); c(76.6,"hit",-2); c(76.62,"creak",-9)
c(77.4,"riser",-13); many(77.5,78.05,8,"tick",-12); c(77.95,"hit",-7); c(78.3,"swish",-10); c(79.5,"whoosh",-10); c(79.55,"ding",-8); c(79.9,"squeak",-13)
c(80.65,"swing",-9); many(81.3,83.0,8,"squeak",-13); many(83.3,84.6,4,"swish",-12); c(83.4,"sparkle",-15); many(84.8,85.2,4,"step",-9); c(85.3,"swish",-9); c(85.56,"thud",-4); c(85.58,"squeak",-9)
c(86.8,"hit",-7); c(86.82,"boing",-10); many(88.7,89.6,5,"squeak",-14); c(90.98,"whoosh",-9); c(91.12,"hit",-3); c(91.13,"thud",-4); c(91.14,"ding",-13); c(91.95,"tick",-11); c(92.2,"tick",-11)
c(92.5,"squeak",-13); c(92.95,"swish",-6); c(93.1,"boing",-14); c(94.02,"whoosh",-10); c(94.1,"thud",-9); c(95.06,"swish",-8); c(95.08,"hit",-6); c(95.62,"bloop",-6)
for t in (96.5,96.72,96.94,97.16): c(t,"swish",-12); c(t+.3,"thud",-2); c(t+.31,"hit",-7)
for i,t in enumerate((98.18,99.24,100.1,100.68)): c(t,"hit",-5+i); c(t+.01,"thud",-5); c(t+.03,"zap",-13)
c(97.98,"riser",-13); c(101.2,"tick",-11); c(101.64,"whoosh",-8); c(101.9,"boing",-13); c(102.7,"swish",-8); c(102.9,"click",-6); c(103.85,"creak",-10); c(103.9,"whoosh",-9)
c(104.72,"swish",-9); c(104.86,"hit",0); c(104.87,"thud",-1); c(105.1,"hit",-7); c(105.32,"hit",-5); c(105.4,"squeak",-13); c(106.25,"creak",-10); c(106.46,"whoosh",-2); c(106.48,"boing",-8)
for t in (107.42,107.92,108.68): c(t,"hit",-1); c(t+.01,"thud",-2); c(t+.22,"whoosh",-9)
for i,t in enumerate((109.1,109.35,109.68,109.95,110.2,110.45)):
    c(t+.05,"whoosh",-11); c(t+.44,"boing" if i==2 else "thud",-4); c(t+.47,"squeak",-13)
c(111.42,"whoosh",-9); c(112.22,"ding",-1,0); c(112.25,"sparkle",-6); c(113.5,"creak",-14); c(113.85,"riser",-6); many(113.9,114.92,20,"tick",-12); c(114.98,"hit",-1); c(114.99,"ding",-4); c(115.02,"sparkle",-4)
for i in range(11): c(115.8+i*.1,"pop",-9,i%9)
c(116.72,"ding",-9); many(115.9,117.5,6,"squeak",-17); c(117.75,"riser",-11); c(118.65,"pop",-8); c(118.7,"tick",-11)
for i in range(11): c(119.45+i*.073,"tick",-8,i%9)
c(120.35,"ding",-13); c(121.1,"thud",-10); c(121.14,"click",-9); c(122.0,"bloop",-11); c(122.95,"riser",-7); c(123.0,"creak",-9); c(123.35,"ding",-15)
c(124.15,"creak",-6); c(124.75,"riser",-7); many(124.8,125.3,4,"creak",-14); c(125.62,"whoosh",-6); c(125.98,"hit",-6); c(126.0,"sparkle",-7); c(126.05,"ding",-10)
c(126.92,"click",0,0); c(126.95,"zap",-12); c(127.0,"sparkle",-10); c(127.68,"swish",-6); c(127.9,"thud",-9); c(129.2,"swish",-9); c(129.36,"hit",-1); c(129.37,"thud",-2); c(129.9,"sparkle",-8)
c(130.4,"creak",-11); c(130.62,"whoosh",-3); c(130.64,"bloop",-4); c(131.0,"boing",-10); c(131.35,"swish",-10)
for t in (131.78,132.02,132.3,133.28,133.9): c(t,"hit",-7); c(t+.01,"pop",-11)
c(132.4,"sparkle",-7)
for i in range(7): c(134.75+i*.12,"pop",-10,i)
many(135.0,137.1,8,"boing",-17); c(137.45,"swish",-11); c(137.72,"thud",-2); c(137.74,"boing",-10); c(138.5,"tick",-12)
c(139.0,"whoosh",-8); many(139.1,139.9,7,"step",-11); c(140.05,"squeak",-6); c(140.35,"whoosh",-8); c(140.85,"whoosh",-10); c(141.3,"ding",-10)
c(142.35,"creak",-10); c(142.8,"swing",-8); c(143.6,"swing",-12); c(144.25,"sparkle",-5); c(144.28,"ding",-9); c(145.0,"sparkle",-10); c(146.03,"tick",-10); c(146.5,"tick",-10); c(147.08,"tick",-12)
many(147.55,148.4,6,"step",-11); c(148.5,"swish",-11); c(148.52,"sparkle",-12); c(149.05,"pop",-9); c(149.2,"tick",-10); c(149.3,"tick",-12)
c(149.5,"creak",-6); c(149.62,"whoosh",0); c(149.63,"boing",-4); c(149.65,"hit",-3); c(150.08,"thud",-8); c(150.2,"thud",-9)
for a,b,p in ((S,39.05,"park"),(39.05,42.12,"hallway"),(42.12,63.18,"park"),(63.18,74.2,"street_night"),(74.2,109.02,"hollow"),(109.02,111.34,"park"),(111.34,115.7,"hollow"),(115.7,117.6,"park"),(117.6,130.56,"hollow"),(130.56,141.7,"park"),(141.7,END,"street_night")): d["beds"].append(dict(t=a,end=b,place=p))
d["cues"].sort(key=lambda x: x["t"]); json.dump(d, open(F, "w"), indent=1); print(len(d["cues"]), "cues", len(d["beds"]), "beds")
