#!/usr/bin/env python3
"""LovePoke anime couple overlay templates (PokéLove anime overlay product, 24 Dec 2026).

Builds 4 transparent overlay PNGs at the existing PokéLove card size 637x1015 px
(rounded corners r=38, transparent outside, like output/<couple>/front_card.png),
plus a JSON of text-zone coordinates for each.

  python3 build_overlays.py            # all four
  python3 build_overlays.py classic    # one

Original designs inspired by the LovePoke "VMAX" couple card. No Pokémon logos,
wordmark, Pokéball or copyright line; branded "LovePoke".
"""
import json, math, os, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "overlays")
W, H, R = 637, 1015, 38
S = 3  # supersampling

G = "/usr/share/fonts/truetype/sand-box/google/"
FONTS = {
    "fredoka": G + "Fredoka/Fredoka-VariableFont_wdth,wght.ttf",
    "baloo": G + "Baloo 2/Baloo2-VariableFont_wght.ttf",
    "poppins_bold": G + "Poppins/Poppins-Bold.ttf",
    "poppins_semibold": G + "Poppins/Poppins-SemiBold.ttf",
    "poppins_black": G + "Poppins/Poppins-Black.ttf",
    "nunito": G + "Nunito/Nunito-VariableFont_wght.ttf",
    "lato_bold": G + "Lato/Lato-Bold.ttf",
    "lato": G + "Lato/Lato-Regular.ttf",
    "greatvibes": G + "Great Vibes/GreatVibes-Regular.ttf",
    "dancing": G + "Dancing Script/DancingScript-VariableFont_wght.ttf",
    "pacifico": G + "Pacifico/Pacifico-Regular.ttf",
    "caveat": G + "Caveat/Caveat-VariableFont_wght.ttf",
}


def font(name, size, weight=None):
    """Static overlay labels are drawn on the supersampled canvas, so scale by S."""
    f = ImageFont.truetype(FONTS[name], int(round(size * S)))
    if weight is not None:
        try:
            f.set_variation_by_axes([weight])
        except Exception:
            pass
    return f


def s(v):
    return v * S


# ---------------------------------------------------------------- shapes
def heart_pts(cx, cy, w, h, n=120):
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        x = 16 * math.sin(t) ** 3
        y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
        pts.append((cx + x / 32 * w, cy + y / 30 * h))
    return pts


def star_pts(cx, cy, r_out, r_in, n=5, rot=-math.pi / 2):
    pts = []
    for i in range(n * 2):
        r = r_out if i % 2 == 0 else r_in
        a = rot + math.pi * i / n
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def sparkle_pts(cx, cy, r, pinch=0.28):
    p = r * pinch
    return [(cx, cy - r), (cx + p, cy - p), (cx + r, cy), (cx + p, cy + p),
            (cx, cy + r), (cx - p, cy + p), (cx - r, cy), (cx - p, cy - p)]


def snowflake(d, cx, cy, r, col, wd):
    for k in range(6):
        a = math.pi * k / 3
        x2, y2 = cx + r * math.cos(a), cy + r * math.sin(a)
        d.line([(cx, cy), (x2, y2)], fill=col, width=wd)
        for f in (0.55, 0.8):
            bx, by = cx + r * f * math.cos(a), cy + r * f * math.sin(a)
            for da in (math.pi / 4, -math.pi / 4):
                d.line([(bx, by), (bx + r * 0.28 * math.cos(a + da), by + r * 0.28 * math.sin(a + da))], fill=col, width=max(1, wd - 1))


def gradient(size, c1, c2, horizontal=False, stops=None):
    w, h = size
    img = Image.new("RGBA", size)
    d = ImageDraw.Draw(img)
    n = w if horizontal else h
    for i in range(n):
        t = i / max(1, n - 1)
        if stops:
            for (t0, ca), (t1, cb) in zip(stops, stops[1:]):
                if t0 <= t <= t1:
                    u = (t - t0) / max(1e-6, t1 - t0)
                    col = tuple(int(ca[k] + (cb[k] - ca[k]) * u) for k in range(4))
                    break
        else:
            col = tuple(int(c1[k] + (c2[k] - c1[k]) * t) for k in range(4))
        if horizontal:
            d.line([(i, 0), (i, h)], fill=col)
        else:
            d.line([(0, i), (w, i)], fill=col)
    return img


def rounded_mask(size, box, radius):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle(box, radius=radius, fill=255)
    return m


def card_mask():
    return rounded_mask((s(W), s(H)), (0, 0, s(W) - 1, s(H) - 1), s(R))


