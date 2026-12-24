#!/usr/bin/env python3
"""LovePoke MASTER gold overlay (OSIMO reference 24 Dec 2026).

Thin polished gold frame, anime art to the gold edge, title directly over the art,
dark maroon translucent Ability / attack / top-right inset panels with thin gold
outlines, dark stats bar, slanted white message box, LovePoke bottom-left.
The top-right inset uses exactly the Ability panel style (OSIMO: "update the pill on
the top right to match exactly the one below where the 'Our Love Story' is").

  python3 build_master_gold.py
"""
import json, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from build_overlays import (Layer, W, H, R, S, s, gradient, frame_ring, rounded_mask, card_mask,
                            heart_energy, dark_energy, colourless_energy, small_heart_token,
                            love_star_badge, label_text, zone, font, OUT, ROOT, sparkle_pts)

GOLD_T = 22          # gold frame thickness
INNER_R = 26         # rounded inner art window corners
PANEL_R = 15         # Ability / attack / inset corner radius
GOLD_LINE = (244, 214, 150, 235)
MAROON = (78, 24, 36, 150)
PINK_TITLE = (240, 120, 140)
PX0, PX1 = 34, W - 34  # panel left/right

# panel geometry
AB = (PX0, 629, PX1, 745)
AT = (PX0, 755, PX1, 872)
INSET = (362, 98, 606, 180)


def _edge_distance():
    """Approx distance (card px) inward from the rounded card edge."""
    yy, xx = np.mgrid[0:s(H), 0:s(W)].astype(np.float32)
    xx /= S; yy /= S
    r = R
    dx = np.maximum(np.maximum(r - xx, xx - (W - r)), 0)
    dy = np.maximum(np.maximum(r - yy, yy - (H - r)), 0)
    corner = np.hypot(dx, dy)
    straight = np.minimum(np.minimum(xx, W - xx), np.minimum(yy, H - yy))
    in_corner = (dx > 0) & (dy > 0)
    return np.where(in_corner, r - corner, straight)


def _diag_t():
    """0..1 diagonal coordinate (top-left -> bottom-right) on the supersampled canvas."""
    yy, xx = np.mgrid[0:s(H), 0:s(W)].astype(np.float32)
    return (xx / s(W) * 0.55 + yy / s(H) * 0.45)


def _stops(stops, t):
    out = np.zeros(t.shape + (len(stops[0][1]),), np.float32)
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        m = (t >= t0) & (t <= t1)
        u = np.clip((t - t0) / max(1e-6, t1 - t0), 0, 1)[m][:, None]
        out[m] = np.array(c0, np.float32) * (1 - u) + np.array(c1, np.float32) * u
    return out


