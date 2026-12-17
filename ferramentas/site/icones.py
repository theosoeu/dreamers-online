from PIL import Image, ImageDraw
def icone(n,mask=False):
    im=Image.new('RGB',(n,n),(29,33,71));d=ImageDraw.Draw(im);s=n/512
    pad=0 if not mask else 60
    r=int((150-pad*.3)*s);cx,cy=int(256*s),int(240*s)
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(255,243,214))
    o=int(70*s);d.ellipse([cx-r+o,cy-r-int(20*s),cx+r+o,cy+r-int(20*s)],fill=(29,33,71))
    for (x,y,rr) in [(150,380,8),(360,150,6),(390,330,5),(120,170,5)]:
        x,y,rr=int(x*s),int(y*s),max(1,int(rr*s));d.ellipse([x-rr,y-rr,x+rr,y+rr],fill=(200,190,255))
    return im
import sys;out=sys.argv[1]
for n in (96,180,192,512):icone(n).save(f'{out}/icone-{n}.png')
icone(512,True).save(f'{out}/icone-maskable-512.png')