class Layer:
    """Supersampled RGBA drawing helper; all coords in final card pixels."""

    def __init__(self):
        self.im = Image.new("RGBA", (s(W), s(H)), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def rrect(self, box, r, fill=None, outline=None, width=1):
        x0, y0, x1, y1 = [s(v) for v in box]
        self.d.rounded_rectangle((x0, y0, x1, y1), radius=s(r), fill=fill, outline=outline, width=max(1, int(s(width))))

    def rect(self, box, fill):
        self.d.rectangle([s(v) for v in box], fill=fill)

    def poly(self, pts, fill=None, outline=None, width=1):
        self.d.polygon([(s(x), s(y)) for x, y in pts], fill=fill, outline=outline, width=max(1, int(s(width))))

    def heart(self, cx, cy, w, h, fill=None, outline=None, width=1):
        self.poly(heart_pts(cx, cy, w, h), fill, outline, width)

    def star(self, cx, cy, ro, ri, fill=None, outline=None, width=1, n=5):
        self.poly(star_pts(cx, cy, ro, ri, n), fill, outline, width)

    def sparkle(self, cx, cy, r, fill):
        self.poly(sparkle_pts(cx, cy, r), fill)

    def ellipse(self, box, fill=None, outline=None, width=1):
        self.d.ellipse([s(v) for v in box], fill=fill, outline=outline, width=max(1, int(s(width))))

    def line(self, pts, fill, width=1):
        self.d.line([(s(x), s(y)) for x, y in pts], fill=fill, width=max(1, int(s(width))))

    def paste_grad(self, box, grad, mask=None):
        x0, y0, x1, y1 = [int(s(v)) for v in box]
        g = grad.resize((x1 - x0, y1 - y0))
        if mask is not None:
            a = g.getchannel("A")
            g.putalpha(ImageChops.multiply(a, mask.crop((x0, y0, x1, y1))))
        self.im.alpha_composite(g, (x0, y0))

    def shadow(self, draw_fn, blur=6, alpha=110, offset=(0, 3)):
        tmp = Layer()
        draw_fn(tmp)
        a = tmp.im.getchannel("A").point(lambda v: v * alpha // 255)
        sh = Image.new("RGBA", tmp.im.size, (0, 0, 0, 0))
        sh.putalpha(a)
        sh = sh.filter(ImageFilter.GaussianBlur(s(blur)))
        self.im.alpha_composite(sh, (int(s(offset[0])), int(s(offset[1]))))

    def finish(self):
        im = self.im
        m = card_mask()
        im.putalpha(ImageChops.multiply(im.getchannel("A"), m))
        return im.resize((W, H), Image.LANCZOS)



# ---------------------------------------------------------------- v2 thick silver border with embossed hearts
B2 = BORDER_V2 = 30  # silver frame band thickness (px); v1 was 16 (classic) / 12 (minimal)


def _perimeter_points(inset, spacing):
    """Points along a rounded-rect path inset from the card edge, evenly spaced."""
    x0, y0, x1, y1 = inset, inset, W - inset, H - inset
    r = max(2, R - inset)
    segs = []
    segs.append(("line", (x0 + r, y0, x1 - r, y0)))
    segs.append(("arc", (x1 - r, y0 + r, r, -math.pi / 2, 0)))
    segs.append(("line", (x1, y0 + r, x1, y1 - r)))
    segs.append(("arc", (x1 - r, y1 - r, r, 0, math.pi / 2)))
    segs.append(("line", (x1 - r, y1, x0 + r, y1)))
    segs.append(("arc", (x0 + r, y1 - r, r, math.pi / 2, math.pi)))
    segs.append(("line", (x0, y1 - r, x0, y0 + r)))
    segs.append(("arc", (x0 + r, y0 + r, r, math.pi, 1.5 * math.pi)))
    lens = []
    for kind, dta in segs:
        if kind == "line":
            lens.append(math.hypot(dta[2] - dta[0], dta[3] - dta[1]))
        else:
            lens.append(dta[2] * math.pi / 2)
    total = sum(lens)
    n = max(1, int(round(total / spacing)))
    step = total / n
    pts = []
    for i in range(n):
        dist = (i + 0.5) * step
        for (kind, dta), ln in zip(segs, lens):
            if dist <= ln:
                u = dist / ln if ln else 0
                if kind == "line":
                    pts.append((dta[0] + (dta[2] - dta[0]) * u, dta[1] + (dta[3] - dta[1]) * u))
                else:
                    a = dta[3] + (dta[4] - dta[3]) * u
                    pts.append((dta[0] + dta[2] * math.cos(a), dta[1] + dta[2] * math.sin(a)))
                break
            dist -= ln
    return pts


IR0, IR1 = 352, 604  # v3: top inset moved to upper right, clear of the heads
INNER_R_V3 = 26  # v3: rounded corners of the inner art window


def _rot_heart(cx, cy, w, h, deg):
    a = math.radians(deg)
    out = []
    for x, y in heart_pts(cx, cy, w, h, n=60):
        dx, dy = x - cx, y - cy
        out.append((cx + dx * math.cos(a) - dy * math.sin(a), cy + dx * math.sin(a) + dy * math.cos(a)))
    return out


def silver_heart_border(L, thick=BORDER_V2, seed=24, count=520, inner_r=INNER_R_V3):
    """v3: thick silver band that looks like a border mask laid over a photo of scattered
    silver hearts: random positions, sizes, rotations and slight overlaps, some cropped by
    the band edges. Inner art window corners are rounded (inner_r)."""
    silver = [(0.0, (214, 217, 224, 255)), (0.15, (238, 240, 244, 255)), (0.3, (196, 200, 210, 255)),
              (0.5, (232, 234, 239, 255)), (0.68, (188, 193, 204, 255)), (0.85, (240, 242, 245, 255)),
              (1.0, (206, 210, 218, 255))]
    frame_ring(L, 0, thick, silver)
    L.rrect((1, 1, W - 2, H - 2), R, outline=(140, 145, 158, 255), width=2)
    L.rrect((4, 4, W - 5, H - 5), R - 4, outline=(250, 250, 252, 170), width=1.5)
    # scattered embossed hearts over the whole card, then masked to the band
    rnd = random.Random(seed)
    hearts, shadow, light = Layer(), Layer(), Layer()
    placed = []
    tries = 0
    while len(placed) < count and tries < count * 30:
        tries += 1
        cx, cy = rnd.uniform(-14, W + 14), rnd.uniform(-14, H + 14)
        # only bother with hearts that can touch the band (with margin for cropping)
        if thick + 16 < cx < W - thick - 16 and thick + 16 < cy < H - thick - 16:
            continue
        w = rnd.uniform(11, 34)
        # allow overlaps but avoid identical stacking
        if any(abs(cx - px) < 5 and abs(cy - py) < 5 for px, py, _ in placed):
            continue
        placed.append((cx, cy, w))
        deg = rnd.uniform(0, 360)
        tone = rnd.randint(-10, 10)
        hearts.poly(_rot_heart(cx, cy, w, w * 0.95, deg), fill=(170 + tone, 175 + tone, 186 + tone, rnd.randint(120, 165)))
        shadow.poly(_rot_heart(cx + 1.0, cy + 1.1, w, w * 0.95, deg), fill=(116, 121, 134, 105))
        light.poly(_rot_heart(cx - 1.0, cy - 1.1, w, w * 0.95, deg), fill=(255, 255, 255, 170))
    inner_i = thick - 1
    inner = rounded_mask((s(W), s(H)), (s(inner_i), s(inner_i), s(W - inner_i) - 1, s(H - inner_i) - 1), s(inner_r))
    band = ImageChops.subtract(card_mask(), inner)
    for lay in (shadow, light, hearts):
        im = lay.im
        im.putalpha(ImageChops.multiply(im.getchannel("A"), band))
        L.im.alpha_composite(im)
    # inner edge lines follow the rounded art window
    L.rrect((thick - 2, thick - 2, W - thick + 1, H - thick + 1), inner_r + 1, outline=(255, 255, 255, 235), width=2)
    L.rrect((thick, thick, W - thick - 1, H - thick - 1), inner_r, outline=(150, 155, 168, 220), width=1.5)


# ---------------------------------------------------------------- shared pieces
def frame_ring(L, inset, thick, colors, radius=R):
    """Metallic/gradient ring around the card edge."""
    outer = rounded_mask((s(W), s(H)), (s(inset), s(inset), s(W - inset) - 1, s(H - inset) - 1), s(radius - inset))
    inner_i = inset + thick
    inner = rounded_mask((s(W), s(H)), (s(inner_i), s(inner_i), s(W - inner_i) - 1, s(H - inner_i) - 1), s(max(4, radius - inner_i)))
    ring = ImageChops.subtract(outer, inner)
    grad = gradient((s(W), s(H)), None, None, stops=colors)
    grad.putalpha(ImageChops.multiply(grad.getchannel("A"), ring))
    L.im.alpha_composite(grad)


def holo_stars(L, seed, count, area, colors, rmin=5, rmax=14, alpha=120):
    rnd = random.Random(seed)
    x0, y0, x1, y1 = area
    for _ in range(count):
        cx, cy = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        r = rnd.uniform(rmin, rmax)
        c = rnd.choice(colors)
        L.sparkle(cx, cy, r, c + (alpha,))
        if rnd.random() < 0.4:
            L.sparkle(cx + r * 0.9, cy + r * 0.8, r * 0.35, c + (alpha,))


def heart_energy(L, cx, cy, r, ring=(200, 205, 215, 255), ring2=(120, 125, 140, 255)):
    L.ellipse((cx - r, cy - r, cx + r, cy + r), fill=ring2)
    L.ellipse((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), fill=ring)
    L.ellipse((cx - r + 5, cy - r + 5, cx + r - 5, cy + r - 5), fill=(235, 60, 80, 255))
    L.heart(cx, cy + 1, r * 1.25, r * 1.2, fill=(255, 120, 140, 255))
    L.heart(cx, cy, r * 1.15, r * 1.1, fill=(255, 240, 244, 255))
    L.heart(cx, cy + 0.5, r * 0.8, r * 0.78, fill=(240, 70, 95, 255))


def dark_energy(L, cx, cy, r):
    L.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(225, 225, 230, 255))
    L.ellipse((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), fill=(40, 40, 50, 255))
    L.star(cx, cy, r * 0.62, r * 0.28, fill=(235, 235, 240, 255))


def colourless_energy(L, cx, cy, r):
    L.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(235, 235, 240, 255))
    L.ellipse((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), fill=(200, 200, 208, 255))
    L.star(cx, cy, r * 0.62, r * 0.28, fill=(255, 255, 255, 255))


