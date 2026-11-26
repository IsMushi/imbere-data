"""Generate the committed QR code for the /share page.

The QR is a static SVG at `web/public/images/share-qr.svg`, so the share page needs no
runtime library, no network call and works offline. Regenerate it only if the public URL
changes:

    pip install qrcode
    python scripts/make_share_qr.py

Pass `--url` to target another address, and update `SHARE_URL` in
`web/app/share/page.tsx` to match — the page holds the same link as text beside the code.

Encoding choices: error correction M (15% recovery, still compact at 37 modules), a
4-module quiet zone on a white field, dark navy modules (#011f4e) on white for strong
scan contrast. No logo, gradient or rounded modules — those hurt scanning from a
projector at a distance.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import qrcode
from qrcode.constants import ERROR_CORRECT_M

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "web" / "public" / "images" / "share-qr.svg"
URL = "https://imberedata.vercel.app"
DARK = "#011f4e"


def svg_for(url: str) -> str:
    qr = qrcode.QRCode(error_correction=ERROR_CORRECT_M, border=4, box_size=1)
    qr.add_data(url)
    qr.make(fit=True)
    matrix = qr.get_matrix()
    n = len(matrix)

    # Merge each row's dark modules into horizontal runs so the path stays short.
    parts: list[str] = []
    for y, row in enumerate(matrix):
        x = 0
        while x < n:
            if not row[x]:
                x += 1
                continue
            start = x
            while x < n and row[x]:
                x += 1
            parts.append(f"M{start},{y}h{x - start}v1h-{x - start}z")

    return (
        '<svg xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {n} {n}" width="{n}" height="{n}" '
        f'role="img" aria-label="QR code for {url}" shape-rendering="crispEdges">'
        f'<rect width="{n}" height="{n}" fill="#ffffff"/>'
        f'<path d="{"".join(parts)}" fill="{DARK}" fill-rule="nonzero" stroke="none"/>'
        "</svg>\n"
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--url", default=URL, help=f"URL to encode (default: {URL})")
    args = parser.parse_args()
    OUT.write_text(svg_for(args.url), encoding="utf-8", newline="\n")
    print(f"Wrote {OUT.relative_to(ROOT)} for {args.url}")


if __name__ == "__main__":
    main()
