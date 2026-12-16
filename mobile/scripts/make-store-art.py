"""Draws the store listing artwork from the app's logo and writes it to store-assets/.

    python3 scripts/make-store-art.py

Needs Google Chrome (it renders the drawings) and Pillow. Sizes and safe areas
are Apple's "creative assets" specifications as read on December 15, 2026:
  header          3840 x 1646 PNG, key art inside 1646 x 661 at (1097, 493)
  search results  3840 x 2560,     key art inside 2168 x 1030 at (836, 765)
and Google Play's feature graphic, 1024 x 500. No transparency in any of them.
"""
import os, subprocess, tempfile
from PIL import Image

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "store-assets")
BLUE, GREEN = "#4A90D9", "#34C77B"
FONT = "-apple-system, 'SF Pro Display', 'Helvetica Neue', Helvetica, Arial, sans-serif"

# The logo on its own grid: bars as (left x, half height, opacity), 124 wide; the dot at x 614, radius 70.
BARS = [(0, 300, 0.5), (182, 205, 0.75), (364, 110, 1.0)]
MARK_W, MARK_H = 684, 600


def mark(x, cy, height, lead_in=0):
    """The logo with its left edge at x, centred on cy. `lead_in` adds that many
    taller, fainter bars to the left, as if the gap had been closing for a while."""
    k = height / MARK_H
    s = ""
    for i in range(lead_in, 0, -1):
        half = (300 + 95 * i) * k
        s += (f'<rect x="{x - 182 * i * k}" y="{cy - half}" width="{124 * k}" height="{2 * half}" '
              f'rx="{62 * k}" fill="{BLUE}" opacity="{0.5 * 0.62 ** i:.3f}"/>')
    for bx, half, opacity in BARS:
        s += (f'<rect x="{x + bx * k}" y="{cy - half * k}" width="{124 * k}" height="{2 * half * k}" '
              f'rx="{62 * k}" fill="{BLUE}" opacity="{opacity}"/>')
    return s + f'<circle cx="{x + 614 * k}" cy="{cy}" r="{70 * k}" fill="{GREEN}"/>'


def page(w, h, body):
    return (f'<!doctype html><meta charset="utf-8"><body style="margin:0;background:#23263A">'
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="display:block">'
            f'<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3F5C"/>'
            f'<stop offset="1" stop-color="#23263A"/></linearGradient></defs>'
            f'<rect width="{w}" height="{h}" fill="url(#g)"/>{body}</svg>')


def text(x, y, size, weight, fill, s):
    return (f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" letter-spacing="{-size * 0.015}">{s}</text>')


def render(name, w, h, body):
    with tempfile.TemporaryDirectory() as tmp:
        html, shot = os.path.join(tmp, "a.html"), os.path.join(tmp, "a.png")
        open(html, "w").write(page(w, h, body))
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                        f"--user-data-dir={os.path.join(tmp, 'profile')}", f"--window-size={w},{h}",
                        f"--screenshot={shot}", "file://" + html], check=True, capture_output=True)
        img = Image.open(shot).convert("RGB")  # RGB: no transparency
        assert img.size == (w, h), img.size
        img.save(os.path.join(OUT, name))
        print(name, img.size)


def main():
    os.makedirs(OUT, exist_ok=True)
    # Apple header: the store lays the app's name over this, so it is the logo alone, inside the safe area.
    k = 600 / MARK_H
    render("apple-header-3840x1646.png", 3840, 1646,
           mark(1920 - MARK_W * k / 2, 823, 600, lead_in=7))
    # Apple search results: logo and a short phrase, all inside the 2168 x 1030 safe area.
    render("apple-search-3840x2560.png", 3840, 2560,
           mark(900, 1280, 600, lead_in=5)
           + text(1720, 1225, 148, 700, "#FFFFFF", "Settlement math")
           + text(1720, 1398, 148, 700, "#FFFFFF", "for mediation day")
           + text(1725, 1530, 66, 500, "#8FC1F2", "15 calculators. No account. No ads."))
    # Google Play feature graphic.
    render("google-play-feature-1024x500.png", 1024, 500,
           mark(112, 250, 200, lead_in=2)
           + text(400, 232, 60, 700, "#FFFFFF", "Settlement math")
           + text(400, 302, 60, 700, "#FFFFFF", "for mediation day")
           + text(402, 356, 25, 500, "#8FC1F2", "15 calculators. No account. No ads."))


if __name__ == "__main__":
    main()