def small_heart_token(L, cx, cy, r):
    L.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 255, 255, 230))
    L.ellipse((cx - r + 1.5, cy - r + 1.5, cx + r - 1.5, cy + r - 1.5), fill=(232, 70, 100, 255))
    L.heart(cx, cy + 0.5, r * 1.15, r * 1.1, fill=(255, 255, 255, 255))


def love_star_badge(L, cx, cy, r, fill=(30, 70, 150, 255), ring=(220, 225, 235, 255)):
    L.star(cx, cy, r, r * 0.5, fill=ring, n=5)
    L.star(cx, cy, r * 0.82, r * 0.41, fill=fill, n=5)
    L.heart(cx, cy + r * 0.05, r * 0.55, r * 0.5, fill=(255, 255, 255, 255))


def label_text(L, xy, text, fnt, fill, anchor="lm", stroke=0, stroke_fill=None):
    L.d.text((s(xy[0]), s(xy[1])), text, font=fnt, fill=fill, anchor=anchor,
             stroke_width=int(s(stroke)), stroke_fill=stroke_fill)


# ---------------------------------------------------------------- zones helper
def zone(box, fnt, size, fill, align="left", valign="middle", stroke=None, stroke_w=0,
         shadow=None, max_lines=1, min_size=None, weight=None, line_gap=1.15, role=""):
    z = {"box": list(box), "font": fnt, "size": size, "fill": list(fill), "align": align,
         "valign": valign, "max_lines": max_lines, "min_size": min_size or max(10, int(size * 0.55)),
         "line_gap": line_gap}
    if stroke:
        z["stroke"] = list(stroke); z["stroke_width"] = stroke_w
    if shadow:
        z["shadow"] = list(shadow)
    if weight is not None:
        z["weight"] = weight
    if role:
        z["role"] = role
    return z


