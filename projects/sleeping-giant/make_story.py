"""Writes story.json for 'Don't Wake The Giant'. One line per shot, in order, with the word index it starts on.
usage: python3 projects/sleeping-giant/make_story.py   (run from the studio folder)"""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))["words"]
fr = lambda i: round(W[i]["t"] * 30)
shots = []
S_ = 100  # the Giant's scale

# ---------------------------------------------------------------- the hill (same function as src/engine/sets/giantHill.ts)
def smooth(a, b, x):
    t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def hill(x, z):
    u = -z
    along = smooth(40, 105, u) * (1 - smooth(380, 640, u)); across = 1 - smooth(150, 320, abs(x))
    back = 104 * along * across + 2.5 * math.sin(x * 0.023 + 1.3) * math.sin(u * 0.019) * smooth(105, 185, u) * across
    d = (abs(x) - 125) / 50; sh = 72 * math.exp(-d * d) * smooth(-70, 10, u) * (1 - smooth(60, 160, u))
    return max(0, max(back, sh + back * 0.6))
SQ = (0, -190); SQY = hill(*SQ)          # the town square on the Giant's back
EDGE = (0, -101); EDGEY = hill(*EDGE)    # where the flat top ends above his face
POND = (96, 66)

# ---------------------------------------------------------------- looks and scenes
BLUE_SKY = {"top": "#4f86d8", "horizon": "#b4d2f4", "gradientHeight": 0.5, "haze": "#e2edf9", "hazeHeight": 0.06, "cloudLight": "#ffffff", "cloudDark": "#aebcd8", "cloudCover": 0.36, "cloudScale": 1.3, "cloudSeed": 5}
DAY = {"sky": BLUE_SKY, "fog": {"color": "#cfdcf2", "density": 0.0011},
       "lights": {"hemi": {"sky": "#dfe6ff", "ground": "#9a948c", "intensity": 0.95}, "key": {"color": "#fff0d8", "intensity": 3.0, "from": [0.5, 0.62, 0.62], "shadow": True}},
       "post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.3, "radius": 0.6, "threshold": 0.92}, "grade": {"saturation": 1.05, "contrast": 1, "lift": [0, 0, 0], "gain": [1, 1, 1], "gamma": 1, "vignette": 0}}}
DAY_ST = {**DAY, "fog": {"color": "#cfdcf2", "density": 0.004}}
DAWN = {"sky": {"top": "#6a7cc0", "horizon": "#f6b890", "gradientHeight": 0.5, "haze": "#f8c8a8", "hazeHeight": 0.06, "cloudLight": "#ffd8c0", "cloudDark": "#8a7aa8", "cloudCover": 0.4, "cloudScale": 1.2, "cloudSeed": 4},
        "fog": {"color": "#d8b8b8", "density": 0.0012},
        "lights": {"hemi": {"sky": "#d8c0d0", "ground": "#5a4a48", "intensity": 1.2}, "key": {"color": "#ffd0a8", "intensity": 2.6, "from": [0.6, 0.45, 0.75], "shadow": True}}}
NIGHT_ST = {"fog": {"color": "#26315a", "density": 0.006}}
CELLAR = {"lights": {"hemi": {"sky": "#5a6488", "ground": "#1a1a22", "intensity": 0.9}, "key": {"color": "#ffd8a8", "intensity": 1.9, "from": [0.5, 0.6, 0.7], "shadow": True}},
          "post": {"toneMapping": "none", "exposure": 0.95, "bloom": {"strength": 0.4, "radius": 0.8, "threshold": 0.9}, "ao": {"radius": 1.2, "intensity": 1.2}, "grade": {"saturation": 1.0, "contrast": 1.0, "lift": [0, 0, 0], "gain": [0.98, 1.0, 1.06], "gamma": 1, "vignette": 0}}}
HOME = {"lights": {"hemi": {"sky": "#c8bcd0", "ground": "#5a4a44", "intensity": 1.3}, "key": {"color": "#ffd8a8", "intensity": 2.3, "from": [0.5, 0.6, 0.7], "shadow": True}},
        "post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.35, "radius": 0.7, "threshold": 0.9}, "ao": {"radius": 1.2, "intensity": 1.1}, "grade": {"saturation": 1.02, "contrast": 1.0, "lift": [0, 0, 0], "gain": [1.0, 1.0, 1.04], "gamma": 1, "vignette": 0}}}
EAR_L = {"lights": {"hemi": {"sky": "#7a8cc8", "ground": "#1e2230", "intensity": 1.35}, "key": {"color": "#d6deff", "intensity": 2.5, "from": [0.6, 0.65, 0.75], "shadow": True}}}
TOWN_HOUSES = {"wall": "#d8cfc0", "wallDark": "#a8a090", "roofColor": "#3c5a8a", "roofDark": "#2a4068", "windowLit": "#ffd28a", "trim": "#efe8da"}
STREET_P = lambda lit=0.5: {"bowls": None, "flames": False, "houses": {**TOWN_HOUSES, "lit": lit, "sides": ["left", "right"], "rightX": 19}, "ground": {"stone": "#b8b0a4", "stoneDark": "#8e877c", "gap": "#5a554e"}}
KIT_P = {"chairs": [], "window": {"z": -5.5, "width": 5, "y0": 6.0, "y1": 9.8, "glow": 0.5, "sky": "#2a3868"}}
CELLAR_P = {"chairs": [], "table": None, "wall": "#7a6c62", "wallDark": "#5a4e46", "mortar": "#4a403a", "tile": "#5a5850", "tileDark": "#46443e", "floor": "#6a5c4e", "floorDark": "#4e4236",
            "stone": "#5a5c62", "stoneDark": "#3a3c42", "ceiling": "#4a4240", "window": {"z": -5.5, "width": 3, "y0": 8.0, "y1": 9.8, "glow": 0.6, "sky": "#3a4a8a"}}
COURT_P = {"stone": "#cfc8bc", "stoneDark": "#a39c90", "floor": "#9a948a", "banner": "#3c5a8a", "emblem": "#e8c040", "roof": "#3c5a8a"}
HILLSH = lambda f=(0, 60, -120), e=320: {"focus": list(f), "extent": e}
SCENES = {
    "hillN":   dict(set="giantHill", look="NIGHT_MOON", shadow=HILLSH()),
    "hillD":   dict(set="giantHill", setParams={"houses": {"lit": 0.0}}, look="DAY_SUN", lookOverrides=DAY, shadow=HILLSH()),
    "hillDawn": dict(set="giantHill", setParams={"houses": {"lit": 0.2}, "moon": None}, look="DUSK_MAGENTA", lookOverrides=DAWN, shadow=HILLSH((60, 20, 40), 160)),
    "squareN": dict(set="giantHill", look="NIGHT_MOON", shadow=HILLSH((0, SQY, -190), 60)),
    "streetN": dict(set="fireStreet", setParams=STREET_P(0.6), look="NIGHT_MOON", lookOverrides=NIGHT_ST, shadow={"focus": [0, 0, -8], "extent": 44}),
    "streetD": dict(set="fireStreet", setParams=STREET_P(0.0), look="DAY_SUN", lookOverrides=DAY_ST, shadow={"focus": [0, 0, -8], "extent": 44}),
    "kitchen": dict(set="kitchen", setParams=KIT_P, look="INTERIOR_NEUTRAL", lookOverrides=HOME, shadow={"focus": [-4, 3, -3], "extent": 26}),
    "cellar":  dict(set="kitchen", setParams=CELLAR_P, look="INTERIOR_NEUTRAL", lookOverrides=CELLAR, shadow={"focus": [-2, 3, -4], "extent": 26}),
    "hallN":   dict(set="waterCourtyard", setParams=COURT_P, look="NIGHT_MOON", lookOverrides=NIGHT_ST, shadow={"focus": [0, 0, -8], "extent": 50}),
    "valleyN": dict(set="giantHill", look="NIGHT_MOON", shadow=HILLSH((-300, 0, 150), 50)),
    "earN":    dict(set="giantHill", look="NIGHT_MOON", lookOverrides=EAR_L, shadow=HILLSH((60, 20, 50), 110)),
}

# ---------------------------------------------------------------- props
def props(*items): return {"type": "props", "items": [dict(i) for i in items]}
def DOG(x, z, yaw=0, coat="#b07a4a", socks=("#e84a5a", "#3a8ad8")):
    s, c = math.sin(math.radians(yaw)), math.cos(math.radians(yaw)); R = lambda f, sd: [x + s * f + c * sd, z + c * f - s * sd]
    it = [dict(shape="box", pos=[*R(0, 0)[:1], 1.5, R(0, 0)[1]], size=[1.2, 1.1, 2.4], color=coat, rotY=yaw),
          dict(shape="box", pos=[R(1.5, 0)[0], 2.2, R(1.5, 0)[1]], size=[1.0, 1.0, 1.1], color=coat, rotY=yaw),
          dict(shape="box", pos=[R(2.15, 0)[0], 2.0, R(2.15, 0)[1]], size=[0.5, 0.45, 0.4], color="#d8b890", rotY=yaw),
          dict(shape="box", pos=[R(2.36, 0)[0], 2.15, R(2.36, 0)[1]], size=[0.22, 0.2, 0.1], color="#1a1414", rotY=yaw),
          dict(shape="box", pos=[R(1.5, 0.45)[0], 2.85, R(1.5, 0.45)[1]], size=[0.25, 0.5, 0.35], color="#6a4a2e", rotY=yaw),
          dict(shape="box", pos=[R(1.5, -0.45)[0], 2.85, R(1.5, -0.45)[1]], size=[0.25, 0.5, 0.35], color="#6a4a2e", rotY=yaw),
          dict(shape="box", pos=[R(-1.4, 0)[0], 2.2, R(-1.4, 0)[1]], size=[0.2, 0.9, 0.2], color=coat, rotY=yaw, rotX=-30)]
    for k, (f, sd) in enumerate([(0.9, 0.4), (0.9, -0.4), (-0.9, 0.4), (-0.9, -0.4)]):
        p = R(f, sd); it += [dict(shape="box", pos=[p[0], 0.75, p[1]], size=[0.35, 0.7, 0.35], color=coat, rotY=yaw),
                             dict(shape="box", pos=[p[0], 0.25, p[1]], size=[0.42, 0.5, 0.42], color=socks[k % 2], rotY=yaw)]
    return it
def SHEEP(x, z, y=0, yaw=0, s=1.0):
    r = math.radians(yaw); f = lambda d: [x + math.sin(r) * d * s, z + math.cos(r) * d * s]
    it = [dict(shape="box", pos=[x, y + 1.6 * s, z], size=[1.7 * s, 1.4 * s, 2.4 * s], color="#f2efe6", rotY=yaw),
          dict(shape="box", pos=[x, y + 2.35 * s, z], size=[1.3 * s, 0.5 * s, 1.9 * s], color="#fbf8f0", rotY=yaw),
          dict(shape="box", pos=[f(1.5)[0], y + 2.0 * s, f(1.5)[1]], size=[0.75 * s, 0.8 * s, 0.8 * s], color="#26221e", rotY=yaw)]
    for a, b in ((0.7, 0.5), (0.7, -0.5), (-0.7, 0.5), (-0.7, -0.5)):
        it.append(dict(shape="box", pos=[x + (math.sin(r) * a + math.cos(r) * b) * s, y + 0.5 * s, z + (math.cos(r) * a - math.sin(r) * b) * s], size=[0.3 * s, 1.0 * s, 0.3 * s], color="#26221e"))
    return it
def FLOCK(cx, cz, n, spread=40, seed=1, y=0):
    out = []
    for k in range(n):
        a = (k * 2.399 + seed) % (2 * math.pi); d = spread * math.sqrt((k + 0.5) / n)
        out += SHEEP(cx + math.cos(a) * d, cz + math.sin(a) * d * 0.6, y, (k * 67 + seed * 31) % 360)
    return out
def SKY_SHEEP(cx, cy, cz, n, spread=10, s=1.0, seed=2):
    out = []
    for k in range(n):
        a = (k * 2.399 + seed) % (2 * math.pi); d = spread * math.sqrt((k + 0.5) / max(1, n))
        out += SHEEP(cx + math.cos(a) * d, cz + math.sin(a) * d * 0.3, cy + math.sin(a * 1.7) * d * 0.5 + (k % 3), (k * 47) % 360, s)
    return out
PILLOW = lambda x, z, y=5.12: [dict(shape="box", pos=[x, y + 0.38, z], size=[2.0, 0.8, 1.6], color="#f4f2ec"), dict(shape="box", pos=[x, y + 0.02, z], size=[1.6, 0.14, 1.28], color="#d8b070")]
BELL = lambda x, z: [dict(shape="box", pos=[x - 2.4, 4.5, z], size=[0.4, 9, 0.4], color="#5a4030"), dict(shape="box", pos=[x + 2.4, 4.5, z], size=[0.4, 9, 0.4], color="#5a4030"),
                     dict(shape="box", pos=[x, 9.1, z], size=[5.4, 0.5, 0.6], color="#5a4030"), dict(shape="cyl", pos=[x, 7.4, z], size=[1.5, 2.4, 0.7], color="#d8a838"),
                     dict(shape="cyl", pos=[x, 6.0, z], size=[1.6, 0.3], color="#b8882a"), dict(shape="cyl", pos=[x, 5.7, z], size=[0.25, 0.6], color="#4a3a2a")]
BREAD = lambda x, z: [dict(shape="box", pos=[x, 1.3, z], size=[5, 2.6, 2.2], color="#7a5a3c"), dict(shape="box", pos=[x, 2.75, z], size=[5.2, 0.3, 2.4], color="#c9a878")] + \
                     [dict(shape="cyl", pos=[x - 1.8 + k * 0.9, 3.15, z + (k % 2) * 0.4 - 0.2], size=[0.35, 1.3, 0.3], color="#c88a3a", rotZ=90) for k in range(5)] + \
                     [dict(shape="box", pos=[x - 2.4, 4.5, z - 1], size=[0.25, 6, 0.25], color="#5a4030"), dict(shape="box", pos=[x + 2.4, 4.5, z - 1], size=[0.25, 6, 0.25], color="#5a4030"),
                      dict(shape="box", pos=[x, 7.4, z - 0.2], size=[5.6, 0.3, 3.2], color="#3c5a8a", rotX=12)]
def CUPS(x, z, y=3.1, tilt=0):
    return [dict(shape="cyl", pos=[x + k * 1.3, y + 0.35, z + (k % 2) * 0.5], size=[0.35, 0.7], color=c, rotZ=tilt) for k, c in enumerate(("#f0ece4", "#c8502a", "#4a7a9a", "#e8b83a"))]
BLANKET = lambda x, z, y=0.9, l=5.8: [dict(shape="box", pos=[x, y, z], size=[l, 0.5, 2.6], color="#e8892c"), dict(shape="box", pos=[x, y + 0.27, z], size=[l * 0.9, 0.05, 2.3], color="#9a4a14")]
LANTERN = lambda x, z, y=0: [dict(shape="box", pos=[x, y + 0.6, z], size=[0.9, 1.2, 0.9], color="#ffd28a", glow=1.4), dict(shape="box", pos=[x, y + 1.3, z], size=[1.1, 0.2, 1.1], color="#2a2420")]
SLEEPBAG = lambda x, z, c, yaw=0: [dict(shape="box", pos=[x, 0.5, z], size=[2.2, 1.0, 5.4], color=c, rotY=yaw), dict(shape="box", pos=[x, 1.05, z], size=[1.6, 0.1, 4.6], color="#f2efe6", rotY=yaw)]
FENCE = lambda x0, x1, z: [dict(shape="box", pos=[(x0 + x1) / 2, 1.6, z], size=[abs(x1 - x0), 0.3, 0.3], color="#7a5a3a"), dict(shape="box", pos=[(x0 + x1) / 2, 0.9, z], size=[abs(x1 - x0), 0.3, 0.3], color="#7a5a3a")] + \
                          [dict(shape="box", pos=[x, 1.1, z], size=[0.35, 2.2, 0.35], color="#6a4a30") for x in range(int(min(x0, x1)), int(max(x0, x1)) + 1, 4)]
DOOR = lambda x, z, open_=False: [dict(shape="box", pos=[x, 4, z], size=[4, 8, 0.4], color="#5a3a26", rotY=(70 if open_ else 0)), dict(shape="box", pos=[x + 1.4, 4, z + 0.3], size=[0.4, 0.4, 0.3], color="#d8b03a")]
STREET_DRESS = BREAD(-6.4, -30) + DOG(6, -22, 120) + LANTERN(-7.5, -10) + LANTERN(8, -40) + [dict(shape="cyl", pos=[-8, 0.9, -4], size=[0.75, 1.8, 0.65], color="#6a4a30"), dict(shape="box", pos=[9, 0.8, -12], size=[1.6, 1.6, 1.6], color="#8a6a48", rotY=25)]
KITCHEN_DRESS = [dict(shape="box", pos=[-10.5, 3.2, -10], size=[5, 6.4, 1.4], color="#8a5a3a"), dict(shape="box", pos=[3, 1.6, -9.8], size=[3.4, 3.2, 2], color="#3a3a40"),
                 dict(shape="cyl", pos=[2.4, 3.55, -9.8], size=[0.6, 0.7], color="#b0b4ba"), dict(shape="box", pos=[-2, 0.03, -4], size=[11, 0.06, 7], color="#3c5a8a"),
                 dict(shape="box", pos=[-3, 7.2, -10.8], size=[2.6, 2, 0.15], color="#e8d8a8"), dict(shape="cyl", pos=[8, 0.9, -9.6], size=[0.8, 1.8, 0.7], color="#6a4a30")] + LANTERN(-6.4, -3.2, 3.15) + CUPS(-8, -3.2)
CELLAR_DRESS = [dict(shape="box", pos=[-9, 1.2, -9.5], size=[3, 2.4, 2.4], color="#6a4a30"), dict(shape="box", pos=[-9, 3.2, -9.5], size=[2.2, 1.6, 2], color="#7a5a3a"),
                dict(shape="cyl", pos=[6, 1.0, -9.5], size=[0.9, 2.0, 0.8], color="#5a3a26"), dict(shape="cyl", pos=[8, 1.0, -9.2], size=[0.9, 2.0, 0.8], color="#5a3a26"),
                dict(shape="box", pos=[2, 2.0, -9.6], size=[6, 0.3, 1.4], color="#5a4030"), dict(shape="box", pos=[2, 4.0, -9.6], size=[6, 0.3, 1.4], color="#5a4030")] + \
               SHEEP(1, -9.6, 4.15, 90, 0.35) + LANTERN(2, -9.6, 2.15) + DOOR(10, -6)
HALL_DRESS = BELL(4, -8) + LANTERN(-6, -6) + LANTERN(12, -6)
DRESS = {"streetN": STREET_DRESS, "streetD": STREET_DRESS, "kitchen": KITCHEN_DRESS, "cellar": CELLAR_DRESS, "hallN": HALL_DRESS,
         "valleyN": FLOCK(-300, 150, 40, 46, 3) + FENCE(-345, -255, 115), "earN": LANTERN(84, 78) + LANTERN(110, 54)}

# ---------------------------------------------------------------- actors, giant, cameras, crowds (helpers from the long-story example)
def A(ch, x, z, yaw=0, face="neutralTalk", faces=(), clips=(), y=None, **kw):
    a = {"character": ch, "pos": [x, z], **({} if yaw is None else {"yaw": yaw}), "faces": [{"f": 0, "v": face}] + [{"word": w, "v": v} for w, v in faces]}
    if clips: a["clips"] = [({"clip": c, "word": w} if w >= 0 else {"clip": c, "at": -w - 1000}) for c, w in clips]
    if y is not None: a["lift"] = y
    a.update(kw); return a
def LYING(ch, x, z, yaw=0, face="neutralTalk", **kw):   # on the ground on one side, head toward -X of its facing
    return A(ch, x, z, yaw, face, roll=90, y=1.0, **kw)
def GIANT(face="giantSleep", faces=()): return A("giant", 0, 0, 0, face, faces, scale=S_, headOnly=True, blink=False, y=-3.96 * S_, talk=False)
TALKERS = {"neutralTalk", "bigHappy", "smug", "angryTalk", "dotSmile", "worried", "happyArcs", "angryFrown", "nervous", "laugh", "eyesClosedTalk", "blank"}
PAIR = {"neutralTalk": "eyesClosedTalk", "bigHappy": "laugh", "laugh": "bigHappy", "worried": "nervous", "nervous": "worried", "blank": "worried", "deadpan": "snore", "snore": "deadpan", "smug": "happyArcs",
        "dotSmile": "happyArcs", "happyArcs": "dotSmile", "angryFrown": "angryTalk", "angryTalk": "angryFrown", "hollowShock": "blank", "scream": "hollowShock",
        "giantSleep": "giantSleepTalk", "giantGlare": "giantRoar", "giantSad": "giantSadTalk", "giantSmile": "giantSleep"}
HELD = lambda clip: (clip, -990)

def cam(target, frm, push=0.2, whip=None, out=None, shake=None, fov=47, rise=0, to=None, roll=None):
    t = list(target); p0 = list(frm)
    near = math.dist(p0, t) < 9.5
    p1 = list(to) if to else [p0[i] + (t[i] - p0[i]) * (min(push, 0.06) if near else push * 1.2) for i in range(3)]; p1[1] += rise
    keys = []
    if whip: keys += [{"f": -1, "pos": p0, "target": [t[0] + whip, t[1], t[2]]}, {"f": 4, "pos": p0, "target": t, "ease": "easeOutCubic"}]
    else: keys += [{"u": 0, "pos": p0, "target": t}]
    if out: keys += [{"u": 0.9, "pos": p1, "target": t, "ease": "linear"}, {"u": 1.07, "pos": p1, "target": [t[0] + out, t[1], t[2]], "ease": "easeInQuart"}]
    else: keys += [{"u": 1, "pos": p1, "target": t, "ease": "linear"}]
    c = {"fov": fov, "keys": keys}
    if shake: c["shake"] = shake
    if roll: c["roll"] = roll
    return c
def med(x, z, y=0, side=3.0, dist=12, h=4.4, ty=4.0, **kw): return cam([x, y + ty, z], [x + side, y + h, z + dist], **kw)
def close(x, z, y=0, side=1.6, dist=8.0, h=4.8, ty=4.7, **kw): return cam([x, y + ty, z], [x + side, y + h, z + dist], **kw)
def wide(x, z, y=0, side=7, dist=30, h=8, ty=5, **kw): return cam([x, y + ty, z], [x + side, y + h, z + dist], **kw)
def track(target, frm, delta, shake=None):
    t1 = [target[i] + delta[i] for i in range(3)]; p1 = [frm[i] + delta[i] for i in range(3)]
    c = {"fov": 47, "keys": [{"u": 0, "pos": list(frm), "target": list(target)}, {"u": 1, "pos": p1, "target": t1, "ease": "linear"}]}
    if shake: c["shake"] = shake
    return c
# the Giant's face: eyes at y 67, mouth at y 18, front of the head at z 60
GFACE = lambda dist=230, side=-30, ty=58, h=62, **kw: cam([0, ty, 30], [side, h, 30 + dist], **kw)
GEYES = lambda **kw: cam([0, 66, 40], [-12, 70, 170], **kw)
IMPACT = lambda f=0, a=0.6: [{"f0": f, "f1": f + 10, "ampDeg": [a, a], "mode": "alt", "decay": 0.75}]
RUMBLE = lambda f=0, n=50, a=0.5: [{"f0": f, "f1": f + n, "ampDeg": [a * 0.2, a], "mode": "alt", "bursts": 2}]
TREMBLE = lambda f=0, n=40, a=0.3: [{"f0": f, "f1": f + n, "ampDeg": [a, a], "mode": "random"}]
def crowd(area, n, facing=0, seed=1, pal="fire", **kw): return {"palette": pal, "count": n, "area": list(area), "facing": facing, "seed": seed, **kw}
def SQUARE_CROWD(mood="calm", seed=1, walk=0.0, run=False, n=40):
    x, z = SQ; w = dict(mood=mood, walk=walk, walkDir=0, bothWays=True, run=run) if walk else dict(mood=mood)
    return [crowd([x - 28, z - 30, x + 28, z - 8], n, 0, seed, **w), crowd([x - 30, z - 60, x + 30, z - 32], n // 2, 0, seed + 3, **w)]
def STREET_CROWD(mood="calm", seed=1, walk=0.4):
    w = dict(mood=mood, walk=walk, walkDir=0, bothWays=True)
    return [crowd([-8, -70, 12, -16], 30, 0, seed, **w), crowd([-8, -140, 14, -74], 24, 0, seed + 3, **w)]
def EMBERS(c, n=200, size=0.2): return {"type": "embers", "count": n, "box": [60, 30, 60], "centre": list(c), "size": size, "gain": 1.2}
DUST = lambda c, n=260: {"type": "embers", "count": n, "box": [50, 20, 50], "centre": list(c), "size": 0.22, "gain": 0.5, "rise": 2}
def MOTES(c): return {"type": "steam", "pos": list(c), "count": 10, "spread": 20, "rise": 6, "size": 10, "color": "#9aa8d0", "opacity": 0.18}

# ---------------------------------------------------------------- the shot writer
MANUAL = {}
def S(id, cue, scene, actors, camera, vfx=(), crowds=(), sound=None, sfx=(), **over):
    dress = over.pop("dress", True)
    vfx = list(vfx) + ([props(*DRESS[scene])] if scene in DRESS and dress else [])
    for i, a in enumerate(actors):
        if a.get("talk") is False: del a["talk"]
        elif "talk" not in a and i == 0 and a["character"] == "owl" and a["faces"][0]["v"] in TALKERS: a["talk"] = True   # Owl mouths the narration
    s = {"id": f"{len(shots) + 1:02d}_{id}", "cue": cue, **json.loads(json.dumps(SCENES[scene])), "actors": actors, "camera": camera}
    if vfx: s["vfx"] = vfx
    if crowds: s["crowds"] = list(crowds)
    if sound: s["sound"] = sound
    if sfx: s["sfx"] = [dict(x) for x in sfx]
    for k, v in over.items():
        if k == "setParams": s["setParams"] = {**s.get("setParams", {}), **v}
        elif isinstance(v, dict) and isinstance(s.get(k), dict): s[k] = {**s[k], **v}
        else: s[k] = v
    shots.append(s)
SX = lambda t, w=None, at=None, **kw: {"type": t, **({"word": w} if w is not None else {}), **({"at": at} if at is not None else {}), **kw}
L = lambda w: fr(w)  # absolute frame of a word (for local-frame shakes: L(w) - L(cue))

OWLP = (76, 72); OWLYAW = 17
def ear_med(push=0.15, **kw): return cam([OWLP[0], 4.0, OWLP[1]], [OWLP[0] + 3.6, 5.0, OWLP[1] + 11.5], push=push, **kw)
def ear_close(push=0.05, **kw): return cam([OWLP[0], 4.7, OWLP[1]], [OWLP[0] + 2.4, 4.9, OWLP[1] + 7.8], push=push, **kw)
def ear_two(push=0.12, **kw): return cam([OWLP[0] - 14, 22, OWLP[1] - 30], [OWLP[0] + 14, 7, OWLP[1] + 34], push=push, **kw)
LYP = (74, 72); LYFACE = (LYP[0] - 4.56, 1.0, LYP[1] + 0.6)
def lie_close(push=0.05, **kw): return cam([LYFACE[0], 1.1, LYFACE[2]], [LYFACE[0] + 1.2, 1.9, LYFACE[2] + 6.2], push=push, **kw)
def lie_two(push=0.12, **kw): return cam([LYP[0] - 3, 2.2, LYP[1] - 2], [LYP[0] + 5, 7.5, LYP[1] + 13], push=push, **kw)

# ================================================================ A. hook (0-25)
S("intown", 0, "hillN", [GIANT()], cam([0, 80, -110], [-80, 210, 360], push=0.22), sfx=[SX("whoosh_air", at=0)])
S("onceayear", 3, "hillN", [GIANT("giantSleep", [(7, "giantSleepTalk"), (9, "giantSleep")])], GFACE(260, push=0.2), sfx=[SX("pop_soft", 7)])
S("rollsover", 8, "squareN", [A("baker", SQ[0] - 4, SQ[1] - 6, 15, "worried", y=SQY), A("moma", SQ[0] + 4, SQ[1] - 7, -20, "hollowShock", y=SQY)],
  wide(SQ[0], SQ[1] - 8, SQY, side=4, dist=26, h=6, push=0.22, shake=RUMBLE(L(10) - L(8), 40, 0.6), roll=3), crowds=SQUARE_CROWD("worried", 2), setParams={"tilt": 4}, sound="hit")
S("better", 12, "hallN", [A("mayor", 0, -2, 8, "angryTalk", clips=[("pointUp", 13)])], med(0, -2, push=0.22, whip=-8), crowds=[crowd([-16, -20, 16, -8], 30, 0, 4, mood="worried")], sfx=[SX("whoosh_short", at=0), SX("click", 13)])
S("orelse", 16, "hillN", [GIANT("giantGlare")], GEYES(push=0.25, shake=IMPACT(0, 0.8)), sound="hit", sfx=[SX("riser", at=0, lead=1.84)], lookOverrides={"post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.7, "radius": 0.85, "threshold": 0.85}, "grade": {"saturation": 1.05, "contrast": 1.05, "lift": [0, 0, 0], "gain": [0.96, 1.0, 1.06], "gamma": 1, "vignette": 0}}})
S("falloff", 21, "squareN", [A("baker", SQ[0] - 3, SQ[1] - 5, 10, "scream", clips=[HELD("armsUp")], y=SQY), A("momb", SQ[0] + 4, SQ[1] - 6, -15, "scream", clips=[HELD("armsUp")], y=SQY)],
  wide(SQ[0], SQ[1] - 10, SQY, side=-6, dist=30, h=9, push=0.25, shake=RUMBLE(0, 40, 0.9), roll=-14), crowds=SQUARE_CROWD("panic", 5, 0.8, True), setParams={"tilt": 18}, sfx=[SX("whoosh_air", 24)])

# ================================================================ B. how it works (26-65)
S("builtback", 26, "hillD", [GIANT()], cam([0, 80, -150], [-120, 200, 330], push=0.2), sfx=[SX("transition", at=0)])
S("shoulder", 33, "hillD", [GIANT()], cam([125, 60, -10], [-60, 70, 260], push=0.2, whip=-30), sfx=[SX("whoosh_quick", at=0)])
S("ear", 38, "hillD", [GIANT()], cam([POND[0] - 10, 4, POND[1] - 6], [POND[0] + 30, 26, POND[1] + 52], push=0.25), vfx=[props(*LANTERN(84, 78), *LANTERN(110, 54))], sfx=[SX("pop_soft_in", 39)])
S("rollingnight", 43, "hillN", [GIANT()], cam([0, 90, -160], [140, 190, 320], push=0.2), setParams={"houses": {"lit": 0.7}}, sfx=[SX("transition", at=0)])
S("bakers", 46, "streetN", [A("baker", -3.2, -6, 35, "mouthSmall", faces=[(47, "smug")], clips=[("handUpQuick", 47)]), A("baker", 1.2, -6.4, -40, "happyArcs")], med(-1, -6, push=0.22), vfx=[props(*BREAD(-6, -12))], crowds=STREET_CROWD(seed=3, walk=0.2))
S("dogs", 49, "streetN", [], cam([2, 1.4, -6], [5, 2.2, 3], push=0.2), vfx=[props(*DOG(1, -6, 70), *DOG(5, -9, 200, "#e8e0d0", ("#3a8ad8", "#e8b83a")))], crowds=STREET_CROWD(seed=4, walk=0.2), sfx=[SX("pop_b", 52)])
S("moms", 53, "streetN", [A("moma", 2, -22, None, "dotSmile", clips=[("walk", -1000)], to=[2, -9], talk=True), A("momb", 6, -24, None, "happyArcs", clips=[("walk", -1000)], to=[6, -11], talk=True)],
  track([4, 4.4, -20], [8, 5, -6], [0, 0, 11]), crowds=[crowd([-8, -80, -1, -6], 20, 60, 6, mood="calm"), crowd([10, -80, 14, -6], 14, -60, 7, mood="calm")], sfx=[SX("pop_soft", 54)])
S("onerule", 59, "hallN", [A("mayor", 0, -2, 8, "angryTalk", clips=[("handUpQuick", 61)])], med(0, -2, side=-3, push=0.25), crowds=[crowd([-16, -20, 16, -8], 30, 0, 8, mood="calm")], sfx=[SX("click", 62)])
S("sleeps", 64, "hillN", [GIANT()], cam([0, 104, -230], [-40, 170, -60], push=0.2), setParams={"houses": {"lit": 0.03}}, sfx=[SX("click", 65)])

# ================================================================ C. the odd detail (66-83)
S("weird", 66, "streetN", [A("owl", 0, -6, 12, "smug")], close(0, -6, push=0.25, whip=8), crowds=STREET_CROWD(seed=9, walk=0.0), sfx=[SX("whoosh_short", at=0)])
S("mumbles", 71, "hillN", [GIANT("giantSleep", [(76, "giantSleepTalk"), (77, "giantSleep"), (78, "giantSleepTalk")])], GFACE(200, side=20, ty=40, h=40, push=0.25), sfx=[SX("riser", 76, lead=0.6, gain=-4)])
S("nobodyknows", 78, "hallN", [A("mayor", 0, -2, 8, "worried", clips=[("shrugOut", 79)])], med(0, -2, push=0.22), crowds=[crowd([-16, -20, 16, -8], 30, 0, 11, mood="worried")])
S("everybodyasleep", 82, "kitchen", [A("grandma", -3, -1, 30, "deadpan", faces=[(83, "snore")])], cam([-3, 4.2, -1], [4, 4.6, 7], push=0.2), sfx=[SX("pop_soft_in", 83)])

# ================================================================ D. the narrator (84-116)
S("almost", 84, "kitchen", [A("owl", 4, -6, -20, "blank", look=[-0.03, 0])], close(4, -6, side=-1.5, push=0.25, whip=-6), sound="whoosh", sfx=[SX("pop_c", 85)])
S("neverslept", 87, "kitchen", [A("owl", 2, -5, -10, "neutralTalk")], med(2, -5, side=-3, push=0.22))
S("onesingle", 91, "kitchen", [A("owl", 2, -5, -10, "deadpan", faces=[(93, "blank")])], close(2, -5, push=0.25))
S("counted", 95, "valleyN", [A("owl", -300, 112, 190, "neutralTalk", clips=[("pointUp", 97)])], cam([-300, 4.6, 118], [-297, 6.5, 97], push=0.2), sfx=[SX("pop_soft", 98)])
S("all412", 102, "valleyN", [A("owl", -300, 112, 190, "smug")], cam([-300, 4.7, 112], [-301.6, 4.8, 104], push=0.2), sfx=[SX("click", 103)])
S("floorboards", 106, "kitchen", [A("owl", 0, -4, 0, "worried", clips=[("walk", 107)], look=[0, 0.04])], cam([0, 3.6, -4], [2.4, 1.3, 4.5], push=0.2), sfx=[SX("pop_soft", 110)])
S("darkmakes", 111, "streetN", [A("owl", 0, -6, 12, "worried", faces=[(115, "smug")], look=[0.03, -0.03])], med(0, -6, side=-3, push=0.25), crowds=STREET_CROWD(seed=12, walk=0.0), setParams={"houses": {**TOWN_HOUSES, "lit": 0.05, "sides": ["left", "right"], "rightX": 19}})

# ================================================================ E. Bo, the nickname, the cellar, Grandma (117-171)
S("bo", 117, "streetD", [A("bo", 0, -6, 10, "deadpan", faces=[(121, "snore")])], med(0, -6, push=0.22, whip=8), crowds=STREET_CROWD(seed=13, walk=0.5), sfx=[SX("transition", at=0)])
S("standingup", 124, "streetD", [A("bo", 0, -6, 10, "snore", faces=[(127, "deadpan")])], close(0, -6, push=0.25), crowds=STREET_CROWD(seed=13, walk=0.5))
S("callsme", 129, "streetD", [A("bo", -3, -5, 40, "smug", clips=[("pointUp", 130)], talk=[129, 132]), A("owl", 3, -5.5, -35, "deadpan")], med(0, -5, side=0.5, push=0.22), crowds=STREET_CROWD(seed=14, walk=0.3), sfx=[SX("pop_b", 132)])
S("everyone", 133, "streetD", [A("owl", 0, -4, 5, "deadpan", faces=[(137, "nervous")])], med(0, -4, side=-2, dist=13, push=0.25),
  crowds=[crowd([-12, -16, -3, -6], 10, 50, 15, mood="cheer", cheer=0.6), crowd([3, -16, 12, -6], 10, -50, 16, mood="cheer", cheer=0.6)] + STREET_CROWD(seed=17, walk=0.2), sfx=[SX("pop_c", 137)])
S("cellar", 138, "cellar", [A("owl", -2, -4, 10, "deadpan")], cam([-2, 4.1, -4], [2.5, 5.2, 6.5], push=0.22), sfx=[SX("transition", at=0), SX("click", 142)])
S("pillow", 147, "cellar", [A("owl", -2, -4, 10, "deadpan", faces=[(152, "nervous")])], close(-2, -4, ty=5.0, h=5.2, dist=8.5, push=0.2), vfx=[props(*PILLOW(-2, -4))], sfx=[SX("pop_soft_in", 149)])
S("grandma", 154, "kitchen", [A("grandma", -3, -2, 30, "dotSmile")], med(-3, -2, push=0.22), sfx=[SX("bell_pop", 157)])
S("ifyoucant", 159, "kitchen", [A("grandma", -3, -2, 25, "neutralTalk", clips=[("pointUp", 160)], talk=[159, 167])], close(-3, -2, push=0.25))
S("neverfound", 168, "cellar", [A("owl", -2, -4, 10, "worried", faces=[(170, "nervous")]) ], cam([-2, 4.6, -4], [1.5, 5.4, 5], push=0.2), vfx=[props(*PILLOW(-2, -4))])

# ================================================================ F. the turn and the disaster (172-252)
S("camenight", 172, "hillN", [GIANT()], cam([0, 70, -60], [-160, 40, 300], push=0.22), setParams={"houses": {"lit": 0.05}}, sfx=[SX("riser_fear", 180, lead=7.15, gain=-3), SX("transition", at=0)])
S("groundshook", 176, "squareN", [A("bo", SQ[0], SQ[1] - 4, 10, "snore", y=SQY)], med(SQ[0], SQ[1] - 4, SQY, push=0.2, shake=TREMBLE(L(178) - L(176), 40, 0.25)), setParams={"houses": {"lit": 0.0}}, crowds=SQUARE_CROWD("calm", 18))
S("boom1", 180, "hillN", [GIANT("giantSleep")], GFACE(240, side=40, push=0.1, shake=IMPACT(0, 1.0)), sound="hit")
S("boom2", 181, "squareN", [], wide(SQ[0], SQ[1] - 20, SQY, side=8, dist=40, h=14, push=0.1, shake=IMPACT(0, 1.0)), setParams={"tilt": 5, "houses": {"lit": 0.0}}, vfx=[DUST((0, SQY + 4, SQ[1] - 20))], sound="hit")
S("boom3", 182, "cellar", [A("owl", -2, -4, 10, "hollowShock")], close(-2, -4, push=0.1, shake=IMPACT(0, 1.0)), vfx=[props(*PILLOW(-2, -4)), DUST((-2, 6, -6), 180)], sound="hit")
S("wakingup", 183, "hillN", [GIANT("giantSleep", [(186, "giantSleepTalk")])], GFACE(170, side=-10, ty=50, h=55, push=0.3, shake=RUMBLE(0, 50, 0.4)), sfx=[SX("riser_burst", 188, lead=2.31, gain=-3)])
S("houses", 188, "squareN", [], wide(SQ[0], SQ[1] - 30, SQY, side=-10, dist=50, h=16, push=0.15, shake=RUMBLE(0, 30, 0.7), roll=8), setParams={"tilt": 14, "houses": {"lit": 0.0}}, crowds=SQUARE_CROWD("panic", 19), sound="hit")
S("cups", 190, "kitchen", [], cam([-7, 3.4, -3.2], [-3.5, 4.6, 1.5], push=0.1, shake=RUMBLE(0, 30, 0.8), roll=-10), vfx=[props(*CUPS(-8.5, -3.6, 3.1, 25))], dress=False, sfx=[SX("pop_soft", 191)])
S("boharder", 192, "squareN", [A("bo", SQ[0], SQ[1] - 4, 10, "deadpan", faces=[(194, "snore")], y=SQY)], med(SQ[0], SQ[1] - 4, SQY, push=0.22, shake=RUMBLE(0, 40, 0.4)), setParams={"tilt": 10, "houses": {"lit": 0.0}}, crowds=SQUARE_CROWD("panic", 20))
S("snored", 197, "squareN", [A("bo", SQ[0], SQ[1] - 4, 10, "snore", y=SQY)], close(SQ[0], SQ[1] - 4, SQY, push=0.25, shake=RUMBLE(L(201) - L(197), 30, 0.5)), setParams={"tilt": 10}, crowds=SQUARE_CROWD("panic", 20), sfx=[SX("whoosh_quick", 201)])
S("shookmore", 202, "hillN", [GIANT("giantSleepTalk")], cam([0, 80, -110], [-200, 120, 300], push=0.15, shake=RUMBLE(0, 40, 1.0), roll=5), setParams={"tilt": 14, "houses": {"lit": 0.0}}, sound="hit")
S("bell", 206, "hallN", [A("mayor", 0.5, -6, 10, "worried", clips=[("wave", 208)])], cam([2.2, 5.2, -7], [-1.5, 5.6, 8], push=0.2), sfx=[SX("bell_pop", 208), SX("bell_pop", 211)])
S("groaned", 212, "hillN", [GIANT("giantSleep", [(214, "giantSleepTalk")])], GFACE(150, side=10, ty=40, h=30, push=0.3, shake=RUMBLE(L(214) - L(212), 40, 0.8)), sound="hit")
S("momssang", 215, "streetN", [A("moma", -2.5, -6, 25, "bigHappy", talk=True), A("momb", 2.5, -6.5, -25, "laugh", talk=True)], med(0, -6, side=0.5, push=0.22, shake=TREMBLE(0, 40, 0.2)),
  crowds=[crowd([-10, -16, 10, -9], 18, 0, 21, mood="cheer", cheer=0.4)], setParams={"houses": {**TOWN_HOUSES, "lit": 0.0, "sides": ["left", "right"], "rightX": 19}}, sfx=[SX("pop_c", 218)])
S("offkey", 221, "streetN", [A("moma", 0, -6, 10, "scream")], close(0, -6, push=0.25, shake=TREMBLE(0, 20, 0.3)), sfx=[SX("pop_b", 222)])
S("eyeopened", 223, "hillN", [GIANT("giantSleep", [(226, "giantGlare")])], GEYES(push=0.3, shake=IMPACT(L(226) - L(223), 1.0)), sfx=[SX("riser", 226, lead=1.84), SX("hit", 226)])
TH = (-92, 30); THY = hill(*TH)   # the town hall, standing on his left shoulder beside his eye
S("townhall", 230, "hillN", [GIANT("giantGlare")], cam([-50, 70, 30], [-20, 74, 210], push=0.15), vfx=[props(dict(shape="box", pos=[TH[0], THY + 9, TH[1]], size=[26, 22, 18], color="#d8cfc0"),
  dict(shape="box", pos=[TH[0], THY + 23, TH[1]], size=[28, 6, 20], color="#3c5a8a"), dict(shape="box", pos=[TH[0], THY + 30, TH[1]], size=[4, 9, 4], color="#efe8da"),
  dict(shape="box", pos=[TH[0], THY + 6, TH[1] + 9.1], size=[5, 10, 0.3], color="#5a3a26"), dict(shape="box", pos=[TH[0] - 8, THY + 13, TH[1] + 9.1], size=[3, 4, 0.2], color="#ffd28a", glow=1.2), dict(shape="box", pos=[TH[0] + 8, THY + 13, TH[1] + 9.1], size=[3, 4, 0.2], color="#ffd28a", glow=1.2))])
S("slide", 236, "squareN", [A("baker", SQ[0] - 6, SQ[1] - 4, None, "scream", clips=[("runLeaning", -1000)], to=[SQ[0] + 8, SQ[1] - 4], y=SQY), A("moma", SQ[0] - 2, SQ[1] - 8, None, "scream", clips=[("runLeaning", -1000)], to=[SQ[0] + 12, SQ[1] - 8], y=SQY)],
  wide(SQ[0], SQ[1] - 8, SQY, side=-4, dist=28, h=7, push=0.2, shake=RUMBLE(0, 50, 0.7), roll=-12), setParams={"tilt": 20}, crowds=SQUARE_CROWD("panic", 22, 0.9, True), sfx=[SX("whoosh_air", at=0)])
S("boslid", 242, "squareN", [A("bo", SQ[0] - 8, SQ[1] + 10, 0, "snore", path=[{"u": 0, "pos": [SQ[0] - 8, SQ[1] + 10]}, {"u": 1, "pos": [SQ[0] - 8, SQ[1] + 22]}], y=SQY)],
  track([SQ[0] - 8, SQY + 4, SQ[1] + 10], [SQ[0] - 1, SQY + 5, SQ[1] + 20], [0, 0, 12], shake=RUMBLE(0, 40, 0.4)), setParams={"tilt": 20}, crowds=SQUARE_CROWD("panic", 23), sfx=[SX("whoosh_quick", 244)])
S("stillasleep", 247, "squareN", [A("bo", 0, -120, 0, "deadpan", faces=[(248, "snore")], y=hill(0, -120))], close(0, -120, hill(0, -120), push=0.15, shake=TREMBLE(0, 30, 0.3)), setParams={"tilt": 20})
S("edge", 249, "hillN", [A("bo", EDGE[0], EDGE[1] - 4, 0, "snore", path=[{"u": 0, "pos": [EDGE[0], EDGE[1] - 9]}, {"u": 1, "pos": [EDGE[0], EDGE[1] - 3]}], y=EDGEY), GIANT("giantGlare")],
  cam([EDGE[0], EDGEY + 4.2, EDGE[1] - 6], [EDGE[0] + 5, EDGEY + 5.5, EDGE[1] + 7], push=0.12, shake=RUMBLE(0, 30, 0.3)), setParams={"tilt": 20}, sfx=[SX("riser", 253, lead=1.84, gain=-3)])

# ================================================================ G. the act (253-378)
S("brokeout", 253, "cellar", [A("owl", -2, -4, None, "angryTalk", clips=[("runLeaning", -1000)], to=[9, -2])], cam([2, 4.2, -3], [-3, 4.8, 9], push=0.1), vfx=[props(*DOOR(10, -6, True))], dress=False, sound="whoosh", sfx=[SX("pop_c", 254)])
S("ranup", 259, "earN", [A("owl", 150, 140, None, "angryTalk", clips=[("runLeaning", -1000)], to=[112, 96]), GIANT("giantGlare")],
  track([150, 5, 140], [157, 7, 151], [-38, 0, -44], shake=TREMBLE(0, 40, 0.2)), sfx=[SX("whoosh_air", at=0)])
S("heard", 267, "earN", [A("owl", *OWLP, OWLYAW, "worried", faces=[(270, "blank")], look=[-0.03, -0.02]), GIANT("giantGlare")], ear_med(), sfx=[SX("pop_soft", 270)])
S("cantsleep", 275, "earN", [GIANT("giantSad", [(275, "giantSadTalk"), (276, "giantSad"), (276, "giantSadTalk")])], GFACE(180, side=60, ty=45, h=50, push=0.15), sfx=[SX("riser", 275, lead=1.0, gain=-6)])
S("understood", 277, "earN", [A("owl", *OWLP, OWLYAW, "hollowShock", faces=[(280, "blank")]), GIANT("giantSad")], ear_close(), sound="hit")
S("becauseofus", 281, "earN", [GIANT("giantSad")], GFACE(210, side=-40, ty=55, h=55, push=0.22))
S("awake", 288, "earN", [A("owl", *OWLP, OWLYAW, "worried"), GIANT("giantSad")], GFACE(150, side=70, ty=60, h=58, push=0.15))
S("alone", 295, "earN", [GIANT("giantSad")], cam([0, 60, -40], [-120, 30, 200], to=[-300, 160, 560]), setParams={"tilt": 20})
S("echo", 299, "kitchen", [A("grandma", -3, -2, 25, "dotSmile", clips=[HELD("pointUp")], talk=[299, 303])], close(-3, -2, push=0.25), sfx=[SX("transition", at=0)])
S("someone", 303, "earN", [A("owl", *OWLP, OWLYAW, "dotSmile"), GIANT("giantSad")], ear_med(push=0.2), sfx=[SX("transition", at=0)])
S("laydown", 308, "earN", [LYING("owl", *LYP, 0, "neutralTalk"), GIANT("giantSad")], cam([LYP[0] - 3, 2, LYP[1]], [LYP[0] + 6, 9, LYP[1] + 16], push=0.2))
S("countout", 315, "earN", [LYING("owl", *LYP, 0, "neutralTalk", talk=True), GIANT("giantSad")], lie_close())
for k, (cue, n) in enumerate(((320, 1), (321, 2), (322, 3))):
    S(f"count{n}", cue, "earN", [LYING("owl", *LYP, 0, ["bigHappy", "dotSmile", "happyArcs"][k], talk=True), GIANT("giantSad")], cam([LYP[0] - 2.6, 2.0, LYP[1]], [LYP[0] + 4, 7.5, LYP[1] + 12.5], push=0.15),
      vfx=[props(*SKY_SHEEP(LYP[0] - 3, 4.6, LYP[1] - 0.5, n, 3.5, 0.8, k))], sfx=[SX(["pop_soft_in", "pop_c", "pop_b"][k], at=0)])
S("countedwith", 323, "earN", [GIANT("giantSadTalk", [(324, "giantSad"), (325, "giantSadTalk"), (326, "giantSad")])], GFACE(170, side=50, ty=45, h=50, push=0.2), vfx=[props(*SKY_SHEEP(40, 135, 40, 6, 40, 3.0, 7))])
S("by400", 327, "earN", [GIANT("giantGlare")], cam([0, 120, 20], [-40, 50, 300], push=0.15), vfx=[props(*SKY_SHEEP(0, 170, 0, 70, 140, 4.0, 9))], sfx=[SX("clock_tick", at=0, gain=-4)])
S("justtalked", 333, "earN", [LYING("owl", *LYP, 0, "neutralTalk", talk=True), GIANT("giantDrowsy")], lie_close())
S("floorcall", 337, "kitchen", [A("owl", 0, -4, 0, "dotSmile", look=[0, 0.04])], cam([0, 4.6, -4], [-1.6, 4.0, 4.2], push=0.06), sfx=[SX("pop_soft", 339)])
S("darkcall", 340, "streetN", [A("owl", 0, -6, 12, "happyArcs", look=[0.03, -0.03])], med(0, -6, side=3, push=0.25), setParams={"houses": {**TOWN_HOUSES, "lit": 0.05, "sides": ["left", "right"], "rightX": 19}}, crowds=STREET_CROWD(seed=31, walk=0.0))
S("sheepcall", 346, "valleyN", [A("owl", -300, 112, 190, "bigHappy")], cam([-300, 6, 130], [-286, 10, 92], push=0.22), sfx=[SX("pop_c", 348)])
S("heavy", 350, "earN", [GIANT("giantSad", [(352, "giantDrowsy")])], GEYES(push=0.25), sfx=[SX("loading_soft", 352, gain=-4)])
S("still", 354, "squareN", [A("baker", SQ[0] - 3, SQ[1] - 5, 10, "blank", y=SQY), A("momb", SQ[0] + 4, SQ[1] - 6, -15, "blank", y=SQY)], wide(SQ[0], SQ[1] - 10, SQY, side=4, dist=28, h=8, push=0.08), setParams={"tilt": 20}, crowds=SQUARE_CROWD("stunned", 33))
S("oneinch", 358, "hillN", [A("bo", EDGE[0], EDGE[1] - 2, 0, "snore", y=EDGEY), GIANT("giantDrowsy")], cam([EDGE[0], EDGEY + 1.5, EDGE[1] - 1], [EDGE[0] + 7, EDGEY + 3, EDGE[1] + 6], push=0.1), setParams={"tilt": 20}, sfx=[SX("click", 361)])
S("stillsnoring", 365, "hillN", [A("bo", EDGE[0], EDGE[1] - 2, 0, "snore", faces=[(366, "deadpan")], y=EDGEY)], close(EDGE[0], EDGE[1] - 2, EDGEY, side=-1.6, push=0.05), setParams={"tilt": 20})
S("something", 367, "earN", [LYING("owl", *LYP, 0, "blank", faces=[(372, "worried")]), GIANT("giantDrowsy")], lie_close(push=0.06), sfx=[SX("riser", 376, lead=1.84, gain=-4)])
S("fellasleep", 376, "earN", [LYING("owl", *LYP, 0, "deadpan", faces=[(377, "snore")]), GIANT("giantSmile")], lie_two(), sfx=[SX("camera_shutter", 378)])

# ================================================================ H. morning (379-403)
TOWNFOLK = [crowd([POND[0] - 60, POND[1] + 24, POND[0] + 30, POND[1] + 56], 46, 200, 41, mood="stunned")]
S("morning", 379, "hillDawn", [LYING("owl", *LYP, 0, "snore"), GIANT("giantSmile")], cam([50, 30, 50], [140, 55, 230], push=0.2), crowds=TOWNFOLK, sfx=[SX("transition", at=0)])
S("bothsnoring", 390, "hillDawn", [LYING("owl", *LYP, 0, "snore", faces=[(391, "deadpan")]), GIANT("giantSmile")], lie_two(push=0.15), crowds=TOWNFOLK)
S("boword", 392, "hillDawn", [A("bo", 80, 78, 20, "blank", faces=[(395, "dotSmile")])], close(80, 78, side=1.6, push=0.2), crowds=TOWNFOLK)
S("blanket", 397, "hillDawn", [A("bo", 72, 68.5, 10, "dotSmile", clips=[("reachForward", 399)]), LYING("owl", *LYP, 0, "snore")], cam([71, 2.6, 71], [76, 6.5, 83], push=0.15),
  vfx=[props(*BLANKET(71.5, 72, 1.4))], crowds=TOWNFOLK, sfx=[SX("pop_soft_in", 401)])

# ================================================================ I. coda (404-430)
BAGS = SLEEPBAG(82, 86, "#e07aa0", 20) + SLEEPBAG(88, 90, "#2aa39a", -10) + SLEEPBAG(70, 92, "#e8892c", 30) + SLEEPBAG(64, 82, "#8a55b0", 70) + LANTERN(76, 96) + LANTERN(60, 92) + LANTERN(92, 96)
S("sleepover", 404, "earN", [A("owl", 80, 80, 190, "bigHappy"), A("bo", 84, 82, 200, "happyArcs"), GIANT("giantSmile")], cam([60, 20, 60], [130, 24, 150], push=0.2), vfx=[props(*BAGS)],
  crowds=[crowd([POND[0] - 40, POND[1] + 14, POND[0] + 10, POND[1] + 30], 12, 200, 51, mood="cheer")], sound="whoosh", sfx=[SX("pop_b", 409)])
S("nobodyowl", 414, "earN", [A("owl", 80, 80, 200, "bigHappy", clips=[("armsUp", 416)]), A("bo", 84.5, 81, 215, "laugh", clips=[HELD("cheerLoop")])], med(82, 80, side=-2, dist=-12, push=0.22), vfx=[props(*BAGS)], sfx=[SX("pop_c", 416)])
S("andgiant", 419, "earN", [GIANT("giantSmile")], GFACE(220, side=-50, ty=55, h=60, push=0.22, whip=-30), sfx=[SX("whoosh_short", at=0)])
S("counting", 422, "earN", [GIANT("giantSmile", [(424, "giantSleepTalk"), (425, "giantSmile")])], cam([0, 110, 0], [-30, 70, 240], push=0.2), vfx=[props(*SKY_SHEEP(0, 160, -20, 24, 70, 3.5, 13))])
S("fourmillion", 426, "earN", [GIANT("giantSmile")], cam([0, 150, -100], [-140, 90, 420], to=[-260, 150, 640]), vfx=[props(*SKY_SHEEP(0, 230, -200, 140, 380, 6.0, 17))], sfx=[SX("bell_pop", 429)])

# every face must stay alive: an actor left on one expression gets a second one half-way through a longer shot
for i, s in enumerate(shots):
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W) - 1
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if a["character"] == "giant": continue
        if len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR:
            a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})
            if nxt - s["cue"] >= 6: a["faces"].append({"word": nxt - 1, "v": a["faces"][0]["v"]})

# world sounds (made by scripts/synth_world.py): events by shot, then background layers by look and crowd
RUMBLE_L = lambda g=4: SX("rumble", at=0, dur="shot", gain=g)
WORLD = {
    "intown": [SX("giant_snore", at=4, gain=-4)], "onceayear": [SX("giant_snore", at=0, gain=-8)],
    "rollsover": [RUMBLE_L(), SX("creak", 10, gain=-4)], "orelse": [SX("giant_groan", 17, gain=-2)],
    "falloff": [SX("crowd_gasp", at=0), SX("creak", 24, gain=-6)], "sleeps": [SX("giant_snore", at=0, gain=-6)],
    "mumbles": [SX("giant_groan", 76, gain=-8)], "everybodyasleep": [SX("snore", 83, gain=-2)],
    "counted": [SX("baa", 98, gain=-6)], "all412": [SX("baa", 103, gain=-8)], "floorboards": [SX("creak", 109, gain=-2)],
    "darkmakes": [SX("creak", 113, gain=-8)], "bo": [SX("snore", 121, gain=-4)], "standingup": [SX("snore", at=0, gain=-4)],
    "groundshook": [RUMBLE_L(6)], "boom1": [SX("giant_boom", at=0)], "boom2": [SX("giant_boom", at=0), SX("crowd_gasp", at=6, gain=-6)],
    "boom3": [SX("giant_boom", at=0)], "wakingup": [RUMBLE_L(), SX("giant_groan", 186, gain=-2)], "houses": [RUMBLE_L(), SX("creak", at=0)],
    "cups": [SX("clink", 191)], "boharder": [RUMBLE_L(2), SX("snore", 193, gain=-2)], "snored": [RUMBLE_L(2), SX("snore", 199)],
    "shookmore": [RUMBLE_L(6), SX("giant_boom", at=0, gain=-4)], "groaned": [SX("giant_groan", 214)],
    "eyeopened": [SX("giant_groan", 226, gain=-6)], "townhall": [RUMBLE_L(2)],
    "slide": [RUMBLE_L(6), SX("crowd_gasp", 239), SX("creak", 240, gain=-4)], "boslid": [RUMBLE_L(6)],
    "stillasleep": [RUMBLE_L(4), SX("snore", at=0, gain=-4)], "edge": [RUMBLE_L(6)], "cantsleep": [SX("giant_groan", 275, gain=-8)],
    "count1": [SX("baa", at=3, gain=-6)], "count2": [SX("baa", at=3, gain=-6)], "count3": [SX("baa", at=3, gain=-6)],
    "sheepcall": [SX("baa", 349, gain=-8)], "heavy": [SX("giant_snore", 352, gain=-10)], "stillsnoring": [SX("snore", 366, gain=-2)],
    "fellasleep": [SX("snore", 378, gain=-6), SX("giant_snore", 378, gain=-8)],
    "bothsnoring": [SX("snore", at=0, gain=-4), SX("giant_snore", at=0, gain=-6)], "counting": [SX("baa", 425, gain=-8)],
    "fourmillion": [SX("giant_snore", at=0, gain=-10)]}
CHAOS = {"groundshook", "boom1", "boom2", "boom3", "wakingup", "houses", "cups", "boharder", "snored", "shookmore", "bell", "groaned",
         "momssang", "offkey", "eyeopened", "townhall", "slide", "boslid", "stillasleep", "edge"}
OUTDOOR = {"giantHill", "fireStreet", "waterCourtyard"}
for s in shots:
    name = s["id"].split("_", 1)[1]; fx = s.setdefault("sfx", [])
    if name == "bell": fx[:] = [SX("bell_toll", 208), SX("bell_toll", 211, gain=-5)]
    fx += WORLD.get(name, [])
    if s["set"] in OUTDOOR and name not in CHAOS:
        if s["look"] == "NIGHT_MOON": fx += [SX("crickets", at=0, dur="shot", gain=-4), SX("wind_night", at=0, dur="shot", gain=-6)]
        elif s["look"] == "DAY_SUN": fx += [SX("birds_morning", at=0, dur="shot", gain=-6)]
        else: fx += [SX("birds_morning", at=0, dur="shot", gain=-2)]
        if s.get("crowds") and all(c.get("mood") not in ("panic", "scream") for c in s["crowds"]): fx += [SX("crowd_murmur", at=0, dur="shot", gain=-4)]
    if not fx: del s["sfx"]

story = {"audio": "audio/sleeping-giant.wav", "names": ["Bo", "Owl", "Grandma", "Giant", "Giant's"], "sfx": ["Boom"], "endHoldFrames": 32, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w", encoding="utf-8"), indent=1)
print(f"{len(shots)} shots -> story.json; mean shot {W[-1]['end'] / len(shots):.2f} s; square y {SQY:.1f}, edge y {EDGEY:.1f}")
