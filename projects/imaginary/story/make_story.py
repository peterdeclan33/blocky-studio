"""Writes story.json for 'Your Imaginary Friend Retires': one line per shot, cue = index of the first word.
usage: python story/make_story.py"""
import json, os, math
H = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(os.path.join(H, "words.json")))["words"]
shots = []
B = lambda pos, size, color, **k: dict(shape="box", pos=list(pos), size=list(size), color=color, **k)
Y = lambda pos, size, color, **k: dict(shape="cyl", pos=list(pos), size=list(size), color=color, **k)
CO = lambda pos, size, color, **k: dict(shape="cone", pos=list(pos), size=list(size), color=color, **k)
BA = lambda pos, size, color, **k: dict(shape="ball", pos=list(pos), size=list(size), color=color, **k)
F = lambda pos, size, v, **k: dict(shape="face", pos=list(pos), size=list(size), v=v, **k)
T = lambda pos, size, text, color="#1a1a1a", bg=None, **k: dict(shape="text", pos=list(pos), size=list(size), text=text, color=color, **({"bg": bg} if bg else {}), **k)
def P(items, pos=(0, 0, 0), rotY=0, scale=1): return {"type": "props", "items": items, "pos": list(pos), "rotY": rotY, "scale": scale}

# ------------------------------------------------------------ lights and places
SKY = {"top": "#4f86d8", "horizon": "#b4d2f4", "gradientHeight": 0.5, "haze": "#e2edf9", "hazeHeight": 0.06, "cloudLight": "#ffffff", "cloudDark": "#aebcd8", "cloudCover": 0.36, "cloudScale": 1.3, "cloudSeed": 5}
DAY = {"sky": SKY, "fog": {"color": "#cfdcf2", "density": 0.0026}, "lights": {"hemi": {"sky": "#dfe6ff", "ground": "#9a948c", "intensity": 0.95}, "key": {"color": "#fff0d8", "intensity": 3.0, "from": [0.55, 0.62, 0.6], "shadow": True}}}
NPOST = {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.32, "radius": 0.7, "threshold": 0.93}, "ao": {"radius": 1.5, "intensity": 1}, "grade": {"saturation": 1.08, "contrast": 1.0, "lift": [0, 0, 0], "gain": [1, 1, 1.03], "gamma": 1, "vignette": 0}}
NSKY = {"top": "#0c1438", "horizon": "#34488c", "gradientHeight": 0.5, "haze": "#4a5fa4", "hazeHeight": 0.04, "cloudLight": "#5468ac", "cloudDark": "#1c2854", "cloudCover": 0.3, "cloudScale": 1.2, "cloudSeed": 3}
NIGHT = {"sky": NSKY, "fog": {"color": "#2c3c78", "density": 0.005}, "post": NPOST, "lights": {"hemi": {"sky": "#8296da", "ground": "#2a2c4c", "intensity": 1.35}, "key": {"color": "#ffe9d2", "intensity": 2.3, "from": [0.35, 0.6, 0.8], "shadow": True}}}
DAWN = {"sky": {"top": "#5f7cc0", "horizon": "#ffc49a", "gradientHeight": 0.5, "haze": "#ffd8b0", "hazeHeight": 0.06, "cloudLight": "#ffe4cc", "cloudDark": "#b88aa8", "cloudCover": 0.4, "cloudScale": 1.2, "cloudSeed": 4}, "fog": {"color": "#f2c4a8", "density": 0.004},
        "lights": {"hemi": {"sky": "#e8cfd8", "ground": "#7a5a58", "intensity": 1.0}, "key": {"color": "#ffd9b0", "intensity": 2.4, "from": [0.5, 0.45, 0.75], "shadow": True}}}