# ================================================================ 1 CLASSIC
def classic():
    L = Layer()
    # silver frame with rainbow holo tint
    holo = [(0.0, (236, 238, 242, 255)), (0.18, (200, 206, 216, 255)), (0.32, (246, 220, 232, 255)),
            (0.46, (214, 232, 246, 255)), (0.6, (226, 242, 214, 255)), (0.74, (244, 236, 206, 255)),
            (0.88, (214, 210, 226, 255)), (1.0, (238, 240, 244, 255))]
    silver_heart_border(L, BORDER_V2)  # v2: thick silver band + embossed hearts
    # top banner plate (silver, translucent so art glows through)
    L.shadow(lambda t: t.poly([(B2, 31), (W - B2, 31), (W - B2, 88), (B2, 88)], fill=(0, 0, 0, 255)), blur=5, alpha=70, offset=(0, 3))
    top = gradient((s(W), s(64)), None, None, horizontal=True,
                   stops=[(0, (190, 195, 205, 215)), (0.3, (238, 240, 244, 215)), (0.6, (210, 214, 222, 215)), (1, (232, 234, 240, 215))])
    # v3: clip the banner to the rounded inner art window so its top corners are rounded
    win = rounded_mask((s(W), s(H)), (s(B2), s(B2), s(W - B2) - 1, s(H - B2) - 1), s(INNER_R_V3))
    L.paste_grad((B2, 31, W - B2, 88), top, win)
    L.line([(B2, 88), (W - B2, 88)], fill=(120, 125, 140, 220), width=2)
    # v2: yellow LOVEMAX tag removed (OSIMO 24 Dec 2026), nothing in its place
    # top inset (personal line)
    L.shadow(lambda t: t.rrect((IR0, 96, IR1, 154), 6, fill=(0, 0, 0, 255)), blur=4, alpha=80, offset=(2, 3))
    L.rrect((IR0, 96, IR1, 154), 6, fill=(236, 240, 246, 225), outline=(150, 158, 172, 255), width=2)
    L.rect((IR1 - 8, 96, IR1, 154), fill=(120, 170, 230, 230))
    # ability panel
    L.shadow(lambda t: t.rrect((38, 604, W - 38, 724), 14, fill=(0, 0, 0, 255)), blur=6, alpha=90)
    L.rrect((38, 604, W - 38, 724), 14, fill=(18, 34, 70, 150), outline=(255, 255, 255, 120), width=2)
    L.rrect((46, 610, 162, 646), 18, fill=(214, 32, 52, 245), outline=(255, 255, 255, 255), width=2)
    label_text(L, (104, 628), "Ability", font("poppins_bold", 20), (255, 255, 255, 255), anchor="mm")
    # attack panel
    L.shadow(lambda t: t.rrect((38, 732, W - 38, 858), 14, fill=(0, 0, 0, 255)), blur=6, alpha=90)
    L.rrect((38, 732, W - 38, 858), 14, fill=(18, 34, 70, 150), outline=(255, 255, 255, 120), width=2)
    for i in range(4):
        small_heart_token(L, 62 + i * 30, 762, 13)
    # weakness / resistance / retreat bar
    L.rrect((38, 866, W - 38, 902), 18, fill=(28, 30, 40, 225), outline=(210, 214, 224, 255), width=2)
    label_text(L, (50, 884), "weakness", font("lato_bold", 15), (240, 240, 245, 255))
    heart_energy(L, 130, 884, 12)
    label_text(L, (146, 884), "x2", font("lato_bold", 15), (240, 240, 245, 255))
    label_text(L, (190, 884), "resistance", font("lato_bold", 15), (240, 240, 245, 255))
    dark_energy(L, 276, 884, 12)
    label_text(L, (292, 884), "-30", font("lato_bold", 15), (240, 240, 245, 255))
    label_text(L, (342, 884), "retreat", font("lato_bold", 15), (240, 240, 245, 255))
    for i in range(3):
        colourless_energy(L, 408 + i * 27, 884, 12)
    # bottom: LovePoke + message plate
    love_star_badge(L, 62, 950, 22)
    label_text(L, (92, 950), "LovePoke", font("fredoka", 26, 600), (255, 255, 255, 255), stroke=2, stroke_fill=(30, 40, 80, 255))
    L.shadow(lambda t: t.poly([(300, 916), (W - 38, 916), (W - 52, 980), (282, 980)], fill=(0, 0, 0, 255)), blur=5, alpha=90)
    L.poly([(300, 916), (W - 38, 916), (W - 52, 980), (282, 980)], fill=(255, 255, 255, 232), outline=(170, 175, 190, 255), width=2)
    # holo sparkles over the art window
    holo_stars(L, 7, 46, (30, 160, W - 30, 600), [(255, 255, 255), (255, 220, 240), (210, 235, 255), (255, 245, 200)], 4, 11, 150)
    zones = {
        "title": zone((48, 32, 420, 86), "fredoka", 42, (25, 25, 30), "left", stroke=(255, 255, 255), stroke_w=3, weight=650, role="card name / couple title"),
        "hp_label": {"static": "HP"},
        "hp": zone((470, 32, 556, 86), "fredoka", 42, (25, 25, 30), "center", stroke=(255, 255, 255), stroke_w=3, weight=650, role="HP number, usually the year"),
        "inset_line1": zone((IR0 + 12, 100, IR1 - 16, 124), "lato_bold", 17, (40, 60, 110), "right", role="top-right personal line 1"),
        "inset_line2": zone((IR0 + 12, 125, IR1 - 16, 150), "lato_bold", 17, (200, 50, 110), "right", role="top-right personal line 2"),
        "ability_title": zone((174, 608, W - 50, 648), "fredoka", 32, (240, 110, 130), "left", stroke=(255, 255, 255), stroke_w=2, weight=650, role="ability name"),
        "ability_text": zone((40, 652, W - 40, 718), "poppins_semibold", 19, (255, 255, 255), "left", "top", shadow=(0, 0, 40, 200), max_lines=3, role="ability text"),
        "attack_title": zone((192, 740, W - 50, 784), "fredoka", 34, (20, 20, 25), "left", stroke=(255, 255, 255), stroke_w=3, weight=650, role="attack name"),
        "attack_text": zone((40, 788, W - 40, 852), "poppins_semibold", 19, (255, 255, 255), "left", "top", shadow=(0, 0, 40, 200), max_lines=3, role="attack text"),
        "message": zone((312, 920, W - 58, 976), "lato_bold", 19, (40, 40, 50), "center", max_lines=2, role="bottom-right message"),
    }
    label_text(L, (424, 60), "HP", font("fredoka", 24, 600), (30, 30, 35, 255), anchor="lm", stroke=2, stroke_fill=(255, 255, 255, 255))
    heart_energy(L, 580, 60, 23)
    return L.finish(), zones


