#!/usr/bin/env python3
"""Extract separate illustration crops from the scanned Iraqi biology textbook."""
import argparse, json
from pathlib import Path
import fitz
import cv2
import numpy as np
from PIL import Image

def regions_for_page(page):
    pix=page.get_pixmap(matrix=fitz.Matrix(2.2,2.2),alpha=False)
    rgb=np.frombuffer(pix.samples,dtype=np.uint8).reshape(pix.height,pix.width,3)
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV)
    _,sat,val=cv2.split(hsv)
    mask=((sat>55)&(val>55)&(val<250)).astype(np.uint8)*255
    height,width=mask.shape
    mask[:int(height*.035)]=0
    mask[int(height*.94):]=0
    kernel=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))
    mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,kernel,iterations=1)
    count,_,stats,_=cv2.connectedComponentsWithStats(mask,8)
    rects=[]
    for x,y,w,h,area in stats[1:count]:
        if area<width*height*.012 or w<width*.12 or h<height*.11: continue
        if w>width*.88 and h<height*.13: continue
        rects.append([int(x),int(y),int(x+w),int(y+h),int(area)])
    rects.sort(key=lambda r:(r[1],r[0]))
    merged=[]
    for x0,y0,x1,y1,area in rects:
        target=None
        for box in merged:
            if x0<box[2]+35 and x1>box[0]-35 and y0<box[3]+45 and y1>box[1]-45:
                target=box;break
        if target is None: merged.append([x0,y0,x1,y1,area])
        else:
            target[0]=min(target[0],x0);target[1]=min(target[1],y0)
            target[2]=max(target[2],x1);target[3]=max(target[3],y1);target[4]+=area
    cleaned=[]
    for x0,y0,x1,y1,area in merged:
        if y1-y0<height*.11 or x1-x0<width*.12 or area<width*height*.012: continue
        cleaned.append((x0,y0,x1,y1,area))
    return rgb,cleaned,sum(a for *_,a in cleaned)

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--pdf',required=True);ap.add_argument('--sources',required=True);ap.add_argument('--out',required=True)
    args=ap.parse_args()
    data=json.loads(Path(args.sources).read_text(encoding='utf-8'))
    bio=next((s for s in data.get('subjects',[]) if s.get('id')=='biology'),None)
    if not bio: raise SystemExit('biology subject missing in sources.json')
    doc=fitz.open(args.pdf);out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
    cache={}
    def result(n):
        if n not in cache and 1<=n<=len(doc): cache[n]=regions_for_page(doc[n-1])
        return cache.get(n)
    records=bio.get('textbookFigures',[]);total=0
    for record_index,item in enumerate(records,1):
        candidates=list(dict.fromkeys([int(item.get('pdfPage') or int(item['page'])+1),int(item['page'])]))
        options=[(result(n)[2],n) for n in candidates if result(n)]
        if not options: item['imageCrops']=[];continue
        _,chosen=max(options);rgb,boxes,_=result(chosen);height,width=rgb.shape[:2];images=[]
        for idx,(x0,y0,x1,y1,area) in enumerate(boxes,1):
            px,py=int(width*.025),int(height*.025)
            x0,y0=max(0,x0-px),max(0,y0-py);x1,y1=min(width,x1+px),min(height,y1+py)
            # A full-width top component is usually the main printed figure plus
            # colored text below it; keep the illustration band, not the page text.
            if x1-x0>width*.88 and y0<height*.12 and y1-y0>height*.30:
                y1=min(y1,int(height*.43))
            crop=Image.fromarray(rgb[y0:y1,x0:x1]);crop.thumbnail((1200,1200),Image.Resampling.LANCZOS)
            name=f'figure-{record_index:03d}-p{chosen:03d}-{idx:02d}.webp'
            crop.save(out/name,'WEBP',quality=88,method=6)
            images.append(f'./images/biology/figures/{name}');total+=1
        item['imageCrops']=images;item['imageSourcePdfPage']=chosen
    Path(args.sources).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    if total<100: raise SystemExit(f'Only {total} figure crops generated; expected at least 100')
    print(f'Extracted {total} illustration crops for {len(records)} textbook entries; processed {len(cache)} candidate pages.')
if __name__=='__main__': main()
