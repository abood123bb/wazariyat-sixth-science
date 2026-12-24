#!/usr/bin/env python3
"""Crop only original textbook figures linked to ministerial biology drawing cards."""
import argparse
from pathlib import Path
import fitz
from PIL import Image

# PDF page numbers are 1-based; boxes are normalized to each full page.
FIGURES = {
    "bio-prokaryotic-cell.webp": (11, (0.08, 0.30, 0.33, 0.80)),
    "bio-active-transport.webp": (29, (0.16, 0.30, 0.82, 0.45)),
    "bio-phagocytosis.webp": (29, (0.09, 0.55, 0.48, 0.65)),
    "bio-pinocytosis.webp": (29, (0.09, 0.69, 0.42, 0.85)),
    "bio-exocytosis.webp": (30, (0.15, 0.34, 0.65, 0.59)),
    "bio-simple-cuboidal.webp": (60, (0.34, 0.70, 0.56, 0.86)),
    "bio-stratified-cuboidal.webp": (63, (0.36, 0.70, 0.86, 0.94)),
    "bio-stratified-columnar.webp": (64, (0.22, 0.18, 0.57, 0.37)),
    "bio-fern-life-cycle.webp": (106, (0.22, 0.28, 0.73, 0.61)),
}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--pdf", required=True)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()
    doc = fitz.open(args.pdf)
    if len(doc) < 106:
        raise SystemExit(f"Unexpected biology textbook: only {len(doc)} pages")
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    for name, (page_no, box) in FIGURES.items():
        pix = doc[page_no - 1].get_pixmap(matrix=fitz.Matrix(3.2, 3.2), alpha=False)
        image = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        x0, y0, x1, y1 = box
        crop = image.crop((int(image.width*x0), int(image.height*y0),
                           int(image.width*x1), int(image.height*y1)))
        crop.thumbnail((1800, 1600), Image.Resampling.LANCZOS)
        crop.save(out / name, "WEBP", quality=94, method=6)
        print(f"{name}: original textbook page {page_no}, {crop.width}x{crop.height}")
    print(f"Generated {len(FIGURES)} original textbook crops.")
if __name__ == "__main__":
    main()