ROOM = {"lights": {"hemi": {"sky": "#e6ddd2", "ground": "#8a7a6a", "intensity": 1.55}, "key": {"color": "#ffe6c0", "intensity": 2.4, "from": [-0.4, 0.6, 0.7], "shadow": True}}}
ROOMN = {"lights": {"hemi": {"sky": "#b4b2d8", "ground": "#6a5a6a", "intensity": 1.2}, "key": {"color": "#ffd8a8", "intensity": 2.1, "from": [0.3, 0.6, 0.75], "shadow": True}}}
HOUSES = {"sides": ["left", "right"], "rightX": 25, "rightZ0": -14}
bare = {"chairs": [], "table": None}
SC = {
 "street": dict(set="waterStreet", setParams={"houses": {**HOUSES, "wall": "#ecd9b8", "wallDark": "#c8b08c", "roofColor": "#b0523e", "roofDark": "#84382a"}}, look="DAY_SUN", lookOverrides=DAY, shadow={"focus": [0, 0, -8], "extent": 42}),
 "night": dict(set="waterStreet", setParams={"houses": {**HOUSES, "lit": 0.6, "windowLit": "#ffd080"}}, look="NIGHT_EMBER", lookOverrides=NIGHT, shadow={"focus": [0, 0, -8], "extent": 42}),
 "dawn": dict(set="waterStreet", setParams={"houses": {**HOUSES, "lit": 0.2, "wall": "#ecd9b8", "roofColor": "#b0523e"}}, look="DAY_SUN", lookOverrides=DAWN, shadow={"focus": [0, 0, -8], "extent": 42}),
 "field": dict(set="nightField", setParams={"ground": {"dark": "#16203a", "light": "#33456e", "straw": "#4a608c"}, "houses": {"lit": 0.5, "wall": "#2a3560", "roof": "#1c2448"}}, look="NIGHT_EMBER", lookOverrides=NIGHT, shadow={"focus": [0, 0, -4], "extent": 40}),
 "home": dict(set="kitchen", setParams=bare, look="INTERIOR_NEUTRAL", lookOverrides=ROOM, shadow={"focus": [0, 3, -4], "extent": 24}),
 "homeN": dict(set="kitchen", setParams={**bare, "window": {"sky": "#24346e", "glow": 0.7}}, look="INTERIOR_NEUTRAL", lookOverrides=ROOMN, shadow={"focus": [0, 3, -4], "extent": 24}),
 "class": dict(set="kitchen", setParams={**bare, "wall": "#bcd4c0", "wallDark": "#a4c0aa", "mortar": "#9ab49e", "tile": "#e8c45a", "tileDark": "#d0a83e", "tileBand": [9.9, 11.2], "stoneBand": None}, look="INTERIOR_NEUTRAL", lookOverrides=ROOM, shadow={"focus": [0, 3, -4], "extent": 24}),
 "girlroom": dict(set="kitchen", setParams={**bare, "wall": "#f4bccc", "wallDark": "#e6a4b8", "mortar": "#e8b0c0", "tile": "#fff0c8", "tileDark": "#f4dc9c", "tileBand": [9.9, 11.2], "stoneBand": None, "floor": "#d8b08a", "floorDark": "#b88a64", "window": {"sky": "#24346e", "glow": 0.7}}, look="INTERIOR_NEUTRAL", lookOverrides=ROOMN, shadow={"focus": [0, 3, -4], "extent": 24}),
}

# ------------------------------------------------------------ things
def TREE(x, z, s=1, c="#5aa04a"): return [Y((x, 2.4 * s, z), (0.5 * s, 4.8 * s), "#7a5236"), BA((x, 6.6 * s, z), (2.9 * s, 2.7 * s, 2.9 * s), c), BA((x + 1.4 * s, 5.6 * s, z + 0.8 * s), (1.9 * s, 1.7 * s, 1.9 * s), c)]
def LAMP(x, z, lit=0): return [Y((x, 4.5, z), (0.16, 9), "#3a4050"), BA((x, 9.2, z), (0.6, 0.7, 0.6), "#ffe2a0", glow=lit)]
STREET = TREE(-12.5, -10) + TREE(14.5, -16, 1.15) + TREE(-12.5, -40, 1.1, "#6cb052") + TREE(15, -46, 1.2, "#6cb052") + LAMP(-10.4, -22) + LAMP(12.5, -28) + [B((13, 0.9, -9), (1, 1.8, 1), "#d84a3a"), BA((13, 2, -9), (0.6, 0.6, 0.6), "#d84a3a")]
STREETN = TREE(-12.5, -10, 1, "#2f6a58") + TREE(14.5, -16, 1.15, "#2f6a58") + TREE(-12.5, -40, 1.1, "#2f6a58") + LAMP(-10.4, -22, 1.6) + LAMP(12.5, -28, 1.6) + LAMP(-10.4, -50, 1.6)
MOON = [BA((26, 62, -170), (9, 9, 9), "#fff4d0", glow=1.0)]
def SUITCASE(name=None, c="#b5713a"):
    it = [B((0, 0.65, 0), (1.9, 1.3, 0.6), c), B((-0.55, 0.65, 0), (0.16, 1.32, 0.64), "#5e3618"), B((0.55, 0.65, 0), (0.16, 1.32, 0.64), "#5e3618"), B((0, 1.45, 0), (0.7, 0.12, 0.16), "#3a2210"), B((-0.3, 1.36, 0), (0.12, 0.2, 0.16), "#3a2210"), B((0.3, 1.36, 0), (0.12, 0.2, 0.16), "#3a2210")]
    if name: it += [T((0, 0.62, 0.34), (0.86, 0.5), name, "#1a1a1a", "#fffbe8")]
    return it
