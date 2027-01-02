import sys, glob
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
frames=[]
for p in sorted(glob.glob(src+'/*.png')):
    im=Image.open(p).convert('RGBA')
    a=im.getchannel('A').point(lambda v:255 if v>100 else 0)
    big=a.filter(ImageFilter.MaxFilter(15))
    o=Image.new('RGBA',im.size,(0,0,0,0))
    o.paste((255,255,255,255),mask=big)
    o.alpha_composite(im)
    frames.append(o)
# GIF: 1 bit de transparência
pal=[]
for o in frames:
    al=o.getchannel('A')
    rgb=o.convert('RGB').quantize(255, method=Image.Quantize.MEDIANCUT)
    p=rgb.copy(); pal_=p.getpalette()[:765]+[0,0,0]; p.putpalette(pal_)
    mask=al.point(lambda v:255 if v<128 else 0)
    p.paste(255,mask=mask)
    pal.append(p)
pal[0].save(out, save_all=True, append_images=pal[1:], duration=67, loop=0, transparency=255, disposal=2)
frames[0].save(out.replace('.gif','_quadro.png'))
