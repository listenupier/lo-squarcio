import cv2
from base import *
from scipy.optimize import minimize
P,T,UV,tex=carica();TS=2048
D='/mnt/project-files/baratro/stile-v4/p0-haldrim/assets/personaggi/borin-'
def fit(nome,q0):
    A=np.array(Image.open(D+nome+'.png').convert('RGBA'));al=A[...,3]>128;ys,xs=np.where(al);k=240/(ys.max()-ys.min());M=np.array(Image.fromarray(al).resize((int(A.shape[1]*k),int(A.shape[0]*k))));H,W=M.shape
    def err(q):
        r,u,v=assi(q[0],q[1]);Z,I,B=raster(q[3]+P@r*q[2],q[4]-P@u*q[2],P@v,T,W,H);S=I>=0;return 1-(S&M).sum()/(S|M).sum()
    c=[xs.mean()*k,(ys.min()+ys.max())/2*k];best=min((err([a,e,240,*c]),a,e) for a in q0 for e in (.2,.5));q=[best[1],best[2],240,*c]
    for _ in range(3): R=minimize(err,q,method='Nelder-Mead',options=dict(initial_simplex=np.array([q]+[np.array(q)+d for d in np.diag([.15,.15,8,5,5])]),maxiter=200));q=R.x
    print(nome,R.fun,q);return A,np.array([q[0],q[1],*(q[2:]/k)])
def gris(im,m): g=cv2.cvtColor(im,cv2.COLOR_RGB2GRAY).astype('f4');mu=cv2.GaussianBlur(g*m,(0,0),40)/(cv2.GaussianBlur(m.astype('f4'),(0,0),40)+1e-3);d=(g-mu)*m;sd=np.sqrt(cv2.GaussianBlur(d*d,(0,0),40)/(cv2.GaussianBlur(m.astype('f4'),(0,0),40)+1e-3))+4;return np.clip(128+45*d/sd,0,255).astype('u1')*m
def flusso(A,c):
    H,W=A.shape[:2];al=A[...,3]>128;r,u,v=assi(c[0],c[1]);Z,I,B=raster(c[3]+P@r*c[2],c[4]-P@u*c[2],P@v,T,W,H);im=rende(P,T,UV,tex,c[0],c[1],W,H,*c[2:]);S=I>=0
    f=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);f.setFinestScale(2);F=f.calc(gris(im,S.astype('u1')),gris(A[...,:3],al.astype('u1')),None)
    w=(S&al).astype('f4');F=cv2.GaussianBlur(np.clip(F,-60,60)*w[...,None],(0,0),9)/(cv2.GaussianBlur(w,(0,0),9)[...,None]+1e-3);print('flusso medio',np.abs(F[S]).mean());return Z,F,im,S&al
# mappa dei texel
X,Y=UV[:,0]*TS,(1-UV[:,1])*TS;_,I,B=raster(X-.5,Y-.5,np.zeros(len(X)),T,TS,TS)
N=np.zeros_like(P);g=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
_,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel();NN=np.zeros((inv.max()+1,3));[np.add.at(NN,inv[T[:,i]],g) for i in range(3)];N=NN[inv];N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
k=I>=0;t=T[I[k]];b=B[k];w3=np.c_[1-b.sum(1),b];mix=lambda Q:sum(Q[t[:,i]]*w3[:,i:i+1] for i in range(3))
PP,NNN=mix(P),mix(N);NNN/=np.linalg.norm(NNN,axis=1)[:,None]+1e-9
base=cv2.resize(tex,(TS,TS),interpolation=cv2.INTER_CUBIC).astype('f4')[k]
def campo(A,Z,F,c,Q,n,tol,vieta=None):
    r,u,v=assi(c[0],c[1]);x,y=c[3]+Q@r*c[2],c[4]-Q@u*c[2];xi,yi=np.clip(np.round(x).astype(int),0,A.shape[1]-1),np.clip(np.round(y).astype(int),0,A.shape[0]-1)
    ok=np.abs(Z[yi,xi]-Q@v)<tol;fx=F[yi,xi];mx,my=(x+fx[:,0]).astype('f4'),(y+fx[:,1]).astype('f4')
    def sam(im): # a pezzi per il limite di remap
        o=[cv2.remap(im,mx[i:i+30000,None],my[i:i+30000,None],cv2.INTER_LINEAR) for i in range(0,len(mx),30000)];return np.concatenate(o)[:,0]
    col=sam(A[...,:3].astype('f4'));a=sam(cv2.erode(A[...,3],np.ones((7,7),'u1')).astype('f4'))/255
    if vieta is not None: ok=ok&(sam(vieta)<.1)
    stretto=np.abs(Z[yi,xi]-Q@v)<.004;nv=np.where(stretto,np.abs(n@v),n@v);w=np.clip((nv-.12)/.35,0,1)**1.2*ok*(a>.95);return col,w