# ================================================================ 2 GOLD ANNIVERSARY
def gold():
    L = Layer()
    golds = [(0.0, (120, 84, 20, 255)), (0.12, (212, 168, 70, 255)), (0.25, (255, 236, 160, 255)),
             (0.4, (196, 146, 46, 255)), (0.55, (140, 98, 24, 255)), (0.7, (246, 220, 130, 255)),
             (0.85, (190, 140, 40, 255)), (1.0, (110, 76, 18, 255))]
    frame_ring(L, 0, 22, golds)
    L.rrect((22, 22, W - 23, H - 23), R - 20, outline=(255, 244, 200, 255), width=2)
    L.rrect((28, 28, W - 29, H - 29), R - 24, outline=(110, 76, 18, 255), width=2)
    L.rrect((1, 1, W - 2, H - 2), R, outline=(80, 55, 12, 255), width=2)
    # corner flourishes
    for (cx, cy, sx, sy) in ((30, 30, 1, 1), (W - 30, 30, -1, 1), (30, H - 30, 1, -1), (W - 30, H - 30, -1, -1)):
        L.heart(cx + sx * 14, cy + sy * 14, 18, 17, fill=(255, 240, 180, 255), outline=(110, 76, 18, 255), width=1)

    def gold_plate(box, r=10):
        x0, y0, x1, y1 = box
        L.shadow(lambda t: t.rrect(box, r, fill=(0, 0, 0, 255)), blur=5, alpha=100)
        g = gradient((s(x1 - x0), s(y1 - y0)), None, None, horizontal=True,
                     stops=[(0, (150, 106, 26, 240)), (0.25, (236, 200, 110, 240)), (0.5, (255, 240, 180, 240)), (0.75, (222, 180, 84, 240)), (1, (140, 98, 24, 240))])
        m = rounded_mask((s(W), s(H)), tuple(s(v) for v in box), s(r))
        L.paste_grad(box, g, m)
        L.rrect(box, r, outline=(90, 62, 14, 255), width=2)

    gold_plate((22, 22, W - 22, 88), 12)
    L.rrect((28, 28, W - 28, 82), 9, outline=(255, 246, 210, 200), width=1)
    # ANNIVERSARY tag
    L.rrect((44, 8, 168, 36), 6, fill=(90, 20, 40, 255), outline=(255, 230, 160, 255), width=2)
    label_text(L, (106, 22), "ANNIVERSARY", font("poppins_bold", 13), (255, 236, 170, 255), anchor="mm")
    # inset
    L.shadow(lambda t: t.rrect((40, 98, 300, 156), 8, fill=(0, 0, 0, 255)), blur=4, alpha=90)
    L.rrect((40, 98, 300, 156), 8, fill=(60, 14, 30, 215), outline=(236, 200, 110, 255), width=2)
    # panels: deep burgundy glass with gold trim
    for box in ((30, 606, W - 30, 724), (30, 732, W - 30, 858)):
        L.shadow(lambda t, b=box: t.rrect(b, 12, fill=(0, 0, 0, 255)), blur=6, alpha=100)
        L.rrect(box, 12, fill=(58, 12, 28, 175), outline=(236, 200, 110, 255), width=2)
    L.rrect((40, 612, 150, 646), 17, fill=(236, 200, 110, 255), outline=(90, 62, 14, 255), width=2)
    label_text(L, (95, 629), "Ability", font("poppins_bold", 19), (70, 20, 30, 255), anchor="mm")
    for i in range(4):
        cx = 54 + i * 28
        L.ellipse((cx - 12, 762 - 12, cx + 12, 762 + 12), fill=(255, 240, 190, 255))
        L.ellipse((cx - 10, 750, cx + 10, 774), fill=(200, 40, 70, 255))
        L.heart(cx, 762.5, 12, 11.5, fill=(255, 240, 200, 255))
    # stat bar gold
    gold_plate((24, 868, W - 24, 906), 19)
    label_text(L, (38, 887), "weakness", font("lato_bold", 15), (60, 30, 10, 255))
    heart_energy(L, 116, 887, 12, ring=(255, 240, 190, 255), ring2=(110, 76, 18, 255))
    label_text(L, (132, 887), "x2", font("lato_bold", 15), (60, 30, 10, 255))
    label_text(L, (176, 887), "resistance", font("lato_bold", 15), (60, 30, 10, 255))
    dark_energy(L, 262, 887, 12)
    label_text(L, (278, 887), "-30", font("lato_bold", 15), (60, 30, 10, 255))
    label_text(L, (330, 887), "retreat", font("lato_bold", 15), (60, 30, 10, 255))
    for i in range(3):
        colourless_energy(L, 398 + i * 27, 887, 12)
    # bottom
    love_star_badge(L, 54, 956, 24, fill=(110, 20, 40, 255), ring=(246, 214, 130, 255))
    label_text(L, (86, 956), "LovePoke", font("fredoka", 26, 600), (255, 236, 170, 255), stroke=2, stroke_fill=(70, 20, 30, 255))
    L.shadow(lambda t: t.rrect((290, 918, W - 30, 992), 10, fill=(0, 0, 0, 255)), blur=5, alpha=100)
    L.rrect((290, 918, W - 30, 992), 10, fill=(60, 14, 30, 225), outline=(236, 200, 110, 255), width=2)
    # gold sparkles
    holo_stars(L, 11, 40, (34, 164, W - 34, 600), [(255, 236, 170), (255, 255, 240), (246, 214, 130)], 4, 10, 160)
    zones = {
        "title": zone((158, 28, 440, 82), "fredoka", 40, (70, 18, 30), "left", stroke=(255, 246, 210), stroke_w=2, weight=650, role="card name / couple title"),
        "hp": zone((470, 28, 560, 82), "fredoka", 40, (70, 18, 30), "center", stroke=(255, 246, 210), stroke_w=2, weight=650, role="HP number, usually the year or years together"),
        "inset_line1": zone((52, 102, 292, 126), "lato_bold", 17, (255, 236, 180), "left", role="top-left personal line 1"),
        "inset_line2": zone((52, 127, 292, 152), "lato_bold", 17, (255, 200, 215), "left", role="top-left personal line 2"),
        "ability_title": zone((162, 610, W - 44, 648), "fredoka", 32, (255, 226, 140), "left", stroke=(70, 16, 30), stroke_w=2, weight=650, role="ability name"),
        "ability_text": zone((44, 652, W - 44, 718), "poppins_semibold", 19, (255, 246, 232), "left", "top", shadow=(0, 0, 30, 200), max_lines=3, role="ability text"),
        "attack_title": zone((176, 740, W - 44, 784), "fredoka", 34, (255, 226, 140), "left", stroke=(70, 16, 30), stroke_w=2, weight=650, role="attack name"),
        "attack_text": zone((44, 788, W - 44, 852), "poppins_semibold", 19, (255, 246, 232), "left", "top", shadow=(0, 0, 30, 200), max_lines=3, role="attack text"),
        "message": zone((300, 922, W - 40, 988), "lato_bold", 19, (255, 238, 190), "center", max_lines=2, role="bottom-right message"),
    }
    label_text(L, (444, 56), "HP", font("fredoka", 23, 600), (70, 18, 30, 255), anchor="lm", stroke=2, stroke_fill=(255, 246, 210, 255))
    heart_energy(L, 586, 56, 23, ring=(255, 240, 190, 255), ring2=(110, 76, 18, 255))
    return L.finish(), zones


