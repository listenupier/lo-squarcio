import sys
from PIL import Image,ImageDraw
L=sys.argv[2:];w,h=900,506
o=Image.new('RGB',(w*2,h*((len(L)+1)//2)))
for k,f in enumerate(L):
    i=Image.open(f'art/{f}.webp').convert('RGB').resize((w,h)).point(lambda v:min(255,int(v*1.35+8)));d=ImageDraw.Draw(i)
    for t in range(1,10):
        d.line([(w*t/10,0),(w*t/10,h)],fill=(0,170,170));d.line([(0,h*t/10),(w,h*t/10)],fill=(170,120,0));d.text((w*t/10+2,2),str(t*10),fill=(0,255,255));d.text((2,h*t/10+1),str(t*10),fill=(255,200,0))
    d.text((20,16),f,fill=(255,255,255));o.paste(i,((k%2)*w,(k//2)*h))
o.save(sys.argv[1],quality=88)