CARRY = lambda name=None, c="#b5713a": [{**i, "pos": [i["pos"][0], i["pos"][1] - 1.5, i["pos"][2]]} for i in SUITCASE(name, c)]   # hangs from a hand
def SOFA(v="neutralTalk", look=None, tears=False):
    c, d = "#d8573f", "#b8432e"
    it = [B((0, 1.1, 0), (6.4, 1.3, 3), d), B((0, 2.9, -1.1), (6.4, 3.4, 1.1), c), B((-3.3, 1.9, 0), (1, 2.6, 3.2), c), B((3.3, 1.9, 0), (1, 2.6, 3.2), c), B((-1.4, 1.95, 0.3), (2.7, 0.7, 2.4), "#e8705a"), B((1.4, 1.95, 0.3), (2.7, 0.7, 2.4), "#e8705a"),
          F((0, 3.45, -0.5), (2.9, 2.9), v, **({"look": look} if look else {}))]
    it += [Y((sx, 0.25, sz), (0.2, 0.5), "#4a2a1a") for sx in (-2.8, 2.8) for sz in (-1, 1)]
    if tears: it += [BA((-0.5, 2.9, -0.35), (0.14, 0.3, 0.1), "#7cc8ff"), BA((0.5, 2.6, -0.35), (0.14, 0.3, 0.1), "#7cc8ff")]
    return it
def BUS(lit=0, heads=(), door=True, sign="RETIREMENT"):
    """a yellow bus along x, front at +x, door side facing +z. heads: [(slot 0-3, skin, expression, horns)]"""
    y = "#f4b820"
    it = [B((0, 4.3, 0), (20, 5.6, 6), y), B((0, 7.3, 0), (19.4, 0.5, 5.6), "#fff0c0"), B((11, 3.0, 0), (2.6, 3.0, 5.6), y), B((0, 2.5, 3.02), (20, 0.3, 0.1), "#2a2a30"), B((0, 1.4, 0), (20, 0.4, 5.9), "#2a2a30"),
          B((10.05, 5.6, 0), (0.1, 2.2, 5), "#9fc8e8", glow=lit * 0.5), B((12.35, 1.9, 0), (0.3, 0.7, 5.8), "#4a4e58"), T((-3.2, 3.2, 3.09), (10, 1.0), sign, "#1a1a1a")]
    it += [Y((x, 1.2, z), (1.25, 0.7), "#1c1c22", rotX=90) for x in (-6.5, 7) for z in (2.8, -2.8)] + [Y((x, 1.2, 3.2), (0.55, 0.1), "#b8bcc4", rotX=90) for x in (-6.5, 7)]
    it += [Y((12.4, 3, z), (0.45, 0.2), "#fff4c0", rotZ=90, glow=1.4 if lit else 0.2) for z in (-1.9, 1.9)]
    for k in range(4):
        x = -8 + k * 3.5; it += [B((x, 5.5, 3.03), (2.9, 2.2, 0.08), "#ffe2a0" if lit else "#8ab4d8", glow=lit * 0.45), B((x, 5.5, 3.0), (3.2, 2.5, 0.08), "#2a2a30")]
    for slot, skin, v, horns in heads:
        x = -8 + slot * 3.5; it += [Y((x, 5.35, 3.12), (0.95, 0.12), skin, rotX=90), F((x, 5.3, 3.22), (1.6, 1.6), v)]
        if horns: it += [CO((x - 0.6, 6.3, 3.14), (0.22, 0.6), "#f4e6c0", rotZ=20), CO((x + 0.6, 6.3, 3.14), (0.22, 0.6), "#f4e6c0", rotZ=-20)]
    if door: it += [B((6.6, 4.2, 3.03), (2.8, 5.2, 0.1), "#ffe2a0" if lit else "#3a3a44", glow=lit * 0.5), B((8.2, 4.2, 3.9), (0.12, 5.2, 1.7), "#7aa4c4"), B((6.6, 1.0, 3.7), (2.8, 0.4, 1.4), "#4a4e58")]
    return it
