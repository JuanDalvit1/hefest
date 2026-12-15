"""Builds optimized Hefest brand assets from assets/brand/_raw."""
import os
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = sys.argv[1]  # assets/brand
RAW = os.path.join(ROOT, "_raw")
BAHN = "C:/Windows/Fonts/bahnschrift.ttf"


def raw(name):
    return Image.open(os.path.join(RAW, name)).convert("RGB")


def out(im, rel, webp=True, q=88):
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, optimize=True)
    if webp:
        im.save(os.path.splitext(path)[0] + ".webp", quality=q, method=6)
    print(rel, im.size, os.path.getsize(path) // 1024, "KB")


def center_crop(im, cx, cy, side):
    h = side // 2
    return im.crop((cx - h, cy - h, cx + h, cy + h))


def fit(im, w, h):
    """Cover-crop to w:h then resize."""
    sw, sh = im.size
    tr = w / h
    if sw / sh > tr:
        nw = int(sh * tr)
        x = (sw - nw) // 2
        im = im.crop((x, 0, x + nw, sh))
    else:
        nh = int(sw / tr)
        y = (sh - nh) // 2
        im = im.crop((0, y, sw, y + nh))
    return im.resize((w, h), Image.LANCZOS)


def font(size, weight="Bold"):
    f = ImageFont.truetype(BAHN, size)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f


def tracked(draw, xy, text, f, fill, tracking):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=f, fill=fill)
        x += draw.textlength(ch, font=f) + tracking
    return x


def tracked_width(draw, text, f, tracking):
    return sum(draw.textlength(c, font=f) for c in text) + tracking * (len(text) - 1)


# --- Logo mark (square H) -------------------------------------------------
mark = raw("logo-mark-src.png")
cx, cy = 627, 626
mark_1024 = center_crop(mark, cx, cy, 940).resize((1024, 1024), Image.LANCZOS)
out(mark_1024, "logo/hefest-mark-1024.png")
out(mark_1024.resize((512, 512), Image.LANCZOS), "logo/hefest-mark-512.png")
out(mark_1024.resize((256, 256), Image.LANCZOS), "logo/hefest-mark-256.png")
# GitHub avatar: 500x500, H fully inside the circular crop
out(center_crop(mark, cx, cy, 1010).resize((500, 500), Image.LANCZOS), "logo/hefest-avatar-500.png")

# Tight crop for favicons (H fills the square so it reads at 16-32 px)
fav_src = center_crop(mark, cx, cy, 740)
fav_src = fav_src.filter(ImageFilter.UnsharpMask(radius=2, percent=60))
for s in (16, 32, 48, 180, 192, 512):
    im = fav_src.resize((s, s), Image.LANCZOS)
    name = {180: "apple-touch-icon.png"}.get(s, f"favicon-{s}.png")
    out(im, f"favicon/{name}", webp=False)
