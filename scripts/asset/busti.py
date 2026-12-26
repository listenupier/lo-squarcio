"""Busti 3:4 degli eroi generici, ricavati dalle figure di fronte del pacchetto P1 (stessa posa e luce dei cinque eroi della home).
Uso: python3 scripts/asset/busti.py <cartella p1-kit/assets/> art/volti <cartella modelli>   (servono opencv-python-headless e ncnn)
Nelle figure il volto è largo circa 350 punti: ingrandito e basta era sfocato nella Scheda. Lo rende nitido Real-ESRGAN x4plus (BSD-3),
file realesrgan-x4plus.param e .bin, dentro il pacchetto pip realesrgan-ncnn-py. Circa 13 secondi a volto, senza scheda video."""
import cv2,glob,ncnn,os,numpy as np,sys
from PIL import Image
K=sys.argv[1].rstrip('/')+'/';O=sys.argv[2]
B=np.array([15,16,17],np.float32) # nero caldo, bgr
L,H=720,960
RETE=ncnn.Net()
def nitido(c):
    p=cv2.resize(c,(228,304),interpolation=cv2.INTER_AREA)[...,::-1].transpose(2,0,1).astype(np.float32)/255
    p=np.ascontiguousarray(p);m=ncnn.Mat(p) # ncnn legge p senza copiarlo: deve restare vivo fino alla fine
    e=RETE.create_extractor();e.input('data',m);_,o=e.extract('output')
    q=np.clip(np.array(o).transpose(1,2,0)[...,::-1]*255,0,255).astype(np.uint8)
    # un quarto dell'originale: tiene la grana della pittura, altrimenti la pelle sembra plastica
    return cv2.addWeighted(cv2.resize(q,(L,H),interpolation=cv2.INTER_AREA),.75,cv2.resize(c,(L,H),interpolation=cv2.INTER_LANCZOS4),.25,0)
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
    c=nitido(C[y0:y0+h,x0:x0+w]).astype(np.float32)
    yy=np.clip((np.arange(H)-600)/345,0,1)[:,None,None];xx=np.clip(np.minimum(np.arange(L),L-1-np.arange(L))/75,0,1)[None,:,None]
    k=(1-yy**1.5)*(xx*xx*(3-2*xx));fine=np.array([7,8,9],np.float32)
    c=(c-B)*k+fine
    Image.fromarray(np.clip(c,0,255).astype(np.uint8)[...,::-1]).save(f'{O}/{n}.webp',quality=84,method=6)
    return n,round(m,3),s
if __name__=='__main__':
    os.makedirs(O,exist_ok=True)
    M=sys.argv[3].rstrip('/')+'/realesrgan-x4plus.';RETE.load_param(M+'param');RETE.load_model(M+'bin')
    for f in sorted(glob.glob(K+'volti/*.png')):
        r=uno(f)
        if r[1]<.97:print(r)