FULL = [(0, "#4fb04a", "bigHappy", True), (1, "#b4bfc9", "blank", False), (2, "#ff9ac0", "happyArcs", True), (3, "#58a8e8", "dotSmile", False)]
def BUSIN():
    """inside the bus, cut open toward the camera: one long bench under the night windows"""
    it = [B((0, 0.1, 0), (30, 0.2, 9), "#4a4e60"), B((0, 5, -4), (30, 10, 0.3), "#e8b43a"), B((0, 9.9, -3.4), (30, 0.3, 1.2), "#f6e2b0"), B((0, 1.2, -2.7), (30, 1.4, 2), "#2f5a8a"), B((0, 3.0, -3.6), (30, 2.4, 0.5), "#3a6a9c"), Y((0, 8.9, 0.4), (0.09, 30), "#c8ccd4", rotZ=90)]
    for x in range(-13, 14, 5): it += [B((x, 6.6, -3.82), (3.9, 2.8, 0.1), "#1c2a5c", glow=0.25), BA((x + 0.9, 7.2, -3.75), (0.12, 0.12, 0.05), "#fff4d0", glow=1), BA((x - 1, 6.3, -3.75), (0.09, 0.09, 0.05), "#fff4d0", glow=1), Y((x + 2.5, 7.9, 0.4), (0.05, 1.6), "#c8ccd4")]
    return it
def TABLE(w=5, d=3, top="#c8925a"): return [B((0, 2.6, 0), (w, 0.25, d), top)] + [B((sx * (w / 2 - 0.3), 1.25, sz * (d / 2 - 0.3)), (0.28, 2.5, 0.28), "#8a5c34") for sx in (-1, 1) for sz in (-1, 1)]
def BOWL(x=0, z=0, y=2.72): return [Y((x, y + 0.28, z), (0.72, 0.56, 0.42), "#f6f2ea"), Y((x, y + 0.55, z), (0.63, 0.06), "#e88a2a")]
def CAKE(x=0, z=0, y=2.72): return [Y((x, y + 0.45, z), (0.95, 0.9), "#ff9ac0"), Y((x, y + 0.95, z), (1.0, 0.14), "#fff6ee"), Y((x, y + 1.3, z), (0.06, 0.6), "#58a8e8"), BA((x, y + 1.7, z), (0.09, 0.16, 0.09), "#ffd060", glow=1.6)]
def CHAIR(x, z, yaw=0, c="#b8743a"):
    a = math.radians(yaw); return [B((x, 1.5, z), (1.7, 0.2, 1.7), c, rotY=yaw), B((x - 0.8 * math.sin(a), 2.8, z - 0.8 * math.cos(a)), (1.7, 2.6, 0.2), c, rotY=yaw), B((x, 0.7, z), (1.3, 1.4, 1.3), "#8a5428", rotY=yaw)]
KITCHEN = [B((-10.5, 3.2, -10), (5, 6.4, 1.4), "#5a8a9a"), B((10.5, 1.6, -9.6), (7, 3.2, 2.2), "#5a8a9a"), B((10.5, 3.3, -9.6), (7.2, 0.25, 2.4), "#f0e4cc"), B((3.6, 3.4, -9.8), (3.2, 6.8, 2), "#e8ecf0"), B((4.8, 4, -8.7), (0.15, 1.6, 0.2), "#8a929c"), Y((10, 3.9, -9.6), (0.6, 0.9), "#c8502a"),
           B((0, 0.03, -3), (12, 0.06, 8), "#c85a48"), B((0, 0.05, -3), (10.8, 0.06, 6.8), "#f0d8a0"), B((-3.4, 7.0, -10.8), (2.6, 2, 0.15), "#6a4a30"), B((-3.4, 7.0, -10.7), (2.1, 1.5, 0.1), "#8ac0e0")]