# ================================================================ 3 CHRISTMAS
def christmas():
    L = Layer()
    # deep red frame with snowy white inner line
    reds = [(0.0, (120, 10, 22, 255)), (0.25, (196, 28, 44, 255)), (0.5, (150, 14, 28, 255)), (0.75, (210, 40, 52, 255)), (1.0, (110, 8, 20, 255))]
    frame_ring(L, 0, 20, reds)
    L.rrect((20, 20, W - 21, H - 21), R - 18, outline=(255, 255, 255, 255), width=3)
    L.rrect((25, 25, W - 26, H - 26), R - 22, outline=(30, 110, 60, 255), width=3)
    L.rrect((1, 1, W - 2, H - 2), R, outline=(80, 6, 14, 255), width=2)
    # holly berries on corners
    for (cx, cy) in ((34, 34), (W - 34, 34), (34, H - 34), (W - 34, H - 34)):
        for dx, dy in ((-7, -4), (7, -4), (0, 7)):
            L.ellipse((cx + dx - 6, cy + dy - 6, cx + dx + 6, cy + dy + 6), fill=(220, 30, 40, 255), outline=(110, 8, 20, 255), width=1)
            L.ellipse((cx + dx - 3, cy + dy - 4, cx + dx, cy + dy - 1), fill=(255, 150, 150, 255))
    # top banner: green with snow caps
    L.shadow(lambda t: t.rrect((20, 22, W - 20, 88), 12, fill=(0, 0, 0, 255)), blur=5, alpha=100)
    g = gradient((s(W), s(66)), (26, 120, 62, 240), (14, 80, 44, 240))
    m = rounded_mask((s(W), s(H)), (s(20), s(22), s(W - 20), s(88)), s(12))
    L.paste_grad((20, 22, W - 20, 88), g, m)
    L.rrect((20, 22, W - 20, 88), 12, outline=(240, 210, 120, 255), width=2)
    # snow on the banner top
    rnd = random.Random(3)
    x = 26
    while x < W - 26:
        r = rnd.uniform(7, 13)
        L.ellipse((x - r, 22 - r * 0.5, x + r, 22 + r * 0.8), fill=(255, 255, 255, 245))
        x += r * 1.2
    L.rrect((44, 8, 146, 36), 6, fill=(200, 30, 44, 255), outline=(255, 255, 255, 255), width=2)
    label_text(L, (95, 22), "XMAS LOVE", font("poppins_bold", 13), (255, 255, 255, 255), anchor="mm")
    # inset: cream gift tag
    L.shadow(lambda t: t.rrect((40, 100, 304, 158), 8, fill=(0, 0, 0, 255)), blur=4, alpha=90)
    L.rrect((40, 100, 304, 158), 8, fill=(255, 250, 236, 235), outline=(200, 30, 44, 255), width=2)
    L.ellipse((48, 124, 58, 134), fill=(200, 30, 44, 255))
    # panels: frosted white glass
    for box in ((28, 606, W - 28, 724), (28, 732, W - 28, 858)):
        L.shadow(lambda t, b=box: t.rrect(b, 14, fill=(0, 0, 0, 255)), blur=6, alpha=90)
        L.rrect(box, 14, fill=(255, 252, 246, 205), outline=(30, 110, 60, 255), width=3)
    L.rrect((38, 612, 150, 646), 17, fill=(200, 30, 44, 250), outline=(255, 255, 255, 255), width=2)
    label_text(L, (94, 629), "Ability", font("poppins_bold", 19), (255, 255, 255, 255), anchor="mm")
    for i in range(4):
        cx = 52 + i * 28
        L.ellipse((cx - 12, 750, cx + 12, 774), fill=(24, 110, 60, 255), outline=(255, 255, 255, 255), width=1.5)
        L.sparkle(cx, 762, 8, (255, 255, 255, 255))
    # stat bar
    L.rrect((22, 868, W - 22, 906), 19, fill=(150, 16, 30, 235), outline=(240, 210, 120, 255), width=2)
    label_text(L, (36, 887), "weakness", font("lato_bold", 15), (255, 255, 255, 255))
    heart_energy(L, 116, 887, 12)
    label_text(L, (132, 887), "x2", font("lato_bold", 15), (255, 255, 255, 255))
    label_text(L, (176, 887), "resistance", font("lato_bold", 15), (255, 255, 255, 255))
    dark_energy(L, 262, 887, 12)
    label_text(L, (278, 887), "-30", font("lato_bold", 15), (255, 255, 255, 255))
    label_text(L, (330, 887), "retreat", font("lato_bold", 15), (255, 255, 255, 255))
    for i in range(3):
        colourless_energy(L, 398 + i * 27, 887, 12)
    # bottom
    love_star_badge(L, 52, 956, 24, fill=(24, 110, 60, 255), ring=(255, 255, 255, 255))
    label_text(L, (84, 956), "LovePoke", font("fredoka", 26, 600), (255, 255, 255, 255), stroke=2, stroke_fill=(120, 10, 22, 255))
    L.shadow(lambda t: t.rrect((290, 918, W - 28, 992), 10, fill=(0, 0, 0, 255)), blur=5, alpha=100)
    L.rrect((290, 918, W - 28, 992), 10, fill=(255, 250, 236, 235), outline=(200, 30, 44, 255), width=2)
    # snowflakes in art window
    rnd = random.Random(5)
    for _ in range(34):
        cx, cy = rnd.uniform(40, W - 40), rnd.uniform(170, 600)
        r = rnd.uniform(5, 13)
        snowflake(L.d, s(cx), s(cy), s(r), (255, 255, 255, 175), max(1, int(s(1.4))))
    zones = {
        "title": zone((132, 30, 430, 84), "fredoka", 40, (255, 255, 255), "left", stroke=(90, 8, 20), stroke_w=3, weight=650, role="card name / couple title"),
        "hp": zone((470, 30, 558, 84), "fredoka", 40, (255, 240, 190), "center", stroke=(90, 8, 20), stroke_w=3, weight=650, role="HP number, usually the year"),
        "inset_line1": zone((64, 104, 298, 128), "lato_bold", 17, (170, 24, 36), "left", role="top-left personal line 1"),
        "inset_line2": zone((64, 129, 298, 154), "lato_bold", 17, (24, 110, 60), "left", role="top-left personal line 2"),
        "ability_title": zone((162, 610, W - 42, 648), "fredoka", 32, (190, 26, 40), "left", weight=650, role="ability name"),
        "ability_text": zone((42, 652, W - 42, 718), "poppins_semibold", 19, (30, 70, 44), "left", "top", max_lines=3, role="ability text"),
        "attack_title": zone((174, 740, W - 42, 784), "fredoka", 34, (190, 26, 40), "left", weight=650, role="attack name"),
        "attack_text": zone((42, 788, W - 42, 852), "poppins_semibold", 19, (30, 70, 44), "left", "top", max_lines=3, role="attack text"),
        "message": zone((300, 922, W - 38, 988), "lato_bold", 19, (170, 24, 36), "center", max_lines=2, role="bottom-right message"),
    }
    label_text(L, (436, 58), "HP", font("fredoka", 23, 600), (255, 255, 255, 255), anchor="lm", stroke=2, stroke_fill=(90, 8, 20, 255))
    heart_energy(L, 584, 58, 23, ring=(255, 255, 255, 255), ring2=(120, 10, 22, 255))
    return L.finish(), zones