fav_src.resize((256, 256), Image.LANCZOS).save(
    os.path.join(ROOT, "favicon/favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)]
)

# Tile variant (H cut into a steel block)
tile = raw("logo-tile-src.png")
out(fit(tile, 1024, 1024), "logo/hefest-tile-1024.png")

# 3D hero render of the mark
out(fit(raw("logo-3d-hero-src.png"), 1600, 900), "logo/hefest-mark-3d-1600x900.png")

# --- README banner (3:1) --------------------------------------------------
banner = raw("banner-src.png")
out(fit(banner, 1800, 600), "readme/hefest-banner-1800x600.png")

# --- Section illustrations (16:9) -----------------------------------------
for key in ("forge", "cuts", "gate", "director"):
    out(fit(raw(f"section-{key}-src.png"), 1600, 900), f"readme/section-{key}-1600x900.png")

# --- 3D wordmark (rendered from the custom wordmark) ---------------------
wm3d = Image.open(os.path.join(RAW, "wordmark-3d-a-src.png")).convert("RGBA")
bb = wm3d.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
pad = 24
wm3d = wm3d.crop((max(bb[0] - pad, 0), max(bb[1] - pad, 0), min(bb[2] + pad, wm3d.width), min(bb[3] + pad, wm3d.height)))
os.makedirs(os.path.join(ROOT, "logo"), exist_ok=True)
for w in (1600, 800):
    im = wm3d.resize((w, round(wm3d.height * w / wm3d.width)), Image.LANCZOS)
    im.save(os.path.join(ROOT, f"logo/hefest-wordmark-3d-{w}.png"), optimize=True)
    im.save(os.path.join(ROOT, f"logo/hefest-wordmark-3d-{w}.webp"), quality=90, method=6)
    print(f"logo/hefest-wordmark-3d-{w}", im.size)
out(fit(raw("wordmark-3d-b-src.png"), 1800, 600), "logo/hefest-wordmark-3d-scene-1800x600.png")

# --- GitHub social preview 1280x640, text on the left ---------------------
src = fit(raw("social-src.png"), 1280, 640)
bg = src.getpixel((20, 20))
SC = 0.86
small = src.resize((int(1280 * SC), int(640 * SC)), Image.LANCZOS)
feather = Image.new("L", small.size, 0)
ImageDraw.Draw(feather).rectangle([50, 40, small.width - 50, small.height - 40], fill=255)
feather = feather.filter(ImageFilter.GaussianBlur(28))
soc = Image.new("RGB", (1280, 640), bg)
soc.paste(small, (1280 - small.width + 36, (640 - small.height) // 2 + 10), feather)
# darken the left side slightly so the type sits on clean black
grad = Image.new("L", (1280, 640))
gd = ImageDraw.Draw(grad)
for x in range(1280):
    a = int(150 * max(0.0, 1 - x / 760) ** 1.6)
    gd.line([(x, 0), (x, 640)], fill=a)
soc = Image.composite(Image.new("RGB", soc.size, (10, 10, 12)), soc, grad)

d = ImageDraw.Draw(soc)
X = 88
SITKA = "C:/Windows/Fonts/SitkaVF.ttf"
SITKA_I = "C:/Windows/Fonts/SitkaVF-Italic.ttf"


def sitka(size, name, italic=False):
    f = ImageFont.truetype(SITKA_I if italic else SITKA, size)
    f.set_variation_by_name(name)
    return f


EMBER, IVORY, ASH = (255, 77, 18), (242, 232, 213), (139, 144, 153)

# eyebrow: the god's own name in Greek, set like an inscription
tracked(d, (X, 150), "ΗΦΑΙΣΤΟΣ", sitka(24, "Small Semibold"), EMBER, 9)

# 3D wordmark (rendered from the custom wordmark in build_wordmark.py)
WM_W = 600
wm = wm3d.resize((WM_W, round(wm3d.height * WM_W / wm3d.width)), Image.LANCZOS)
soc.paste(wm, (X - 10, 186), wm)

# the myth, then the promise
d.text((X, 372), "He forged a shield that held", font=sitka(44, "Banner Italic", True), fill=IVORY)
d.text((X, 422), "a whole world in motion.", font=sitka(44, "Banner Italic", True), fill=IVORY)
d.rectangle([X, 498, X + 56, 501], fill=EMBER)
d.text((X, 518), "Hefest forges yours, in code.", font=sitka(26, "Text"), fill=ASH)

os.makedirs(os.path.join(ROOT, "social"), exist_ok=True)
soc.save(os.path.join(ROOT, "social/hefest-social-preview-1280x640.png"), optimize=True)
soc.save(os.path.join(ROOT, "social/hefest-social-preview-1280x640.jpg"), quality=92, optimize=True, progressive=True)
print("social", os.path.getsize(os.path.join(ROOT, "social/hefest-social-preview-1280x640.png")) // 1024, "KB")
# clean version without text (for other uses)
out(fit(raw("social-src.png"), 1280, 640), "social/hefest-social-clean-1280x640.png")