def gold_frame(L):
    """v2 (OSIMO 24 Dec 2026): semi-transparent polished gold, so the art underneath shows
    through the band, with a glossy diagonal highlight and crisp thin bevel lines."""
    outer = card_mask()
    inner = rounded_mask((s(W), s(H)), (s(GOLD_T), s(GOLD_T), s(W - GOLD_T) - 1, s(H - GOLD_T) - 1), s(INNER_R))
    ring = ImageChops.subtract(outer, inner)
    t = _diag_t()
    # gold tint + alpha across the diagonal: glossy pale highlight band upper-left/centre,
    # deeper amber toward the lower right (as in the reference photo)
    stops = [(0.00, (214, 152, 48, 164)), (0.18, (230, 170, 62, 156)), (0.32, (255, 222, 130, 136)),
             (0.45, (228, 170, 64, 156)), (0.62, (196, 134, 36, 170)), (0.80, (224, 162, 54, 160)),
             (1.00, (186, 124, 30, 176))]
    arr = _stops(stops, t)
    g = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")
    g.putalpha(ImageChops.multiply(g.getchannel("A"), ring))
    L.im.alpha_composite(g)
    # bevel shading across the band width: slightly deeper gold at the outer rim,
    # a soft glossy sheen mid-band, deeper again toward the inner edge
    dist = _edge_distance()
    prof = [(0.0, (120, 80, 20, 45)), (0.10, (255, 244, 190, 35)), (0.22, (255, 246, 200, 45)),
            (0.45, (255, 240, 180, 15)), (0.70, (160, 110, 30, 8)), (0.88, (120, 78, 18, 35)),
            (1.0, (100, 64, 14, 50))]
    u = np.clip(dist / GOLD_T, 0, 1)
    sh = Image.fromarray(np.clip(_stops(prof, u), 0, 255).astype(np.uint8), "RGBA")
    sh.putalpha(ImageChops.multiply(sh.getchannel("A"), ring))
    L.im.alpha_composite(sh)
    # crisp thin edge lines
    L.rrect((0.75, 0.75, W - 1.25, H - 1.25), R - 0.5, outline=(132, 88, 22, 245), width=1.8)   # outer dark rim
    L.rrect((2.5, 2.5, W - 3, H - 3), R - 2.5, outline=(255, 240, 176, 235), width=1.4)          # outer glossy bevel
    L.rrect((GOLD_T - 4.5, GOLD_T - 4.5, W - GOLD_T + 3.5, H - GOLD_T + 3.5), INNER_R + 4, outline=(255, 244, 196, 250), width=1.8)  # inner bright bevel
    L.rrect((GOLD_T - 2.5, GOLD_T - 2.5, W - GOLD_T + 2, H - GOLD_T + 2), INNER_R + 2, outline=(176, 124, 40, 200), width=1)
    L.rrect((GOLD_T - 0.75, GOLD_T - 0.75, W - GOLD_T + 0.25, H - GOLD_T + 0.25), INNER_R + 0.5, outline=(104, 66, 16, 240), width=1.4)  # inner edge
    # tiny sparkles / glitter flecks in the gold
    rnd = random.Random(5)
    sp = Layer()
    for _ in range(40):
        side = rnd.randrange(4)
        if side == 0:
            cx, cy = rnd.uniform(30, W - 30), rnd.uniform(5, GOLD_T - 6)
        elif side == 1:
            cx, cy = rnd.uniform(30, W - 30), rnd.uniform(H - GOLD_T + 6, H - 5)
        elif side == 2:
            cx, cy = rnd.uniform(5, GOLD_T - 6), rnd.uniform(30, H - 30)
        else:
            cx, cy = rnd.uniform(W - GOLD_T + 6, W - 5), rnd.uniform(30, H - 30)
        sp.sparkle(cx, cy, rnd.uniform(1.2, 3.0), (255, 250, 225, rnd.randint(110, 200)))
    sp.im.putalpha(ImageChops.multiply(sp.im.getchannel("A"), ring))
    L.im.alpha_composite(sp.im)


def maroon_panel(L, box, r=PANEL_R):
    L.shadow(lambda t: t.rrect(box, r, fill=(0, 0, 0, 255)), blur=5, alpha=80, offset=(0, 2))
    L.rrect(box, r, fill=MAROON)
    # subtle lighter maroon sheen across the top
    x0, y0, x1, y1 = box
    g = gradient((s(x1 - x0), s(y1 - y0)), (150, 60, 75, 40), (40, 10, 20, 30))
    m = rounded_mask((s(W), s(H)), (s(x0), s(y0), s(x1), s(y1)), s(r))
    L.paste_grad(box, g, m)
    L.rrect(box, r, outline=GOLD_LINE, width=2)


def art_sparkles(L):
    rnd = random.Random(9)
    for _ in range(34):
        cx, cy = rnd.uniform(40, W - 40), rnd.uniform(120, 610)
        r = rnd.uniform(3, 9)
        L.sparkle(cx, cy, r, (255, 255, 255, rnd.randint(110, 190)))