SCHOOL = lambda board="HELLO, UM...": [B((0, 6.2, -10.7), (13, 5.2, 0.2), "#8a5c34"), B((0, 6.2, -10.6), (12.3, 4.6, 0.12), "#2f5a48"), T((0, 6.9, -10.5), (7.6, 1.8), board, "#f4f8f0"), B((9.8, 1.6, -9), (4, 3.2, 1.6), "#c8925a"), Y((11, 3.9, -9), (0.3, 1.2), "#d84a3a"), B((-12, 3, -9.8), (3.6, 6, 1.4), "#c8925a")] + [B((-12.6 + k * 0.55, 4.2, -9.0), (0.42, 1.8, 0.4), c) for k, c in enumerate(("#d84a3a", "#3f7ac0", "#f2c230", "#3f9a5a"))]
def DESK(x, z): return [B((x, 2.5, z), (3, 0.22, 1.8), "#e0b070"), B((x - 1.3, 1.2, z), (0.2, 2.4, 1.5), "#8a929c"), B((x + 1.3, 1.2, z), (0.2, 2.4, 1.5), "#8a929c")]
def AUTODOOR():
    return [B((0, 7.5, -1), (26, 15, 1), "#d88a5a"), B((0, 3.9, -0.4), (8.4, 7.8, 0.4), "#4a5668"), B((-1.95, 3.8, -0.12), (3.7, 7.3, 0.12), "#a8d4ec", glow=0.15), B((1.95, 3.8, -0.12), (3.7, 7.3, 0.12), "#a8d4ec", glow=0.15), B((0, 3.8, -0.02), (0.2, 7.3, 0.12), "#4a5668"), B((0, 9.4, -0.3), (11, 2, 0.4), "#2f4a7a"), T((0, 9.4, -0.05), (9, 1.6), "SCHOOL", "#fff4d8"),
            B((0, 8.0, -0.1), (1.0, 0.4, 0.4), "#1c1c22"), BA((0, 8.0, 0.13), (0.12, 0.12, 0.1), "#ff3a2a", glow=1.2), T((0, 5.0, 0.0), (3.4, 0.9), "AUTOMATIC", "#ffffff", "#2f7a4a")] + [B((x, 5, -0.4), (3.2, 3.6, 0.2), "#bfe0f4", glow=0.1) for x in (-8, 8)]
def FRONT(win="open", mom=True):
    """the front of a house: a door with a bell, and a big lit window"""
    it = [B((-7, 6, 0), (12, 12, 1), "#c8b4d8"), B((8.6, 6, 0), (5.2, 12, 1), "#c8b4d8"), B((2.5, 1.7, 0), (7.2, 3.4, 1), "#c8b4d8"), B((2.5, 10.6, 0), (7.2, 2.8, 1), "#c8b4d8"), B((-5, 3.6, 0.55), (3.8, 7.2, 0.2), "#7a3a5a"), BA((-3.6, 3.6, 0.8), (0.2, 0.2, 0.2), "#f2c230"),
          B((-2.2, 4.0, 0.56), (0.7, 1.1, 0.15), "#3a4050"), BA((-2.2, 4.0, 0.68), (0.22, 0.22, 0.12), "#fff0b0", glow=1.0), B((2.5, 6.3, -4), (12, 12, 0.3), "#ffdc9c", glow=0.45), B((2.5, 3.5, 0.6), (7.8, 0.35, 1), "#ffffff"), B((-1.2, 6.3, 0.55), (0.35, 6, 0.3), "#ffffff"), B((6.2, 6.3, 0.55), (0.35, 6, 0.3), "#ffffff"), B((2.5, 9.3, 0.55), (7.8, 0.35, 0.3), "#ffffff"), B((0, 12.6, 0.6), (24, 1, 3), "#5a3a6a")]
    if win == "open": it += [B((-0.4, 6.3, 0.2), (1.3, 5.6, 0.2), "#d8504a"), B((5.4, 6.3, 0.2), (1.3, 5.6, 0.2), "#d8504a")]
    if win == "shut": it += [B((-0.75 + k * 0.72, 6.3, 0.2 + 0.1 * (k % 2)), (0.72, 5.6, 0.2), "#d8504a" if k % 2 else "#c2423c") for k in range(10)]
    return it
