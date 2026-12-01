#!/usr/bin/env python3
"""
Generates the small looping Lottie illustrations used in the product feature sections.
Hand-built (no external assets), brand colours per product. Output: products/assets/lottie/*.json

    python3 tools/lottie/build.py

Each animation: 30 fps, 180 frames (6 s); the page plays them at 0.7x, so one loop is ~8.5 s.
"""
import json
import os

FR, OP = 30, 180
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "products", "assets", "lottie")


def rgb(h, a=1):
    h = h.lstrip("#")
    return [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)] + [a]


def st(v):
    return {"a": 0, "k": v}


# Easing presets as (out-tangent, in-tangent) of cubic-bezier(ox, oy, ix, iy)
EASE = {
    "out": ((0.22, 1), (0.36, 1)),
    "inout": ((0.65, 0), (0.35, 1)),
    "back": ((0.34, 1.56), (0.64, 1)),
    "lin": ((0, 0), (1, 1)),
}


def kf(*frames):
    """frames: (t, value, ease) ... ; the ease applies from that keyframe to the next one."""
    # drop a keyframe when the next one sits on the same frame (e.g. an entrance starting at 0)
    frames = [f for n, f in enumerate(frames) if n == len(frames) - 1 or frames[n + 1][0] != f[0]]
    k = []
    for n, f in enumerate(frames):
        t, v = f[0], f[1]
        v = v if isinstance(v, list) else [v]
        item = {"t": t, "s": v}
        if n < len(frames) - 1:
            (ox, oy), (ix, iy) = EASE[f[2] if len(f) > 2 else "out"]
            item["o"] = {"x": [ox], "y": [oy]}
            item["i"] = {"x": [ix], "y": [iy]}
        k.append(item)
    return {"a": 1, "k": k}


def tr(p=(0, 0), s=100, o=100, r=0, a=(0, 0)):
    return {
        "ty": "tr",
        "p": p if isinstance(p, dict) else st(list(p)),
        "a": st(list(a)),
        "s": s if isinstance(s, dict) else st([s, s]),
        "r": r if isinstance(r, dict) else st(r),
        "o": o if isinstance(o, dict) else st(o),
        "sk": st(0),
        "sa": st(0),
    }


def rect(w, h, r=0, p=(0, 0)):
    return {"ty": "rc", "d": 1, "s": st([w, h]), "p": st(list(p)), "r": st(r)}


def ellipse(d, p=(0, 0)):
    return {"ty": "el", "d": 1, "s": st([d, d]), "p": st(list(p))}


def path(points, closed=False):
    z = [[0, 0] for _ in points]
    return {"ty": "sh", "ks": st({"i": z, "o": z, "v": [list(q) for q in points], "c": closed})}


# Lottie ignores the colour's alpha channel: transparency goes in the opacity property.
def fill(c):
    return {"ty": "fl", "c": st(c[:3] + [1]), "o": st(round(c[3] * 100)), "r": 1}


def stroke(c, w, cap=2):
    return {"ty": "st", "c": st(c[:3] + [1]), "o": st(round(c[3] * 100)), "w": st(w), "lc": cap, "lj": 2, "ml": 4}


def trim(end):
    return {"ty": "tm", "s": st(0), "e": end, "o": st(0), "m": 1}


def group(*items, t=None):
    return {"ty": "gr", "it": list(items) + [t or tr()]}


_ind = [0]


def layer(name, shapes, p=(0, 0), s=100, o=100, r=0, a=(0, 0)):
    _ind[0] += 1
    return {
        "ddd": 0,
        "ind": _ind[0],
        "ty": 4,
        "nm": name,
        "sr": 1,
        "ao": 0,
        "ip": 0,
        "op": OP,
        "st": 0,
        "bm": 0,
        "ks": {
            "o": o if isinstance(o, dict) else st(o),
            "r": r if isinstance(r, dict) else st(r),
            "p": p if isinstance(p, dict) else st(list(p) + [0]),
            "a": st(list(a) + [0]),
            "s": s if isinstance(s, dict) else st([s, s, 100]),
        },
        "shapes": shapes,
    }


