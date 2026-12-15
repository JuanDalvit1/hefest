"""Hefest wordmark: custom forged capitals pierced by one vein of ichor.

Myth: Talos, the bronze giant attributed to Hephaestus, had a single vein of
ichor running through his body, sealed by a bronze nail. The wordmark carries
the same idea: the middle arms of every letter glow and sit on one line, an
implied vein that ends in the T, sealed by a small gold nail. One piece, one thread.

Outputs (in assets/brand/logo/):
  hefest-wordmark-dark.svg   ivory letters, for dark backgrounds
  hefest-wordmark-light.svg  graphite letters, for light backgrounds
  hefest-wordmark-dark@2x.png / -light@2x.png  raster versions (transparent)
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(sys.argv[1] if len(sys.argv) > 1 else "assets/brand", "logo")

CAP = 200          # cap height
ST = 42            # stem weight
ARM = 34           # arm weight (horizontals are a touch lighter, like a forged blade)
GAP = 40           # letter spacing
C = 6              # chamfer on forged corners
MID = CAP / 2
PAD_X, PAD_Y = 40, 30

IVORY = "#F2E8D5"
GRAPHITE = "#17181C"
GOLD_STOPS_LIGHT = [(0, "#E8400C"), (0.5, "#FF9A1F"), (1, "#E8400C")]
GOLD_STOPS = [(0, "#FF4D12"), (0.30, "#FFB23F"), (0.5, "#FFF3DC"), (0.70, "#FFB23F"), (1, "#FF4D12")]


def chamfer_rect(x0, y0, x1, y1, c=C, corners="tl tr br bl"):
    """Polygon for a rectangle with chamfered corners."""
    tl, tr, br, bl = (k in corners.split() for k in ("tl", "tr", "br", "bl"))
    pts = []
    pts += [(x0, y0 + c), (x0 + c, y0)] if tl else [(x0, y0)]
    pts += [(x1 - c, y0), (x1, y0 + c)] if tr else [(x1, y0)]
    pts += [(x1, y1 - c), (x1 - c, y1)] if br else [(x1, y1)]
    pts += [(x0 + c, y1), (x0, y1 - c)] if bl else [(x0, y1)]
    return pts


def build():
    steel, gold = [], []  # polygons
    x = 0
    a0, a1 = MID - ARM / 2, MID + ARM / 2

    # H: two stems, the crossbar is the bridge of ichor
    w = 150
    steel += [chamfer_rect(x, 0, x + ST, CAP), chamfer_rect(x + w - ST, 0, x + w, CAP)]
    gold.append(chamfer_rect(x + ST, a0, x + w - ST, a1, c=0))
    x += w + GAP

    # E
    w = 122
    steel += [chamfer_rect(x, 0, x + ST, CAP, corners="tl bl"),
              chamfer_rect(x + ST, 0, x + w, ARM, corners="tr br"),
              chamfer_rect(x + ST, CAP - ARM, x + w, CAP, corners="tr br")]
    gold.append(chamfer_rect(x + ST, a0, x + w - 18, a1, corners="tr br"))
    x += w + GAP

    # F
    w = 116
    steel += [chamfer_rect(x, 0, x + ST, CAP, corners="tl bl br"),
              chamfer_rect(x + ST, 0, x + w, ARM, corners="tr br")]
    gold.append(chamfer_rect(x + ST, a0, x + w - 22, a1, corners="tr br"))
    x += w + GAP

    # E
    w = 122
    steel += [chamfer_rect(x, 0, x + ST, CAP, corners="tl bl"),
              chamfer_rect(x + ST, 0, x + w, ARM, corners="tr br"),
              chamfer_rect(x + ST, CAP - ARM, x + w, CAP, corners="tr br")]
    gold.append(chamfer_rect(x + ST, a0, x + w - 18, a1, corners="tr br"))
    x += w + GAP

    # S: squared, forged from bars; big chamfers suggest the curve
    w = 132
    S = 26
    steel += [[(x, S), (x + S, 0), (x + w, 0), (x + w, ARM), (x + ST, ARM), (x + ST, a0), (x, a0)],
              chamfer_rect(x + w - ST, a1, x + w, CAP - S, c=0),
              [(x + w, CAP - S), (x + w - S, CAP), (x, CAP), (x, CAP - ARM), (x + w - ST, CAP - ARM), (x + w - ST, CAP - S)]]
    gold.append(chamfer_rect(x, a0, x + w, a1, c=C, corners="tl br"))
    x += w + GAP

    # T: the vein ends in its stem, sealed by a bronze nail
    w = 140
    steel += [chamfer_rect(x, 0, x + w, ARM, corners="tl tr bl br"),
              chamfer_rect(x + (w - ST) / 2, ARM, x + (w + ST) / 2, CAP, corners="bl br")]
    nail_x = x + w / 2
    x += w

    width = x
    # the vein is implied: every glowing arm sits on the same line and the
    # line ends in the T, sealed by a gold nail set into its stem
    nail = (nail_x, MID, 12)  # cx, cy, r (diamond)
    return steel, gold, nail, width


def to_svg(steel, gold, nail, width, letter_color, glow, stops_def):
    W = width + 2 * PAD_X + 22
    H = CAP + 2 * PAD_Y
    ox, oy = PAD_X + 22, PAD_Y

    def path(poly):
        return "M" + " L".join(f"{px + ox:.1f},{py + oy:.1f}" for px, py in poly) + "Z"

    cx, cy, r = nail
    nail_d = f"M{cx + ox:.1f},{cy + oy - r:.1f} L{cx + ox + r:.1f},{cy + oy:.1f} L{cx + ox:.1f},{cy + oy + r:.1f} L{cx + ox - r:.1f},{cy + oy:.1f}Z"
    stops = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops_def)
    glow_filter = (
        '<filter id="g" x="-10%" y="-60%" width="120%" height="220%">'
        '<feGaussianBlur stdDeviation="6" result="b"/>'
        '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
        if glow else ""
    )
    fattr = ' filter="url(#g)"' if glow else ""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H:.0f}" width="{W:.0f}" height="{H:.0f}" role="img" aria-label="Hefest">
<title>Hefest</title>
<defs><linearGradient id="ichor" gradientUnits="userSpaceOnUse" x1="{ox - 22}" y1="0" x2="{ox + width}" y2="0">{stops}</linearGradient>{glow_filter}</defs>
<g fill="{letter_color}">{"".join(f'<path d="{path(p)}"/>' for p in steel)}</g>
<g fill="url(#ichor)"{fattr}>{"".join(f'<path d="{path(p)}"/>' for p in gold)}<path d="{nail_d}"/></g>
</svg>
'''


def to_png(steel, gold, nail, width, letter_color, glow, stops_def, scale=2):
    W = int((width + 2 * PAD_X + 22) * scale)
    H = int((CAP + 2 * PAD_Y) * scale)
    ox, oy = (PAD_X + 22) * scale, PAD_Y * scale

    def sc(poly):
        return [(px * scale + ox, py * scale + oy) for px, py in poly]

    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for p in steel:
        d.polygon(sc(p), fill=letter_color)

    # gold mask
    mask = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(mask)
    for p in gold:
        md.polygon(sc(p), fill=255)
    cx, cy, r = nail
    md.polygon(sc([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]), fill=255)

    # horizontal gradient
    grad = Image.new("RGB", (W, 1))
    def hexrgb(h):
        return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    for xx in range(W):
        t = xx / (W - 1)
        for (o0, c0), (o1, c1) in zip(stops_def, stops_def[1:]):
            if o0 <= t <= o1:
                k = (t - o0) / (o1 - o0)
                a, b = hexrgb(c0), hexrgb(c1)
                grad.putpixel((xx, 0), tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3)))
                break
    grad = grad.resize((W, H))
    if glow:
        halo = mask.filter(ImageFilter.GaussianBlur(9 * scale)).point(lambda v: int(v * 0.85))
        img = Image.alpha_composite(img, Image.merge("RGBA", (*grad.split(), halo)))
    img = Image.alpha_composite(img, Image.merge("RGBA", (*grad.split(), mask)))
    return img


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    steel, gold, nail, width = build()
    for variant, color, glow, stops in (("dark", IVORY, True, GOLD_STOPS), ("light", GRAPHITE, False, GOLD_STOPS_LIGHT)):
        with open(os.path.join(OUT, f"hefest-wordmark-{variant}.svg"), "w", encoding="utf-8") as f:
            f.write(to_svg(steel, gold, nail, width, color, glow, stops))
        to_png(steel, gold, nail, width, color, glow, stops).save(os.path.join(OUT, f"hefest-wordmark-{variant}@2x.png"), optimize=True)
    print("width", width)