out=base.copy();fr,cf=fit('fronte',(5.4,5.65,5.9));re,cr=fit('retro',(2.2,2.5,2.8,3.1,3.4,3.7,4.0));np.save('cam2.npy',np.array([cf,cr]))
Z,F,imf,ov=flusso(fr,cf)
# tinta di fondo: porto i colori del modello su quelli del dipinto
a,bq=np.log(imf[ov]+4.),np.log(fr[ov][:,:3]+4.);G=[np.polyfit(a[:,i],bq[:,i],1) for i in range(3)];print(G)
qa=np.linspace(0,100,64);out=np.stack([np.interp(base[:,i],np.maximum.accumulate(np.percentile(imf[ov][:,i],qa)+np.arange(64)*1e-3),np.percentile(fr[ov][:,i],qa)) for i in range(3)],1)
Zr,Fr,_,_=flusso(re,cr)
cap=(PP[:,1]>.22)
strati=[]
c1,w1=campo(re,Zr,Fr,cr,PP,NNN,.02);strati.append((c1,w1*.9))
asc=np.zeros(fr.shape[:2],'f4');K=1200/615.4
cv2.fillPoly(asc,[(np.array([(170,352),(228,398),(246,428),(300,432),(302,520),(255,525),(205,490),(232,470),(238,448),(196,412),(143,360),(148,340)])*K).astype('i4')],1.)
manod=np.zeros(fr.shape[:2],'f4');cv2.fillPoly(manod,[(np.array([(168,372),(212,372),(228,392),(220,425),(185,425)])*K).astype('i4')],1.);asc=np.clip(asc-manod,0,1);asc=cv2.dilate(asc,np.ones((9,9)))
testa=PP[:,1]>.33;sp=lambda q:np.where(testa[:,None],q*np.array([-1,1,1])+np.array([-.028,0,0]),q*np.array([-1,1,1]));sn=lambda q:q*np.array([-1,1,1])
c2,w2=campo(fr,Z,F,cf,sp(PP),sn(NNN),np.where(testa,.07,.03),asc);strati.append((c2,w2*(.98)))
c3,w3_=campo(fr,Z,F,cf,PP,NNN,np.where(testa,.03,.012),asc);strati.append((c3,w3_))
for c,w in strati: out=out*(1-w[:,None])+c*w[:,None]
from scipy.spatial import cKDTree
cop=1-np.prod([1-w for c,w in strati],axis=0);rng=np.random.default_rng(1);bc=np.stack([np.interp(base[:,i],np.arange(256),np.arange(256)) for i in range(3)],1)
si=np.where(cop>.85)[0];si=rng.choice(si,min(90000,len(si)),False);tr=cKDTree(PP[si]);no=np.where(cop<.85)[0];dd,ii=tr.query(PP[no],k=24,workers=4)
mp=out[si][ii].mean(1);mb=bc[si][ii].mean(1);loc=np.clip(bc[no]*np.clip((mp+6)/(mb+6),.4,4),0,255);loc=.55*loc+.45*mp
q=np.clip(cop[no]/.85,0,1)[:,None];out[no]=out[no]*q+loc*(1-q)
O=np.zeros((TS,TS,3),'f4');O[k]=out;m=k.astype('u1')
for _ in range(6): # margine attorno alle isole
    d=cv2.dilate(m,np.ones((3,3),'u1'));bl=cv2.blur(O*m[...,None],(3,3))/(cv2.blur(m.astype('f4'),(3,3))[...,None]+1e-6);n=(d>0)&(m==0);O[n]=bl[n];m=d
O=np.clip(O,0,255).astype('u1');Image.fromarray(O).save('pelle.png');dbg=fr[...,:3].copy();dbg[asc>.5]=(255,0,0);Image.fromarray(dbg).resize((600,600)).save('asc.png')
S=Image.new('RGB',(3600,1200),(90,90,90));x=0
S.paste(Image.fromarray(rende(P,T,UV,O,cf[0],cf[1],1200,1200,*cf[2:])).crop((250,50,850,1150)),(0,0));S.paste(Image.fromarray(rende(P,T,UV,O,cr[0],cr[1],1200,1200,*cr[2:])).crop((250,50,850,1150)),(600,0))
for i,(az,el) in enumerate([(0,.1),(.7,.5),(1.57,.1),(3.14,.3)]): S.paste(Image.fromarray(rende(P,T,UV,O,az,el,600,1100,1000,300,550)),(1200+i*600,0))
S.save('v2.jpg')