# ================================================================ 4 MINIMAL CLEAN
def minimal():
    L = Layer()
    # v2: thick silver frame band with embossed hearts (was a thin white frame)
    silver_heart_border(L, BORDER_V2)
    # top gradient scrim for title legibility
    scrim = gradient((s(W), s(150)), (0, 0, 0, 120), (0, 0, 0, 0))
    L.paste_grad((B2, B2, W - B2, 162), scrim)
    # inset: frosted pill
    L.rrect((IR0, 104, IR1, 160), 28, fill=(255, 255, 255, 205))
    # bottom scrim behind panels
    scrim2 = gradient((s(W), s(420)), (0, 0, 0, 0), (0, 0, 0, 150))
    L.paste_grad((B2, H - 432, W - B2, H - B2), scrim2)
    # panels: frosted glass
    for box in ((38, 612, W - 38, 726), (38, 734, W - 38, 858)):
        L.rrect(box, 18, fill=(255, 255, 255, 190))
    L.rrect((48, 620, 146, 650), 15, fill=(232, 84, 112, 255))
    label_text(L, (97, 635), "Ability", font("poppins_bold", 17), (255, 255, 255, 255), anchor="mm")
    for i in range(3):
        L.heart(60 + i * 24, 764, 17, 16, fill=(232, 84, 112, 255))
    # slim stat line
    L.line([(46, 880), (W - 46, 880)], fill=(255, 255, 255, 170), width=1.5)
    label_text(L, (40, 894), "weakness  ♥ x2      resistance  -30      retreat  ✦✦✦", font("lato", 1), (0, 0, 0, 0))
    label_text(L, (52, 893), "weakness", font("lato_bold", 14), (255, 255, 255, 240))
    L.heart(126, 893, 14, 13, fill=(255, 120, 140, 255))
    label_text(L, (138, 893), "x2", font("lato_bold", 14), (255, 255, 255, 240))
    label_text(L, (184, 893), "resistance", font("lato_bold", 14), (255, 255, 255, 240))
    label_text(L, (264, 893), "-30", font("lato_bold", 14), (255, 255, 255, 240))
    label_text(L, (314, 893), "retreat", font("lato_bold", 14), (255, 255, 255, 240))
    for i in range(3):
        L.sparkle(380 + i * 20, 893, 8, (255, 255, 255, 240))
    # bottom
    L.heart(60, 950, 26, 24, fill=(255, 255, 255, 240))
    L.heart(60, 950, 16, 15, fill=(232, 84, 112, 255))
    label_text(L, (82, 950), "LovePoke", font("fredoka", 24, 500), (255, 255, 255, 255), stroke=1.5, stroke_fill=(60, 30, 40, 200))
    L.rrect((292, 918, W - 40, 980), 31, fill=(255, 255, 255, 215))
    zones = {
        "title": zone((46, 32, 430, 94), "fredoka", 46, (255, 255, 255), "left", shadow=(40, 20, 30, 170), weight=600, role="card name / couple title"),
        "hp": zone((470, 32, 552, 94), "fredoka", 42, (255, 255, 255), "center", shadow=(40, 20, 30, 170), weight=600, role="HP number, usually the year"),
        "inset_line1": zone((IR0 + 16, 108, IR1 - 16, 131), "lato_bold", 16, (90, 60, 70), "center", role="top-right personal line 1"),
        "inset_line2": zone((IR0 + 16, 132, IR1 - 16, 156), "lato_bold", 16, (200, 60, 100), "center", role="top-right personal line 2"),
        "ability_title": zone((156, 618, W - 50, 652), "fredoka", 30, (200, 60, 100), "left", weight=600, role="ability name"),
        "ability_text": zone((52, 656, W - 52, 720), "poppins_semibold", 19, (60, 44, 52), "left", "top", max_lines=3, role="ability text"),
        "attack_title": zone((146, 744, W - 50, 786), "fredoka", 32, (200, 60, 100), "left", weight=600, role="attack name"),
        "attack_text": zone((52, 790, W - 52, 852), "poppins_semibold", 19, (60, 44, 52), "left", "top", max_lines=3, role="attack text"),
        "message": zone((304, 922, W - 50, 976), "lato_bold", 18, (90, 50, 64), "center", max_lines=2, role="bottom-right message"),
    }
    label_text(L, (440, 62), "HP", font("fredoka", 22, 500), (255, 255, 255, 255), anchor="lm")
    L.heart(578, 62, 40, 38, fill=(255, 255, 255, 255))
    L.heart(578, 62, 28, 26, fill=(232, 84, 112, 255))
    return L.finish(), zones


STYLES = {"classic": classic, "gold": gold, "christmas": christmas, "minimal": minimal}
NAMES = {"classic": "overlay_classic_lovemax", "gold": "overlay_gold_anniversary",
         "christmas": "overlay_christmas_love", "minimal": "overlay_minimal_clean"}

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    want = sys.argv[1:] or list(STYLES)
    for k in want:
        im, zones = STYLES[k]()
        p = os.path.join(OUT, NAMES[k] + ".png")
        im.save(p, dpi=(300, 300))
        meta = {"style": k, "overlay": os.path.relpath(p, ROOT), "card_size": [W, H], "dpi": 300,
                "corner_radius": R, "border_thickness": (BORDER_V2 if k in ("classic", "minimal") else None), "art_window_corner_radius": (INNER_R_V3 if k in ("classic", "minimal") else None), "note": "Boxes are [x0, y0, x1, y1] in card pixels. Text is auto-shrunk to fit and wrapped to max_lines.",
                "zones": zones}
        with open(os.path.join(OUT, NAMES[k] + "_zones.json"), "w") as f:
            json.dump(meta, f, indent=2)
        print(p, im.size, im.mode)
