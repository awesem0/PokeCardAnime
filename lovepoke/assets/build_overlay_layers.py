#!/usr/bin/env python3
"""Split overlay_master_gold.png into border, panel and chrome layers, then recolour.

The live preview draws these PNGs in a fixed order so Android Chrome never has to
recolour pixels at runtime.
"""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "overlay_master_gold.png")
OUT = os.path.join(HERE, "layers")
W, H = 637, 1015

def gloss_stops(rgb):
    dark = tuple(max(0, int(c * 0.62)) for c in rgb)
    light = tuple(min(255, int(c * 1.18 + 28)) for c in rgb)
    return [dark, light, dark]

# Single-colour borders from PokéLove, adapted to the translucent glossy frame.
# Gold keeps the approved master-gold frame unchanged.
SOLID = {
    "yellow": (247, 221, 79),
    "navy-blue": (2, 6, 99),
    "red": (255, 0, 0),
    "white": (249, 249, 249),
    "orange": (248, 165, 2),
    "baby-blue": (80, 227, 254),
    "black": (28, 28, 32),
    "burgundy": (120, 10, 43),
    "dark-green": (8, 94, 51),
    "grey": (199, 199, 199),
    "light-green": (162, 199, 129),
    "mustard": (129, 80, 38),
    "pink": (247, 108, 157),
    "purple": (112, 57, 203),
    "turquoise": (1, 115, 114),
    "dark": (70, 70, 76),
    "lavender": (212, 187, 245),
    "peach": (254, 197, 142),
    "forest": (80, 149, 84),
}
BORDERS = {"gold": None}
for _id, _rgb in SOLID.items():
    BORDERS[_id] = gloss_stops(_rgb)
for _id in [
    "nightfall", "orange-yellow", "sunrise", "wake-up", "silver-burgundy",
    "peach-indigo", "lavender-teal", "coral-green", "ice-rust", "gold-purple",
    "pink-teal", "pale-navy", "lagoon",
    "rose-gold", "ruby-blush", "lilac-silver",
]:
    BORDERS[_id] = "two"
TWO_TONE = {
    "nightfall": [(247, 96, 146), (120, 51, 193)],
    "orange-yellow": [(250, 225, 10), (254, 127, 30)],
    "sunrise": [(243, 195, 67), (98, 15, 25)],
    "wake-up": [(141, 219, 255), (1, 38, 91)],
    "silver-burgundy": [(218, 218, 218), (77, 15, 28)],
    "peach-indigo": [(255, 186, 150), (52, 43, 126)],
    "lavender-teal": [(208, 180, 241), (1, 99, 112)],
    "coral-green": [(254, 121, 106), (23, 84, 43)],
    "ice-rust": [(143, 227, 253), (155, 48, 6)],
    "gold-purple": [(238, 189, 87), (53, 24, 78)],
    "pink-teal": [(252, 163, 183), (1, 74, 81)],
    "pale-navy": [(251, 231, 158), (6, 40, 101)],
    "lagoon": [(118, 234, 169), (3, 107, 110)],
    "rose-gold": [(232, 140, 158), (212, 160, 74)],
    "ruby-blush": [(140, 16, 42), (255, 196, 204)],
    "lilac-silver": [(196, 164, 232), (214, 218, 224)],
}
GRADIENTS = {}
PANELS = {
    "maroon": (78, 24, 36),
    "navy": (18, 32, 72),
    "plum": (72, 28, 78),
    "forest": (18, 58, 40),
    "charcoal": (32, 32, 36),
    "rose": (110, 36, 58),
    "teal": (16, 64, 68),
    "wine": (88, 18, 32),
}
PANEL_BOXES = [(362, 98, 606, 180), (34, 629, 603, 745), (34, 755, 603, 872)]


def edge_distance(x, y):
    r = 38
    dx = max(r - x, x - (W - r), 0)
    dy = max(r - y, y - (H - r), 0)
    if dx > 0 and dy > 0:
        return r - (dx * dx + dy * dy) ** 0.5
    return min(x, W - x, y, H - y)