TEATABLE = [Y((0, 1.7, 0), (2.1, 0.2), "#ffffff"), Y((0, 0.85, 0), (0.3, 1.7), "#e8a0b8"), Y((0, 1.83, 0), (1.9, 0.04), "#ffd8e4"), BA((0, 2.3, -0.5), (0.55, 0.5, 0.55), "#58a8e8"), Y((0.62, 2.4, -0.5), (0.09, 0.6), "#58a8e8", rotZ=-50), BA((0, 2.82, -0.5), (0.13, 0.13, 0.13), "#f2c230")] + \
           [i for sx in (-1.15, 1.15) for i in (Y((sx, 1.9, 0.35), (0.45, 0.06), "#ffffff"), Y((sx, 2.12, 0.35), (0.28, 0.42, 0.2), "#f2c230"), Y((sx, 2.34, 0.35), (0.24, 0.03), "#8a4a24"))]
CLOSET = [B((0, 9.1, 0), (6, 0.4, 3), "#ffffff"), B((-2.9, 4.5, 0), (0.3, 9, 3), "#ffffff"), B((2.9, 4.5, 0), (0.3, 9, 3), "#ffffff"), B((0, 4.5, -1.4), (6, 9, 0.2), "#b88aa8"), B((-4.3, 4.5, 1.6), (2.9, 8.8, 0.2), "#fff4f8", rotY=20), B((4.3, 4.5, 1.6), (2.9, 8.8, 0.2), "#fff4f8", rotY=-20), Y((0, 8.2, -0.4), (0.08, 5.6), "#8a929c", rotZ=90)] + \
         [B((x, 6.7, -0.6), (0.4, 2.8, 1.3), c) for x, c in ((-2.4, "#ff7eb0"), (-1.8, "#58a8e8"), (1.8, "#f2c230"), (2.4, "#6cb052"))]
GIRL_DRESS = [B((-10.5, 1.3, -7.5), (6, 1.8, 5), "#ffffff"), B((-10.5, 2.4, -7.0), (6, 0.6, 4), "#8ad0c0"), B((-10.5, 2.9, -9.2), (3, 0.7, 1.4), "#fff4d0"), B((0, 0.03, -3), (11, 0.06, 8), "#8ad0c0"), B((0, 0.05, -3), (9.6, 0.06, 6.8), "#fff4e0"), BA((10.5, 1.0, -8.6), (1, 1, 0.9), "#b8803e"), BA((10.5, 2.5, -8.6), (0.75, 0.7, 0.7), "#b8803e"), BA((9.95, 3.1, -8.6), (0.25, 0.25, 0.2), "#b8803e"), BA((11.05, 3.1, -8.6), (0.25, 0.25, 0.2), "#b8803e"),
              T((4, 7.2, -10.3), (3, 2.2), "ME + ?", "#d8504a", "#fffbe8")]
DRESS = {"street": STREET, "dawn": STREET, "night": STREETN + MOON, "field": MOON, "home": KITCHEN, "homeN": KITCHEN, "girlroom": GIRL_DRESS}