def master():
    L = Layer()
    gold_frame(L)
    art_sparkles(L)
    # top-right inset: same style as the Ability panel
    maroon_panel(L, INSET)
    # ability panel
    maroon_panel(L, AB)
    L.rrect((46, 638, 160, 674), 18, fill=(196, 26, 46, 245), outline=(255, 255, 255, 255), width=2)
    label_text(L, (103, 656), "Ability", font("poppins_bold", 20), (255, 255, 255, 255), anchor="mm")
    # attack panel
    maroon_panel(L, AT)
    for i in range(4):
        small_heart_token(L, 60 + i * 29, 783, 12.5)
    # stats bar
    L.rrect((PX0, 880, PX1, 914), 17, fill=(24, 20, 24, 230), outline=GOLD_LINE, width=1.5)
    label_text(L, (48, 897), "weakness", font("lato_bold", 15), (240, 240, 245, 255))
    heart_energy(L, 126, 897, 11.5)
    label_text(L, (141, 897), "x2", font("lato_bold", 15), (240, 240, 245, 255))
    label_text(L, (190, 897), "resistance", font("lato_bold", 15), (240, 240, 245, 255))
    dark_energy(L, 274, 897, 11.5)
    label_text(L, (289, 897), "-30", font("lato_bold", 15), (240, 240, 245, 255))
    label_text(L, (338, 897), "retreat", font("lato_bold", 15), (240, 240, 245, 255))
    for i in range(4):
        colourless_energy(L, 400 + i * 26, 897, 11.5)
    # bottom: LovePoke + slanted white message box
    love_star_badge(L, 58, 956, 22)
    label_text(L, (88, 957), "LovePoke", font("fredoka", 26, 600), (255, 255, 255, 255), stroke=2, stroke_fill=(30, 40, 80, 255))
    msg = [(306, 926), (PX1, 926), (PX1 - 16, 988), (288, 988)]
    L.shadow(lambda t: t.poly(msg, fill=(0, 0, 0, 255)), blur=5, alpha=90)
    L.poly(msg, fill=(246, 242, 240, 235), outline=(214, 184, 130, 255), width=1.5)

    label_text(L, (452, 58), "HP", font("fredoka", 22, 600), (20, 20, 22, 255), anchor="lm", stroke=2, stroke_fill=(255, 255, 255, 255))
    heart_energy(L, 584, 58, 22, ring=(225, 225, 230, 255), ring2=(120, 120, 130, 255))

    zones = {
        "title": zone((46, 32, 420, 86), "fredoka", 44, (18, 18, 20), "left", stroke=(255, 255, 255), stroke_w=3.5, weight=700, role="card name / couple title"),
        "hp_label": {"static": "HP"},
        "hp": zone((482, 32, 558, 86), "fredoka", 42, (18, 18, 20), "center", stroke=(255, 255, 255), stroke_w=3.5, weight=700, role="HP number, usually the year"),
        "inset_line1": zone((374, 104, 594, 138), "poppins_semibold", 18, (255, 255, 255), "center", shadow=(0, 0, 30, 200), role="top-right personal line 1 (Ability body-text style)"),
        "inset_line2": zone((374, 138, 594, 174), "fredoka", 24, PINK_TITLE, "center", stroke=(255, 255, 255), stroke_w=2, weight=650, role="top-right personal line 2 (Ability title style: pink with white outline)"),
        "ability_title": zone((172, 634, PX1 - 12, 678), "fredoka", 32, PINK_TITLE, "left", stroke=(255, 255, 255), stroke_w=2.5, weight=650, role="ability name"),
        "ability_text": zone((46, 682, PX1 - 12, 740), "poppins_semibold", 18, (255, 255, 255), "left", "top", shadow=(0, 0, 30, 200), max_lines=2, role="ability text"),
        "attack_title": zone((172, 760, PX1 - 12, 804), "fredoka", 34, (255, 255, 255), "left", stroke=(15, 15, 18), stroke_w=3, weight=650, role="attack name (white with black outline, as in the reference)"),
        "attack_text": zone((46, 808, PX1 - 12, 866), "poppins_semibold", 18, (255, 255, 255), "left", "top", shadow=(0, 0, 30, 200), max_lines=2, role="attack text"),
        "message": zone((318, 930, PX1 - 26, 984), "lato_bold", 19, (40, 40, 48), "center", max_lines=2, role="bottom-right message"),
    }
    return L.finish(), zones


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    im, zones = master()
    p = os.path.join(OUT, "overlay_master_gold.png")
    im.save(p, dpi=(300, 300))
    meta = {"style": "master_gold", "overlay": os.path.relpath(p, ROOT), "card_size": [W, H], "dpi": 300,
            "corner_radius": R, "border_thickness": GOLD_T, "art_window_corner_radius": INNER_R,
            "panel_corner_radius": PANEL_R, "panel_fill_rgba": list(MAROON), "panel_outline_rgba": list(GOLD_LINE),
            "note": "Boxes are [x0, y0, x1, y1] in card pixels. Text is auto-shrunk to fit and wrapped to max_lines. "
                    "Top-right inset uses the Ability panel style (dark maroon translucent, thin gold outline).",
            "zones": zones}
    with open(os.path.join(OUT, "overlay_master_gold_zones.json"), "w") as f:
        json.dump(meta, f, indent=2)
    print(p, im.size, im.mode)
