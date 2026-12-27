"""Figure intere e grandi per la creazione del personaggio, dal pacchetto P1 (54 eroi generici, vista di fronte).
Uso: python3 scripts/asset/figure-creazione.py <cartella p1-kit/assets/personaggi> art/crea/figure
Quelle dello scontro (art/scontro/generici) sono alte 512 punti: a tutta altezza su un PC si vedono sfocate."""
import glob,os,sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
ALTA=1000
def uno(f):
    im=Image.open(f).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda a:255 if a>12 else 0).getbbox())
    im=im.resize((round(im.width*ALTA/im.height),ALTA),Image.LANCZOS) if im.height>ALTA else im
    n=os.path.basename(f).replace('-fronte.png','.webp');im.save(os.path.join(sys.argv[2],n),quality=80,alpha_quality=80,method=4)
    return n,im.size
if __name__=='__main__':
    os.makedirs(sys.argv[2],exist_ok=True)
    with ProcessPoolExecutor() as p:
        for r in p.map(uno,sorted(glob.glob(sys.argv[1].rstrip('/')+'/*-fronte.png'))):print(*r)
