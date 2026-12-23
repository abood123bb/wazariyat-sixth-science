#!/usr/bin/env python3
"""Render selected, source-indexed biology textbook pages as optimized image scans."""
import argparse, json, os
import fitz
from PIL import Image, ImageChops

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--pdf",required=True)
    ap.add_argument("--sources",required=True)
    ap.add_argument("--out",required=True)
    args=ap.parse_args()
    with open(args.sources,encoding="utf-8") as f: data=json.load(f)
    bio=next((s for s in data.get("subjects",[]) if s.get("id")=="biology"),None)
    if not bio: raise SystemExit("biology subject missing in sources.json")
    figures=bio.get("textbookFigures",[])
    pages=sorted({int(x.get("pdfPage") or int(x["page"])+1) for x in figures})
    doc=fitz.open(args.pdf)
    os.makedirs(args.out,exist_ok=True)
    made=0
    for page_no in pages:
        if page_no<1 or page_no>len(doc): raise SystemExit(f"page out of range: {page_no}")
        page=doc[page_no-1]
        pix=page.get_pixmap(matrix=fitz.Matrix(1.65,1.65),alpha=False)
        image=Image.frombytes("RGB",[pix.width,pix.height],pix.samples)
        # Remove only the blank outer paper margin; retain all printed text and drawings.
        gray=image.convert("L")
        mask=gray.point(lambda p: 255 if p<248 else 0)
        bbox=mask.getbbox()
        if bbox:
            x0,y0,x1,y1=bbox
            pad=16
            bbox=(max(0,x0-pad),max(0,y0-pad),min(image.width,x1+pad),min(image.height,y1+pad))
            image=image.crop(bbox)
        image.thumbnail((1200,1600),Image.Resampling.LANCZOS)
        out=os.path.join(args.out,f"page-{page_no:03d}.webp")
        image.save(out,"WEBP",quality=83,method=6)
        made+=1
    print(f"Rendered {made} unique scanned pages from {len(doc)}-page textbook.")
    if made!=len(pages): raise SystemExit("not all selected pages rendered")
if __name__=="__main__": main()