def fade(t_in, t_out=150, dur_in=6, dur_out=16):
    """opacity: 0 → 100 at t_in, hold, 100 → 0 at the end of the loop"""
    return kf((0, 0, "lin"), (t_in, 0, "out"), (t_in + dur_in, 100, "lin"), (t_out, 100, "inout"), (t_out + dur_out, 0, "lin"))


def pop(t, end=100, over=112, dur=14):
    """scale 0 → overshoot → end (springy pop-in)"""
    return kf((0, [0, 0, 100], "lin"), (t, [0, 0, 100], "out"), (t + dur * 0.6, [over, over, 100], "inout"), (t + dur, [end, end, 100], "lin"))


def draw(t, dur=14):
    return kf((0, 0, "lin"), (t, 0, "inout"), (t + dur, 100, "lin"))


def comp(name, w, h, layers):
    _ind[0] = 0
    return {"v": "5.7.4", "fr": FR, "ip": 0, "op": OP, "w": w, "h": h, "nm": name, "ddd": 0, "assets": [], "layers": layers}


CHECK = [(-9, 1), (-3, 7), (10, -6)]


# ------------------------------------------------------------------ StockFolio
def stockfolio():
    brand, light = rgb("#2449f5"), rgb("#8ea3ff")
    white, faint = rgb("#ffffff"), rgb("#ffffff", 0.22)

    def box(name, x, y, t):
        shapes = [
            group(rect(14, 26, 2, (0, -22)), fill(rgb("#ffffff", 0.35))),  # tape
            group(rect(26, 8, 4, (22, 18)), fill(rgb("#ffffff", 0.85))),  # label
            group(path([(-45, -12), (45, -12)]), stroke(rgb("#ffffff", 0.3), 2)),  # lid line
            group(rect(90, 70, 10), fill(brand)),
        ]
        pos = kf((0, [x, y - 150, 0], "lin"), (t, [x, y - 150, 0], "back"), (t + 18, [x, y, 0], "lin"))
        return layer(name, shapes, p=pos, o=fade(t, dur_in=5))

    layers = [
        layer("check", [
            group(path(CHECK), trim(draw(84, 12)), stroke(brand, 4.5)),
            group(ellipse(48), fill(white)),
        ], p=(318, 92), s=pop(74), o=fade(74, dur_in=2)),
        layer("spark", [group(ellipse(8), fill(light))], p=(282, 62), s=pop(82, over=140), o=fade(82, dur_in=2)),
        box("box3", 200, 143, 40),
        box("box2", 248, 215, 24),
        box("box1", 152, 215, 8),
        layer("shelf", [group(path([(-150, 0), (150, 0)]), trim(draw(0, 22)), stroke(faint, 4))], p=(200, 254), o=fade(0, dur_in=4)),
    ]
    return comp("stockfolio-boxes", 400, 300, layers)


# ------------------------------------------------------------------ BillFolio
def billfolio():
    blue, blue2 = rgb("#1e49f4"), rgb("#1d77ff")
    line, line2, white = rgb("#cbd5e1"), rgb("#e2e8f0"), rgb("#ffffff")

    def text_line(name, x1, x2, y, t, color=line, w=8):
        return layer(name, [group(path([(x1, y), (x2, y)]), trim(draw(t, 12)), stroke(color, w))], o=fade(t, dur_in=1))

    layers = [
        layer("stamp-check", [group(path(CHECK), trim(draw(88, 12)), stroke(white, 5))], p=(286, 232), r=kf((0, -14, "lin"), (78, -14, "back"), (92, 0, "lin")), o=fade(86, dur_in=2)),
        layer("stamp", [group(ellipse(60), fill(blue2)), group(ellipse(72), fill(rgb("#1d77ff", 0.18)))], p=(286, 232), s=pop(76, over=118, dur=16), o=fade(76, dur_in=2)),
        text_line("total", 205, 262, 204, 56, blue, 10),
        text_line("total-label", 138, 176, 204, 52, line, 8),
        text_line("divider", 132, 268, 178, 46, line2, 2),
        text_line("line3", 138, 226, 148, 34),
        text_line("line2", 138, 262, 126, 26),
        text_line("line1", 138, 250, 104, 18),
        layer("paper", [
            group(rect(40, 10, 5, (242, 74)), fill(line2)),
            group(rect(56, 12, 6, (166, 74)), fill(blue)),
            group(rect(170, 220, 14, (200, 150)), fill(white), stroke(line2, 2)),
        ], p=(200, 150), a=(200, 150), s=kf((0, [92, 92, 100], "lin"), (2, [92, 92, 100], "out"), (16, [100, 100, 100], "lin")), o=fade(2, dur_in=8)),
        layer("shadow", [group(ellipse(150), fill(rgb("#1e49f4", 0.07)))], p=(200, 268), s=st([100, 14, 100]), o=fade(2, dur_in=8)),
    ]
    return comp("billfolio-invoice", 400, 300, layers)


