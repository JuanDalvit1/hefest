"""README graphics for Hefest: hero, doctrine cards and explanatory diagrams.

Design rules for the diagrams
  - one strict grid: 110 px margins on a 1800 px canvas, every element snaps to it
  - flat colors only: no glow, no gradients; ember is the single accent
  - hairlines (2 px) for structure, solid ember for what matters
  - background photos stay at low opacity, as texture, never as subject

Type system
  Display  Sitka Banner Italic   headlines only
  Labels   Bahnschrift Condensed uppercase, tracked
  Numbers  Consolas              indices, durations, timecodes

Run: python assets/brand/build_graphics.py assets/brand
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

ROOT = sys.argv[1] if len(sys.argv) > 1 else "assets/brand"
RAW = os.path.join(ROOT, "_raw")
OUT = os.path.join(ROOT, "readme")
os.makedirs(OUT, exist_ok=True)

OBS = (10, 10, 12)
PANEL = (18, 19, 23)
LINE = (48, 51, 58)
ASH = (139, 144, 153)
IVORY = (242, 232, 213)
EMBER = (255, 77, 18)

W = 1800
M = 110            # outer margin
FONTS = "C:/Windows/Fonts/"


def font(kind, size):
    if kind == "display":
        f = ImageFont.truetype(FONTS + "SitkaVF-Italic.ttf", size)
        f.set_variation_by_name("Banner Italic")
    elif kind == "serif":
        f = ImageFont.truetype(FONTS + "SitkaVF.ttf", size)
        f.set_variation_by_name("Text")
    elif kind == "label":
        f = ImageFont.truetype(FONTS + "bahnschrift.ttf", size)
        f.set_variation_by_name("SemiBold Condensed")
    elif kind == "label-bold":
        f = ImageFont.truetype(FONTS + "bahnschrift.ttf", size)
        f.set_variation_by_name("Bold Condensed")
    elif kind == "mono":
        f = ImageFont.truetype(FONTS + "consola.ttf", size)
    return f


def tracked(d, xy, text, f, fill, tr=0, anchor="l"):
    w = sum(d.textlength(c, font=f) for c in text) + tr * (len(text) - 1)
    x, y = xy
    if anchor == "c":
        x -= w / 2
    elif anchor == "r":
        x -= w
    for ch in text:
        d.text((x, y), ch, font=f, fill=fill)
        x += d.textlength(ch, font=f) + tr
    return w


def fit(im, w, h):
    sw, sh = im.size
    if sw / sh > w / h:
        nw = int(sh * w / h)
        im = im.crop(((sw - nw) // 2, 0, (sw - nw) // 2 + nw, sh))
    else:
        nh = int(sw * h / w)
        im = im.crop((0, (sh - nh) // 2, sw, (sh - nh) // 2 + nh))
    return im.resize((w, h), Image.LANCZOS)


def photo_panel(canvas, src_name, side, opacity, shift=0):
    """Photo on one side, at low opacity, feathered into the background on its inner edge."""
    Wc, H = canvas.size
    pw = int(H * 16 / 9)
    photo = fit(Image.open(os.path.join(RAW, src_name)).convert("RGB"), pw, H)
    mask = Image.new("L", photo.size, int(255 * opacity))
    md = ImageDraw.Draw(mask)
    fade = int(pw * 0.45)
    for i in range(fade):
        a = int(255 * opacity * (i / fade) ** 1.6)
        x = i if side == "right" else pw - 1 - i
        md.line([(x, 0), (x, H)], fill=a)
    x = (Wc - pw if side == "right" else 0) + shift
    canvas.paste(photo, (x, 0), mask)


def header(d, eyebrow, headline, note=None):
    """Shared header: eyebrow, headline, hairline. Returns the y where content starts."""
    tracked(d, (M, 92), eyebrow, font("label", 26), EMBER, 6)
    d.text((M - 4, 132), headline, font=font("display", 76), fill=IVORY)
    if note:
        tracked(d, (W - M, 96), note, font("label", 22), ASH, 3, "r")
    d.line([(M, 248), (W - M, 248)], fill=LINE, width=2)
    return 248


def save(im, name):
    im = im.convert("RGB")
    im.save(os.path.join(OUT, name + ".png"), optimize=True)
    im.save(os.path.join(OUT, name + ".webp"), quality=90, method=6)
    print(name, im.size, os.path.getsize(os.path.join(OUT, name + ".webp")) // 1024, "KB webp")


# ---------------------------------------------------------------- HERO
def hero():
    H = 800
    scene = fit(Image.open(os.path.join(RAW, "wordmark-3d-b-src.png")).convert("RGB"), 1800, 600)
    c = Image.new("RGB", (W, H), scene.getpixel((4, 4)))
    mask = Image.new("L", scene.size, 255)
    md = ImageDraw.Draw(mask)
    for i in range(140):
        md.line([(0, 599 - i), (1800, 599 - i)], fill=int(255 * (i / 140) ** 1.4))
    c.paste(scene, (0, 40), mask)
    d = ImageDraw.Draw(c)
    tracked(d, (W / 2, 44), "ΗΦΑΙΣΤΟΣ", font("label", 30), EMBER, 14, "c")
    line = "He forged a shield that held a whole world in motion."
    f = font("display", 54)
    d.text(((W - d.textlength(line, font=f)) / 2, 610), line, font=f, fill=IVORY)
    tracked(d, (W / 2, 700), "CINEMATIC MOTION GRAPHICS  ·  DIRECTED, ANIMATED AND CRITIQUED IN CODE",
            font("label", 26), ASH, 5, "c")
    save(c, "hero")


# ---------------------------------------------------------------- CARDS
def card(name, src, side, eyebrow, head, body, shift=0):
    H = 640
    c = Image.new("RGB", (W, H), OBS)
    photo_panel(c, src, side, opacity=0.42, shift=shift)
    d = ImageDraw.Draw(c)
    x = M if side == "right" else W - M - 700
    y = 150
    tracked(d, (x, y), eyebrow, font("label", 26), EMBER, 6)
    y += 56
    for ln in head:
        d.text((x - 4, y), ln, font=font("display", 96), fill=IVORY)
        y += 104
    y += 30
    d.rectangle([x, y, x + 64, y + 3], fill=EMBER)
    y += 32
    for ln in body:
        d.text((x, y), ln, font=font("serif", 32), fill=ASH)
        y += 46
    save(c, name)


# ---------------------------------------------------------------- PIPELINE
def pipeline():
    H = 720
    c = Image.new("RGB", (W, H), OBS)
    photo_panel(c, "section-forge-src.png", "right", opacity=0.14)
    d = ImageDraw.Draw(c)
    header(d, "INSIDE THE FORGE", "Brief in. Finished piece out.")

    steps = [
        ("BRIEF", "goal, format,\nplatform, beat"),
        ("THESIS", "mother shape,\npalette, motion"),
        ("CHAIN", "every cut gets\na bridge"),
        ("ANIMATIC", "timing locked\nto the beat"),
        ("BUILD", "2D and 3D,\nall in code"),
        ("RENDER", "Remotion,\nthree.js"),
        ("AUDIT", "11 criteria,\nframe by frame"),
    ]
    n = len(steps)
    top, bot = 310, 520
    colw = (W - 2 * M) / n
    d.rectangle([M, top, W - M, bot], fill=PANEL, outline=LINE, width=2)
    for i, (title, desc) in enumerate(steps):
        x = M + i * colw
        if i:
            d.line([(x, top), (x, bot)], fill=LINE, width=2)
            # flow marker on the separator
            d.polygon([(x - 7, top + 62), (x + 7, top + 72), (x - 7, top + 82)], fill=EMBER)
        if title == "AUDIT":
            d.rectangle([x, top, x + colw, top + 4], fill=EMBER)
        px = x + 26
        d.text((px, top + 28), f"{i + 1:02d}", font=font("mono", 24), fill=EMBER)
        tracked(d, (px, top + 58), title, font("label-bold", 38), IVORY, 1)
        fy = top + 122
        for ln in desc.split("\n"):
            d.text((px, fy), ln, font=font("serif", 25), fill=ASH)
            fy += 33

    # loop: audit fails -> back to build
    xa = M + 6 * colw + colw / 2
    xb = M + 4 * colw + colw / 2
    yl = bot + 66
    d.line([(xa, bot), (xa, yl)], fill=EMBER, width=3)
    d.line([(xb, yl), (xa, yl)], fill=EMBER, width=3)
    d.line([(xb, yl), (xb, bot + 14)], fill=EMBER, width=3)
    d.polygon([(xb - 9, bot + 18), (xb + 9, bot + 18), (xb, bot + 4)], fill=EMBER)
    tracked(d, ((xa + xb) / 2, yl + 16), "FAILS THE GATE: BACK TO BUILD", font("label", 24), EMBER, 3, "c")
    save(c, "graphic-pipeline")


# ---------------------------------------------------------------- CHAIN
def chain():
    H = 760
    c = Image.new("RGB", (W, H), OBS)
    d = ImageDraw.Draw(c)
    header(d, "THE CHAIN OF TRANSFORMATIONS", "A storyboard is a chain, not a list.",
           note="EXAMPLE  ·  120 BPM")

    PX = 300                     # px per second
    tx = lambda t: M + t * PX
    end_t = (W - M - M) / PX     # 5.27 s visible
    shots = [(0.0, 2.5, "circle"), (2.5, 4.5, "lens"), (4.5, 5.25, "phone")]
    bridges = [(2.5, "SHAPE MORPH", "circle becomes lens"),
               (4.5, "DETAIL DIVE", "into the lens"),
               (5.25, "SCENE TO OBJECT", "screen shrinks")]
    y0, y1 = 380, 560

    for i, (a, b, kind) in enumerate(shots):
        bx0, bx1 = tx(a) + 8, tx(b) - 8
        d.rectangle([bx0, y0, bx1, y1], fill=PANEL, outline=LINE, width=2)
        tracked(d, (bx0 + 18, y0 + 16), f"SHOT {i + 1}", font("label-bold", 28), IVORY, 1)
        dur = f"{b - a:.2f}".rstrip("0").rstrip(".") + " s"
        d.text((bx0 + 18, y0 + 52), dur, font=font("mono", 24), fill=ASH)
        cx, cy = (bx0 + bx1) / 2 + (30 if b - a > 1 else 0), (y0 + y1) / 2 + (14 if b - a > 1 else 32)
        if kind == "circle":
            d.ellipse([cx - 44, cy - 44, cx + 44, cy + 44], outline=IVORY, width=4)
        elif kind == "lens":
            for r in (48, 32, 16):
                d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=IVORY, width=3)
            d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=EMBER)
        elif kind == "phone":
            d.rectangle([cx - 17, cy - 30, cx + 17, cy + 30], outline=IVORY, width=4)
            d.line([(cx - 7, cy + 21), (cx + 7, cy + 21)], fill=IVORY, width=3)
    # what comes next: an open block
    d.line([(tx(5.25) + 8, y0), (W - M, y0)], fill=LINE, width=2)
    d.line([(tx(5.25) + 8, y1), (W - M, y1)], fill=LINE, width=2)
    d.line([(tx(5.25) + 8, y0), (tx(5.25) + 8, y1)], fill=LINE, width=2)

    # cuts: a solid ember rule, with the bridge named above
    for t, name, sub in bridges:
        d.rectangle([tx(t) - 2, y0 - 24, tx(t) + 2, y1 + 40], fill=EMBER)
        tracked(d, (tx(t), y0 - 98), name, font("label-bold", 24), IVORY, 2, "c")
        f = font("serif", 23)
        d.text((tx(t) - d.textlength(sub, font=f) / 2, y0 - 66), sub, font=f, fill=ASH)

    # time axis, one tick per beat
    ya = y1 + 40
    d.line([(M, ya), (W - M, ya)], fill=LINE, width=2)
    t = 0.0
    while t <= end_t + 1e-6:
        major = abs(t - round(t)) < 1e-6
        d.line([(tx(t), ya), (tx(t), ya + (16 if major else 8))], fill=ASH if major else LINE, width=2)
        if major:
            d.text((tx(t) - 6, ya + 24), f"{int(t)}s", font=font("mono", 22), fill=ASH)
        t += 0.5

    # rules
    yb = ya + 92
    d.line([(tx(0), yb), (tx(3), yb)], fill=EMBER, width=3)
    for xx in (tx(0), tx(3)):
        d.line([(xx, yb - 9), (xx, yb + 9)], fill=EMBER, width=3)
    tracked(d, (tx(3) + 24, yb - 13), "MAX SHOT: 3 s", font("label-bold", 24), EMBER, 3)
    tracked(d, (W - M, yb - 13), "EVERY CUT: A BRIDGE", font("label-bold", 24), EMBER, 3, "r")
    save(c, "graphic-chain")


# ---------------------------------------------------------------- GATE
def gate():
    rows = [("Staging", 2), ("Timing & easing", 2), ("Weight & physics", 2), ("Continuity", 2),
            ("Invisible cut", 3), ("Rhythm", 3), ("Cohesion", 3), ("Cinematography", 2),
            ("Finish", 2), ("Legibility", 2), ("Audio sync", 2)]
    RH = 50
    top = 300
    H = top + 60 + RH * len(rows) + 90
    c = Image.new("RGB", (W, H), OBS)
    photo_panel(c, "section-gate-src.png", "right", opacity=0.18, shift=120)
    d = ImageDraw.Draw(c)
    header(d, "THE GATE", "What it takes to ship.", note="SCORED 0–3 AFTER EVERY RENDER")

    c0, c1, c2, c3 = M, M + 520, M + 820, M + 1180   # criterion | minimum | rule | end
    hy = top
    for x, label in ((c0, "CRITERION"), (c1, "MINIMUM SCORE"), (c2, "RULE")):
        tracked(d, (x, hy), label, font("label", 22), ASH, 4)
    y = hy + 44
    d.line([(c0, y), (c3, y)], fill=LINE, width=2)
    for name, need in rows:
        elim = need == 3
        ty = y + 12
        tracked(d, (c0, ty), name.upper(), font("label", 28), IVORY, 2)
        for k in range(3):
            sx = c1 + k * 44
            box = [sx, y + 14, sx + 26, y + 40]
            if k < need:
                d.rectangle(box, fill=EMBER)
            else:
                d.rectangle(box, outline=LINE, width=2)
        d.text((c1 + 150, ty + 2), f"{need}/3", font=font("mono", 24), fill=IVORY if elim else ASH)
        rule = "ELIMINATORY" if elim else "SHIPS AT 2"
        tracked(d, (c2, ty + 2), rule, font("label-bold" if elim else "label", 24), EMBER if elim else ASH, 3)
        y += RH
        d.line([(c0, y), (c3, y)], fill=LINE, width=2)
    d.text((c0, y + 30), "Any score below the minimum sends the piece back to the anvil.",
           font=font("serif", 26), fill=ASH)
    save(c, "graphic-gate")


if __name__ == "__main__":
    hero()
    card("card-cuts", "section-cuts-src.png", "right", "LAW 01  ·  INVISIBLE CUTS",
         ["Every cut", "has a bridge."],
         ["No hard cuts. No template transitions.", "One object becomes the next."])
    card("card-director", "section-director-src.png", "left", "LAW 02  ·  THE FORGE DECIDES",
         ["One piece.", "No drafts."],
         ["Every creative call is made before delivery,", "explained in a short director's note."], shift=-260)
    pipeline()
    chain()
    gate()
