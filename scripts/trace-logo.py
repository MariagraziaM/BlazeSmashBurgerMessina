import numpy as np, potrace
from PIL import Image, ImageFilter
im=Image.open('/tmp/claude-0/assets/af_logo.jpg').convert('RGB')
S=4
big=im.resize((im.width*S,im.height*S),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
a=np.asarray(big).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
lum=0.299*r+0.587*g+0.114*b
orange=(r>170)&(r-b>90)&(g>60)
dark=(lum<110)&~orange
def trace(mask):
    bm=potrace.Bitmap(~mask)
    path=bm.trace(turdsize=20,alphamax=1.0,opticurve=True,opttolerance=0.2)
    d=[]
    for c in path:
        sp=c.start_point; d.append(f"M{sp.x/S:.2f} {sp.y/S:.2f}")
        for seg in c.segments:
            if seg.is_corner: d.append(f"L{seg.c.x/S:.2f} {seg.c.y/S:.2f}L{seg.end_point.x/S:.2f} {seg.end_point.y/S:.2f}")
            else: d.append(f"C{seg.c1.x/S:.2f} {seg.c1.y/S:.2f} {seg.c2.x/S:.2f} {seg.c2.y/S:.2f} {seg.end_point.x/S:.2f} {seg.end_point.y/S:.2f}")
        d.append("Z")
    return "".join(d)
dd=trace(dark); do=trace(orange)
ys,xs=np.where(dark|orange); x0,y0,x1,y1=xs.min()/S-4,ys.min()/S-4,xs.max()/S+4,ys.max()/S+4
vb=f"{x0:.1f} {y0:.1f} {x1-x0:.1f} {y1-y0:.1f}"
open('logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><path fill="#111111" fill-rule="evenodd" d="{dd}"/><path fill="#F7931E" fill-rule="evenodd" d="{do}"/></svg>')
print(vb, len(dd), len(do))
# sample orange color
print(np.median(np.asarray(im)[ (lambda A:(A[...,0]>170)&(A[...,0]-A[...,2]>90))(np.asarray(im).astype(int)) ],axis=0))