# ------------------------------------------------------------ people
HORNS = [CO((-0.42, 1.36, 0), (0.17, 0.5), "#ffe9b0", rotZ=22), CO((0.42, 1.36, 0), (0.17, 0.5), "#ffe9b0", rotZ=-22)]
TEARS = [BA((-0.24, 0.5, 0.6), (0.07, 0.14, 0.05), "#7cc8ff"), BA((0.24, 0.42, 0.6), (0.07, 0.14, 0.05), "#7cc8ff"), BA((0.27, 0.12, 0.6), (0.06, 0.11, 0.05), "#7cc8ff")]
HAT = [CO((0, 1.62, 0), (0.42, 1.0), "#ff5a8a"), BA((0, 2.14, 0), (0.13, 0.13, 0.13), "#fff0b0")]
HAT10 = HAT + [T((0, 1.5, 0.36), (0.42, 0.34), "10", "#ffffff", rotX=-22)]
BAG = [B((0, 3.1, -0.85), (1.5, 1.6, 0.7), "#f08a2c"), B((0, 2.8, -1.25), (1.0, 0.7, 0.2), "#ffb050"), B((-0.62, 3.1, 0.52), (0.22, 1.8, 0.08), "#f08a2c"), B((0.62, 3.1, 0.52), (0.22, 1.8, 0.08), "#f08a2c"), BA((0, 2.75, 0.45), (0.5, 0.62, 0.14), "#c9a4f4")]
def A(ch, x, z, yaw=0, face="neutralTalk", faces=(), clips=(), **kw):
    a = {"character": ch, "pos": [x, z], **({} if yaw is None else {"yaw": yaw}), "faces": [{"f": 0, "v": face}] + [{"word": w, "v": v} for w, v in faces]}
    if clips: a["clips"] = [{"clip": c, "at": -100} if isinstance(c, str) else {"clip": c[0], "word": c[1]} for c in clips]
    a.update(kw); return a
def KID(x, z, yaw=0, face="neutralTalk", head=(), hand=(), **k):
    p = ([{"on": "head", "items": list(head)}] if head else []) + ([{"on": "handR", "items": list(hand)}] if hand else [])
    return A("kid", x, z, yaw, face, **({"parts": p} if p else {}), **k)
def GUS(x, z, yaw=0, face="neutralTalk", head=(), hand=(), **k):
    p = [{"on": "head", "items": HORNS + list(head)}, {"on": "body", "items": BAG}] + ([{"on": "handR", "items": list(hand)}] if hand else [])
    return A("gus", x, z, yaw, face, parts=p, scale=k.pop("scale", 1.73), **k)
DP = [{"on": "head", "items": HORNS + [BA((0, 0.28, 0.62), (0.3, 0.17, 0.26), "#7ace6e")] + [CO((0, 1.0 - 0.32 * i, -0.62), (0.16, 0.4), "#ffd050", rotX=-80) for i in range(3)]},
      {"on": "body", "items": [B((-1.5, 3.7, -0.9), (2.0, 1.5, 0.12), "#7ace6e", rotY=25, rotZ=18), B((1.5, 3.7, -0.9), (2.0, 1.5, 0.12), "#7ace6e", rotY=-25, rotZ=-18), BA((0, 2.9, 0.45), (0.65, 0.8, 0.14), "#c8f0a0"), CO((0, 1.5, -1.3), (0.4, 2.2), "#4fb04a", rotX=-115)]}]
def DRAGON(x, z, yaw=0, face="bigHappy", head=(), hand=(), **k):
    p = json.loads(json.dumps(DP)); p[0]["items"] += list(head); p += [{"on": "handR", "items": list(hand)}] if hand else []
    return A("dragon", x, z, yaw, face, parts=p, scale=k.pop("scale", 1.2), **k)
def ROBOT(x, z, yaw=0, face="blank", head=(), hand=(), **k):
    p = [{"on": "head", "items": [Y((0, 1.5, 0), (0.05, 0.7), "#4a545e"), BA((0, 1.95, 0), (0.17, 0.17, 0.17), "#ff4a3a", glow=0.9), Y((-0.66, 0.6, 0), (0.2, 0.2), "#4a545e", rotZ=90), Y((0.66, 0.6, 0), (0.2, 0.2), "#4a545e", rotZ=90)] + list(head)},
         {"on": "body", "items": [B((0, 3.1, 0.52), (1.3, 1.1, 0.08), "#3a4654"), BA((-0.35, 3.3, 0.58), (0.14, 0.14, 0.06), "#ff4a3a", glow=0.8), BA((0, 3.3, 0.58), (0.14, 0.14, 0.06), "#f2c230", glow=0.8), BA((0.35, 3.3, 0.58), (0.14, 0.14, 0.06), "#4ad06a", glow=0.8), B((0, 2.85, 0.58), (0.9, 0.16, 0.05), "#8af0ff", glow=0.6)]}]
    if hand: p.append({"on": "handR", "items": list(hand)})
    return A("robot", x, z, yaw, face, parts=p, **k)
SIT = dict(clips=["sit"])

