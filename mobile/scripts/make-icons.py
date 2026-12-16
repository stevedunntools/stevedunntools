"""Draws the app icon and writes every image file made from it.

The icon is "closing the gap": the distance between the two sides narrowing
each round, down to a deal (the green dot). Run from the mobile folder:

    python3 scripts/make-icons.py

Needs Pillow (pip install pillow). Change the numbers here, not the PNGs.
"""
import os
from PIL import Image, ImageDraw

NAVY = (0x2D, 0x30, 0x47)          # the adaptive-icon and splash background in app.json
TOP, BOTTOM = (0x3A, 0x3F, 0x5C), (0x23, 0x26, 0x3A)
BLUE, GREEN, WHITE = (0x4A, 0x90, 0xD9), (0x34, 0xC7, 0x7B), (255, 255, 255)

# The mark on a 1024 grid: (centre x, half height, opacity) for each bar, then the dot.
BARS = [(238, 300, 0.5), (420, 205, 0.75), (602, 110, 1.0)]
BAR_WIDTH = 124
DOT = (790, 512, 70)
MARK_CENTRE = ((238 - BAR_WIDTH / 2) + (790 + 70)) / 2   # so the mark can be centred when scaled

SS = 4  # draw large, then shrink, for smooth edges


def mark(size, scale=1.0, bar=BLUE, dot=GREEN, background=None):
    """The mark, `scale` of its full-icon size, centred on a square canvas."""
    w = size * SS
    k = w / 1024 * scale
    canvas = Image.new("RGBA", (w, w), (0, 0, 0, 0))
    if background == "gradient":
        for y in range(w):
            t = y / (w - 1)
            ImageDraw.Draw(canvas).line(
                [(0, y), (w, y)], fill=tuple(round(TOP[i] + (BOTTOM[i] - TOP[i]) * t) for i in range(3)) + (255,))

    def px(x):  # grid x to canvas x, keeping the mark centred
        return w / 2 + (x - MARK_CENTRE) * k

    def py(y):
        return w / 2 + (y - 512) * k

    for cx, half, opacity in BARS:
        layer = Image.new("RGBA", (w, w), (0, 0, 0, 0))
        ImageDraw.Draw(layer).rounded_rectangle(
            [px(cx - BAR_WIDTH / 2), py(512 - half), px(cx + BAR_WIDTH / 2), py(512 + half)],
            radius=BAR_WIDTH / 2 * k, fill=bar + (round(255 * opacity),))
        canvas = Image.alpha_composite(canvas, layer)
    cx, cy, r = DOT
    ImageDraw.Draw(canvas).ellipse([px(cx - r), py(cy - r), px(cx + r), py(cy + r)], fill=dot + (255,))
    return canvas.resize((size, size), Image.LANCZOS)


def main():
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "images")
    store = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "store-assets")
    os.makedirs(store, exist_ok=True)

    # iPhone icon and the default: a full square with no transparency (the phone rounds the corners).
    mark(1024, background="gradient").convert("RGB").save(os.path.join(out, "icon.png"))
    # Android draws its own shape and may crop to the middle two-thirds, so the mark is smaller here.
    mark(1024, scale=0.58).save(os.path.join(out, "android-icon-foreground.png"))
    # Android's single-colour "themed icon": only the shape matters.
    mark(1024, scale=0.58, bar=WHITE, dot=WHITE).save(os.path.join(out, "android-icon-monochrome.png"))
    # Opening screen: the mark alone, on the navy set in app.json.
    mark(512, scale=1.25).save(os.path.join(out, "splash-icon.png"))
    mark(48, background="gradient").convert("RGB").save(os.path.join(out, "favicon.png"))
    # Google Play asks for a 512 x 512 icon to be uploaded with the listing.
    mark(512, background="gradient").convert("RGB").save(os.path.join(store, "google-play-icon-512.png"))


if __name__ == "__main__":
    main()