# ------------------------------------------------------------------ RentFolio
def rentfolio():
    gold, ink, cell, white, linec = rgb("#c5a880"), rgb("#1a1a1a"), rgb("#f1ece3"), rgb("#ffffff"), rgb("#e8e1d5")
    cols = [128, 164, 200, 236, 272]
    rows = [140, 174, 208]
    layers = []

    # the picked date: ring travels over a few days, then the chosen one fills gold and gets a check
    target = (cols[3], rows[1])
    route = [(cols[0], rows[0]), (cols[2], rows[0]), (cols[1], rows[1]), target]
    pk = [(0, list(route[0]) + [0], "lin"), (40, list(route[0]) + [0], "inout")]
    t = 40
    for pnt in route[1:]:
        pk.append((t + 14, list(pnt) + [0], "inout"))
        pk.append((t + 22, list(pnt) + [0], "inout"))
        t += 22
    pk[-1] = (pk[-1][0], pk[-1][1], "lin")
    layers.append(layer("pick-check", [group(path([(-6, 1), (-2, 5), (7, -4)]), trim(draw(116, 10)), stroke(white, 3.5))], p=target, o=fade(114, dur_in=2)))
    layers.append(layer("pick-fill", [group(rect(26, 22, 6), fill(gold))], p=target, s=pop(106, over=120, dur=12), o=fade(106, dur_in=2)))
    layers.append(layer("ring", [group(ellipse(36), stroke(gold, 3))], p={"a": 1, "k": kf(*pk)["k"]}, s=pop(34, dur=10), o=fade(34, dur_in=4)))

    k = 0
    for r in rows:
        for c in cols:
            layers.append(layer(f"day{k}", [group(rect(26, 22, 6), fill(cell))], p=(c, r), s=pop(14 + k * 1.4, over=108, dur=10), o=fade(14 + k * 1.4, dur_in=3)))
            k += 1

    layers += [
        layer("rings", [group(ellipse(10, (160, 70)), fill(ink)), group(ellipse(10, (240, 70)), fill(ink))], o=fade(4, dur_in=8)),
        layer("card", [
            group(rect(220, 18, 0, (200, 102)), fill(gold)),
            group(rect(220, 44, 16, (200, 88)), fill(gold)),
            group(rect(220, 190, 16, (200, 160)), fill(white), stroke(linec, 2)),
        ], p=(200, 160), a=(200, 160), s=kf((0, [94, 94, 100], "lin"), (0, [94, 94, 100], "out"), (14, [100, 100, 100], "lin")), o=fade(0, dur_in=8)),
        layer("shadow", [group(ellipse(170), fill(rgb("#89693e", 0.08)))], p=(200, 262), s=st([100, 12, 100]), o=fade(0, dur_in=8)),
    ]
    return comp("rentfolio-calendar", 400, 300, layers)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name, fn in [("stockfolio-boxes", stockfolio), ("billfolio-invoice", billfolio), ("rentfolio-calendar", rentfolio)]:
        data = fn()
        with open(os.path.join(OUT, name + ".json"), "w") as f:
            json.dump(data, f, separators=(",", ":"))
        print(name, os.path.getsize(os.path.join(OUT, name + ".json")), "bytes")
