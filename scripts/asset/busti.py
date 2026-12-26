"""Busti 3:4 degli eroi generici, ricavati dalle figure di fronte del pacchetto P1 (stessa posa e luce dei cinque eroi della home).
Uso: python3 scripts/asset/busti.py <cartella p1-kit/assets/> art/volti   (serve opencv-python-headless)"""
import cv2,glob,os,numpy as np,sys
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
K=sys.argv[1].rstrip('/')+'/';O=sys.argv[2]
B=np.array([15,16,17],np.float32) # nero caldo, bgr
def uno(f):
    n=os.path.basename(f)[:-4]
    v=cv2.imread(f);F=cv2.imread(f'{K}personaggi/{n}-fronte.png',-1)
    a=F[...,3:].astype(np.float32)/255;C=(F[...,:3]*a+B*(1-a)).astype(np.uint8)
    P=500;C=cv2.copyMakeBorder(C,P,P,P,P,cv2.BORDER_CONSTANT,value=[15,16,17])
    z=C[P-100:P+800:2,P:P+1200:2];best=(-1,)
    for s in range(280,460,10):
        t=cv2.resize(v,(s//2,s//2),interpolation=cv2.INTER_AREA);r=cv2.matchTemplate(z,t,cv2.TM_CCOEFF_NORMED);_,m,_,l=cv2.minMaxLoc(r)
        if m>best[0]:best=(m,s,l[0]*2+P,l[1]*2+P-100)
    m,s,x,y=best
    # busto 3:4: stesso volto, più aria sopra e più petto sotto
    w=int(s*1.06);h=w*4//3;x0=x-int(s*.03);y0=y-int(s*.16)
    c=cv2.resize(C[y0:y0+h,x0:x0+w],(480,640),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    yy=np.clip((np.arange(640)-400)/230,0,1)[:,None,None];xx=np.clip(np.minimum(np.arange(480),479-np.arange(480))/50,0,1)[None,:,None]
    k=(1-yy**1.5)*(xx*xx*(3-2*xx));fine=np.array([7,8,9],np.float32)
    c=(c-B)*k+fine
    Image.fromarray(np.clip(c,0,255).astype(np.uint8)[...,::-1]).save(f'{O}/{n}.webp',quality=84,method=6)
    return n,round(m,3),s
if __name__=='__main__':
    os.makedirs(O,exist_ok=True)
    with ProcessPoolExecutor(4) as e:
        for r in e.map(uno,sorted(glob.glob(K+'volti/*.png'))):
            if r[1]<.97:print(r)