def in_panel(x, y):
    return any(b[0] <= x <= b[2] and b[1] <= y <= b[3] for b in PANEL_BOXES)


def sample_stops(stops, t):
    t = max(0.0, min(1.0, t))
    scaled = t * (len(stops) - 1)
    i = min(len(stops) - 2, int(scaled))
    u = scaled - i
    a, b = stops[i], stops[i + 1]
    return tuple(a[k] + (b[k] - a[k]) * u for k in range(3))


def recolor_metal(r, g, b, x, y, border_id):
    lum = (0.3 * r + 0.5 * g + 0.2 * b) / 255
    if BORDERS[border_id] == "grad":
        t = (x / W) * 0.55 + (y / H) * 0.45
        col = sample_stops(GRADIENTS[border_id], t)
    elif BORDERS[border_id] == "two":
        col = sample_stops(TWO_TONE[border_id], y / max(1, H - 1))
    else:
        col = sample_stops(BORDERS[border_id], 1 - lum)
    shine = 0.55 + lum * 0.7
    return tuple(max(0, min(255, int(c * shine))) for c in col)


def main():
    os.makedirs(OUT, exist_ok=True)
    src = Image.open(SRC).convert("RGBA")
    px = src.load()
    border = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    panel = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    chrome = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bp, pp, cp = border.load(), panel.load(), chrome.load()

    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if a < 1:
                continue
            goldish = r > 90 and r >= g and g > b and (r - b) > 30
            if edge_distance(x + 0.5, y + 0.5) <= 28 and goldish:
                bp[x, y] = (r, g, b, a)
            elif in_panel(x, y):
                maroonish = r > g and r > b and r < 170 and g < 90 and a < 230
                gold_line = r > 180 and g > 150 and b < 190 and a > 160
                if maroonish or gold_line:
                    pp[x, y] = (r, g, b, a)
                else:
                    cp[x, y] = (r, g, b, a)
            else:
                cp[x, y] = (r, g, b, a)

    chrome.save(os.path.join(OUT, "chrome.png"), dpi=(300, 300))

    for border_id in BORDERS:
        layer = border.copy()
        if border_id != "gold":
            lp = layer.load()
            for y in range(H):
                for x in range(W):
                    r, g, b, a = lp[x, y]
                    if a < 1:
                        continue
                    nr, ng, nb = recolor_metal(r, g, b, x, y, border_id)
                    lp[x, y] = (nr, ng, nb, a)
        layer.save(os.path.join(OUT, f"border_{border_id}.png"), dpi=(300, 300))

    for panel_id, fill in PANELS.items():
        layer = panel.copy()
        if panel_id != "maroon":
            lp = layer.load()
            for y in range(H):
                for x in range(W):
                    r, g, b, a = lp[x, y]
                    if a < 1:
                        continue
                    maroonish = r > g and r > b and r < 170 and g < 90 and a < 230
                    if maroonish:
                        lum = (r + g + b) / 3 / 50
                        lp[x, y] = (
                            max(0, min(255, int(fill[0] * (0.75 + lum * 0.4)))),
                            max(0, min(255, int(fill[1] * (0.75 + lum * 0.4)))),
                            max(0, min(255, int(fill[2] * (0.75 + lum * 0.4)))),
                            a,
                        )
        layer.save(os.path.join(OUT, f"panel_{panel_id}.png"), dpi=(300, 300))

    # Default composite should match the approved overlay closely.
    comp = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    comp.alpha_composite(Image.open(os.path.join(OUT, "border_gold.png")))
    comp.alpha_composite(Image.open(os.path.join(OUT, "panel_maroon.png")))
    comp.alpha_composite(chrome)
    diff = 0
    sp, cpix = src.load(), comp.load()
    for y in range(H):
        for x in range(W):
            if sp[x, y] != cpix[x, y]:
                diff += 1
    print("wrote", OUT, "mismatched pixels", diff)


if __name__ == "__main__":
    main()