def cam(target, frm, push=0.15, fov=47, shake=None, whip=None, to=None):
    t, p = list(target), list(frm); near = math.dist(p, t) < 9.5; u = min(push, 0.06) if near else push
    p1 = list(to) if to else [p[i] + (t[i] - p[i]) * u for i in range(3)]
    keys = ([{"f": -1, "pos": p, "target": [t[0] + whip, t[1], t[2]]}, {"f": 4, "pos": p, "target": t, "ease": "easeOutCubic"}] if whip else [{"u": 0, "pos": p, "target": t}]) + [{"u": 1, "pos": p1, "target": t, "ease": "linear"}]
    return {"fov": fov, "keys": keys, **({"shake": shake} if shake else {})}
def med(x, z, side=3, dist=11.5, h=4.4, ty=3.6, **k): return cam([x, ty, z], [x + side, h, z + dist], **k)
def close(x, z, side=1.4, dist=7.6, h=4.8, ty=4.2, **k): return cam([x, ty, z], [x + side, h, z + dist], **k)
HIT = [{"f0": 0, "f1": 10, "ampDeg": [0.5, 0.5], "mode": "alt", "decay": 0.75}]
def PEOPLE(seed=1, n=16, z0=-70, z1=-22, mood="calm"): return [{"palette": p, "count": n, "area": [-8, z0, 11, z1], "facing": 0, "cheer": 0, "seed": seed + i, "mood": mood, "walk": 0.5, "walkDir": 0, "bothWays": True} for i, p in enumerate(("water", "fire"))]
# reframing after looking at the first board: id -> (distance x, shift right, shift up)
FRAME = {"nobodyasks": (1.45, -1.0, 0), "sister": (1.45, -0.8, 0.3), "fourmen": (1.6, 0, 0.2), "stuck": (1.35, 0, 0.6), "teachers": (1.3, 0.3, 0), "school": (1.3, -0.4, 0.3), "who": (1.45, 0, 0), "bus": (1.3, 1, 0),
  "nocake": (1.4, 0, 0), "tableforone": (1.35, -0.6, 0), "midnight": (1.25, 2.2, 0.6), "yelled": (1.35, -0.6, 0), "fteach": (1.5, 1.4, 0.6), "nobodysit": (1.35, 0.6, 0), "madeup": (1.4, -0.6, 0.6), "imkid": (1.15, -1.2, 0.5),
  "inbus": (1.45, 0, 0), "sadsofa": (1.3, 0, 0), "drove": (1.0, 0, 0), "late": (1.35, 0, 0), "tea": (1.4, 0, 0), "normal": (1.4, 0, 0.3), "soupagain": (1.35, 0, 0), "hole": (1.5, 0, 0.6), "canada": (1.35, 1.0, 0), "gusvisits": (1.3, -0.8, 0), "hands": (1.2, 0, 0), "lonely": (1.2, 0, 0), "goton": (1.2, -0.4, 0)}
def reframe(id, c):
    k, dx, dy = FRAME.get(id, (1, 0, 0))
    for q in c["keys"]:
        t = q["target"]; q["pos"] = [t[i] + (q["pos"][i] - t[i]) * k + (dx, dy, 0)[i] for i in range(3)]; q["target"] = [t[0] + dx, t[1] + dy, t[2]]
    return c
def S(id, cue, scene, actors, camera, vfx=(), crowds=(), sound=None, **over):
    v = list(vfx) + ([P(DRESS[scene])] if scene in DRESS else [])
    s = {"id": f"{len(shots) + 1:02d}_{id}", "cue": cue, **json.loads(json.dumps(SC[scene])), "actors": actors, "camera": reframe(id, camera), "vfx": v}
    if crowds: s["crowds"] = crowds
    if sound: s["sound"] = sound
    for k, o in over.items(): s[k] = {**s.get(k, {}), **o} if isinstance(o, dict) else o
    shots.append(s)

exec(open(os.path.join(H, "shots.py"), encoding="utf-8").read())
json.dump({"audio": "audio/imaginary.wav", "names": ["Gus", "Mom", "Mom's", "Who", "Canada", "Sunday"], "sfx": ["Honk"], "endHoldFrames": 32, "shots": shots}, open(os.path.join(H, "story.json"), "w"), indent=1)
print(len(shots), "shots; mean", round(W[-1]["end"] / len(shots), 2), "s")
