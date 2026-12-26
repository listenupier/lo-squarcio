"""Ricava dal fondale di Vessarak la nave appesa e il porto senza nave (js/giochi.js).
Nessun disegno nuovo: stessa immagine, separata in due strati. Uso: python3 scripts/giochi-nave.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
K=3; X0,Y0,W,H=1000,112,558,314           # ritaglio 16:9 del fondale; K = ingrandimento
src=Image.open('art/scontro/strato-02-fondale.webp').convert('RGB').crop((X0,Y0,X0+W,Y0+H)).resize((W*K,H*K),Image.LANCZOS)
a=np.asarray(src).astype(np.float32); h,w=a.shape[:2]; ox=(1280-X0)*K; oy=(130-Y0)*K
arco=[(140,1100),(140,560),(146,500),(165,430),(200,360),(250,302),(310,258),(370,228),(430,211),(500,206),(560,212),(610,236),(650,270),(685,325),(706,400),(714,480),(722,560),(722,1100)]
P=[(x+ox,y+oy) for x,y in arco]
m=Image.new('L',(w,h),0); ImageDraw.Draw(m).polygon(P,fill=255)
dentro=np.asarray(m)>0; piuma=np.asarray(m.filter(ImageFilter.GaussianBlur(3))).astype(np.float32)/255
# nebbia dentro l'arco: toni letti dove la nave non copre, in tre colonne, e sfumati tra loro
riga=np.arange(240,961,60)
SX=[112,114,112,108,102,98,94,89,82,76,70,65,63]; CE=[116,119,117,111,102,96,91,87,81,76,70,68,66]; DX=[106,93,83,73,72,72,73,72,68,65,62,58,55]
k=np.hanning(81);k/=k.sum()
col=[np.convolve(np.pad(np.interp(np.arange(h)-oy,riga,q),40,'edge'),k,'valid') for q in (SX,CE,DX)]
t=np.clip((np.arange(w)-(ox+190))/240,0,1); u=np.clip((np.arange(w)-(ox+430))/200,0,1); u=u*u*(3-2*u)
tono=(col[0][:,None]*(1-t)+col[1][:,None]*t)*(1-u)+col[2][:,None]*u
neb=tono[...,None]*np.array((.965,1.012,1.0),np.float32)
porto=a*(1-piuma[...,None])+neb*piuma[...,None]
# la nave: quanto è più scura della nebbia
nero=np.array((17,18,20),np.float32); lum=lambda z:z.mean(-1)
al=np.clip((lum(neb)-lum(a)-9)/(lum(neb)-51),0,1); al[~dentro]=0
gx0,gx1=ox+150,ox+680; al[:,:gx0]=0; al[:,gx1:]=0; al[oy+835:]=0
al*=np.clip((oy+835-np.arange(h))/30,0,1)[:,None]
top=oy+262; al[:top]=0
# si toglie il ponte lontano dietro la nave
yy,xx=np.mgrid[:h,:w]; lontano=(yy<oy+455)&((np.abs(xx-(ox+353))>12)&(np.abs(xx-(ox+468))>12)); al[lontano]=0
al[(xx>ox+596)&(yy<oy+600)]*=np.clip((al[(xx>ox+596)&(yy<oy+600)]-.35)*3,0,1)
# catene allungate verso l'alto, così la nave può scendere
su=300; pezzo=al[top+30:top+130].copy(); alto=np.concatenate([pezzo,pezzo[::-1]]*2)[-(su+30):]
box=al[top+30:oy+840,gx0:gx1]; ALPHA=np.concatenate([alto[:,gx0:gx1],box]); 
nave=np.zeros((*ALPHA.shape,4),np.uint8); nave[...,:3]=nero.astype(np.uint8); nave[...,3]=(np.clip(ALPHA*1.12,0,1)*255).astype(np.uint8)
Image.fromarray(nave).save('art/giochi/nave.webp',quality=88)
Image.fromarray(np.clip(porto,0,255).astype(np.uint8)).save('art/giochi/porto.webp',quality=84)
# numeri per il CSS, in centesimi del quadro
print('nave: left %.2f%% top %.2f%% width %.2f%% height %.2f%%'%(gx0/w*100,(top+30-len(alto))/h*100,(gx1-gx0)/w*100,ALPHA.shape[0]/h*100))
print('arco: polygon('+','.join('%.2f%% %.2f%%'%(x/w*100,min(100,y/h*100)) for x,y in P)+')')
