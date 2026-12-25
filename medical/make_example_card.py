#!/usr/bin/env python3
"""Generate the example Medical ID card PNG. Not used at runtime."""

from PIL import Image, ImageDraw, ImageFont

W, H = 1011, 638
RED = (176, 0, 32)
RED_DARK = (122, 0, 22)
INK = (20, 20, 20)
MUTED = (80, 80, 80)
WHITE = (255, 255, 255)
CREAM = (255, 248, 248)

img = Image.new("RGB", (W, H), (246, 241, 242))
draw = ImageDraw.Draw(img)

draw.rounded_rectangle((18, 18, W - 18, H - 18), radius=36, fill=WHITE, outline=RED, width=10)
draw.rounded_rectangle((18, 18, W - 18, 132), radius=36, fill=RED)
draw.rectangle((18, 90, W - 18, 132), fill=RED)

font_brand = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", 28)
font_title = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", 54)
font_name = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", 48)
font_label = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", 22)
font_value = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", 30)
font_small = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf", 22)
font_example = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", 26)

draw.text((48, 36), "ADVENTUREIDLAB", font=font_brand, fill=WHITE)
draw.text((48, 70), "MEDICAL ID", font=font_title, fill=WHITE)

# Red cross badge
cx, cy, arm, thick = 900, 78, 34, 18
draw.ellipse((cx - 48, cy - 48, cx + 48, cy + 48), fill=WHITE)
draw.rectangle((cx - thick // 2, cy - arm, cx + thick // 2, cy + arm), fill=RED)
draw.rectangle((cx - arm, cy - thick // 2, cx + arm, cy + thick // 2), fill=RED)

draw.text((48, 168), "JANE EXAMPLE", font=font_name, fill=INK)
draw.text((48, 228), "EXAMPLE DATA  ·  NOT A REAL PATIENT", font=font_example, fill=RED)

rows = [
    ("DATE OF BIRTH", "01/01/1980"),
    ("BLOOD TYPE", "O+"),
    ("ALLERGIES", "Penicillin, Peanuts"),
    ("CONDITIONS", "Type 1 Diabetes, Asthma"),
    ("EMERGENCY", "John (Husband) 07700 900123"),
]
y = 286
for label, value in rows:
    draw.text((48, y), label, font=font_label, fill=MUTED)
    draw.text((250, y - 4), value, font=font_value, fill=INK)
    y += 52

draw.rounded_rectangle((760, 430, 960, 590), radius=12, fill=CREAM, outline=RED, width=4)
draw.text((792, 490), "SCAN QR", font=font_label, fill=RED_DARK)
draw.text((778, 522), "FOR DETAILS", font=font_small, fill=MUTED)

img.save("/agent/repos/PokeCardAnime/medical/cards/example.png", "PNG")
print("wrote cards/example.png", img.size)
