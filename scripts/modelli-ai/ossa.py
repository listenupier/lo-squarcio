"""Mette le ossa a una figura intera fatta con l'IA (già alleggerita da alleggerisci.py) e scrive i file del gioco:
    python3 ossa.py leggero.glb intero_umano_m_guerriero
Scrive art/persona3d/{corpi,pezzi}/<nome>.bin, art/persona3d/pelle/<nome>.webp e pesi.jpg (colore = osso, da guardare sempre).
Si vede nel gioco con ?eroe=vero&interi=nuovi se il nome è in INTERI di js/persona3d.js.
Le articolazioni di OSSA si leggono a occhio sulla figura (altezza 1, centro 0, guarda +z, la sua destra è -x) e valgono solo per lei.
I pesi vengono dalla distanza misurata dentro il corpo: la mano non prende la gonna che ha accanto."""
import json,os,struct,sys
CASA=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,CASA+'/../corpi3d')
import numpy as np,scipy.sparse as sp,trimesh
from PIL import Image
from scipy.ndimage import binary_fill_holes
from scipy.sparse.csgraph import dijkstra
from base import raster,assi
G=CASA+'/../../art/persona3d/'
def leggi(p):
    s=trimesh.load(p,process=False);m=s.to_geometry() if hasattr(s,'to_geometry') else s
    P=np.array(m.vertices);U=np.array(m.visual.uv);T=np.array(m.faces).astype(np.int64);N=np.array(m.vertex_normals)
    R=lambda a:np.c_[-a[:,2],a[:,1],a[:,0]] # il davanti da +X a +Z
    P=R(P);N=R(N);a,b=P.min(0),P.max(0);P=(P-[(a[0]+b[0])/2,(a[1]+b[1])/2,0])/(b[1]-a[1]);P[:,2]-=0
    _,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel();nw=inv.max()+1;W=np.zeros((nw,3));W[inv]=P
    return P,N,U,T,inv,W,m
OSSA={'bacino':(None,(.01,-.01,.05)),'busto':('bacino',(.01,.07,.045)),'testa':('busto',(.01,.36,.03)),'manto':('busto',(.01,.30,-.05)),
'braccioD':('busto',(-.125,.265,.02)),'avambD':('braccioD',(-.195,.115,.02)),'manoD':('avambD',(-.195,-.02,.065)),
'braccioS':('busto',(.15,.265,.02)),'avambS':('braccioS',(.215,.115,.02)),'manoS':('avambS',(.215,-.02,.065)),
'cosciaD':('bacino',(-.07,-.05,.045)),'gambaD':('cosciaD',(-.085,-.245,.05)),'piedeD':('gambaD',(-.08,-.44,.005)),
'cosciaS':('bacino',(.09,-.05,.045)),'gambaS':('cosciaS',(.10,-.245,.05)),'piedeS':('gambaS',(.095,-.44,.005))}
NOMI=list(OSSA);ix=NOMI.index;J={n:np.array(o[1]) for n,o in OSSA.items()}
FINE={'bacino':[(-.05,-.03,.05),(.07,-.03,.05)],'busto':[(.01,.33,.03)],'testa':[(.01,.46,.03)],'braccioD':[J['avambD']],'avambD':[J['manoD']],'manoD':[(-.195,-.10,.08)],'braccioS':[J['avambS']],'avambS':[J['manoS']],'manoS':[(.215,-.10,.08)],
'cosciaD':[J['gambaD']],'gambaD':[J['piedeD']],'piedeD':[(-.085,-.48,.09)],'cosciaS':[J['gambaS']],'gambaS':[J['piedeS']],'piedeS':[(.10,-.48,.09)]}
ss=lambda t:(lambda k:k*k*(3-2*k))(np.clip(t,0,1))
def griglia(W,F,h):
    o=W.min(0)-3*h;n=np.ceil((W.max(0)-o)/h).astype(int)+3;V=np.zeros(n,bool)
    L=np.linalg.norm(W[F]-W[np.roll(F,1,1)],axis=2).max(1);k=np.ceil(L/h*2).astype(int)+1
    for q in np.unique(k):
        t=W[F[k==q]];a,b=np.meshgrid(np.arange(q+1),np.arange(q+1));s=a+b<=q;a=a[s]/q;b=b[s]/q
        p=t[:,None,0]*(1-a-b)[None,:,None]+t[:,None,1]*a[None,:,None]+t[:,None,2]*b[None,:,None];i=((p.reshape(-1,3)-o)/h).round().astype(int);V[tuple(i.T)]=True
    return binary_fill_holes(V),o
def distanze(file):
    P,N,U,T,inv,W,m=leggi(file);F=inv[T];h=.006;V,o=griglia(W,F,h);idx=-np.ones(V.shape,int);idx[V]=np.arange(V.sum());n=V.sum()
    r=[];c=[];w=[]
    for d in [(a,b,e) for a in (-1,0,1) for b in (-1,0,1) for e in (-1,0,1) if (a,b,e)>(0,0,0)]:
        a=idx[tuple(slice(max(0,-k),V.shape[i]-max(0,k)) for i,k in enumerate(d))];b=idx[tuple(slice(max(0,k),V.shape[i]-max(0,-k)) for i,k in enumerate(d))]
        q=(a>=0)&(b>=0);r.append(a[q]);c.append(b[q]);w.append(np.full(q.sum(),h*np.linalg.norm(d)))
    G=sp.coo_matrix((np.concatenate(w),(np.concatenate(r),np.concatenate(c))),(n,n)).tocsr();print('voxel',n)
    dentro=lambda p:idx[tuple(((np.array(p)-o)/h).round().astype(int).T)]
    D=np.full((len(NOMI),n),np.inf)
    for i,k in enumerate(NOMI):
        if k=='manto':continue
        a=np.array((.01,.405,.03)) if k=='testa' else J[k];s=np.concatenate([a+(np.array(e)-a)*np.linspace(.06,.94,60)[:,None] for e in FINE[k]]);q=np.unique(dentro(s));q=q[q>=0];assert len(q)>4,(k,len(q))
        D[i]=dijkstra(G,directed=False,indices=q,min_only=True)
    vi=dentro(W);assert (vi>=0).all();return P,N,U,T,inv,W,F,m,D[:,vi]
def vedi(W,F,col,out,viste=((0,0),(1.57,0),(3.14,0),(4.71,0),(0,-.7)),L=None):
    S2=Image.new('RGB',(500*len(viste),900));g=np.cross(W[F[:,1]]-W[F[:,0]],W[F[:,2]]-W[F[:,0]]);g/=np.linalg.norm(g,axis=1)[:,None]+1e-12
    for i,(az,el) in enumerate(viste):
        r,u,v=assi(az,el);Zb,I,B=raster(250+W@r*800,450-W@u*800,W@v,F,500,900);im=np.full((900,500,3),40,'u1');k=I>=0;f=I[k];im[k]=np.clip(col[F[f]].mean(1)*(np.abs(g[f]@v)[:,None]*.6+.4),0,255);S2.paste(Image.fromarray(im),(i*500,0))
    S2.save(out)
PAL=np.array([[200,200,60],[80,140,230],[240,190,150],[120,60,160],[230,70,60],[70,200,90],[250,250,250],[240,140,40],[50,190,190],[230,120,220],[150,60,40],[60,90,40],[250,240,120],[110,110,220],[180,220,120],[200,60,120]])
def tratto(p,a,b):
    a,b=np.array(a),np.array(b);t=np.clip((p-a)@(b-a)/((b-a)@(b-a)),0,1);return np.linalg.norm(p-a-t[:,None]*(b-a),axis=1)
P,N,U,T,inv,W,F,m,D=distanze(sys.argv[1]);nw=len(W);x,y,z=W.T
E=np.exp(-(D-D.min(0))/.016);E[ix('manto')]=0;E/=E.sum(0);M=E.T.copy()
# mantello: chi per arrivarci dal corpo deve fare il giro dalle spalle
tr=D.argmin(0);alto_=np.isin(tr,[ix('busto'),ix('braccioD'),ix('braccioS')])
dir_=np.minimum(tratto(W,J['bacino'],J['testa']),np.minimum(tratto(W,J['braccioD'],J['avambD']),tratto(W,J['braccioS'],J['avambS'])))
giro=D.min(0)-dir_;manto=alto_*np.maximum(ss((giro-.03)/.05),ss((-z-.045)/.03))*(y<.36)
manto=np.where((y<.16)&(z<-.04)&alto_,1,manto)
e=np.r_[F[:,:2],F[:,1:],F[:,[2,0]]];A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(nw,nw)).tocsr();A=((A+A.T)>0).astype(float);dg=np.array(A.sum(1)).ravel()
for _ in range(4):manto=.5*manto+.5*(A@manto)/dg
cala=ss((.33-y)/.17)*.96 # in alto resta sulle spalle
k=np.zeros(len(NOMI));k[ix('manto')]=1;b=np.zeros(len(NOMI));b[ix('busto')]=1
C=cala[:,None]*k+(1-cala)[:,None]*(.75*b+.25*M);M=M*(1-manto)[:,None]+C*manto[:,None]
# gonna: segue la coscia solo in parte; il ginocchio no
gonna=ss((dir_*0+(y+.24))/.05)*ss((-.02-y)/.05)
rg=np.minimum(tratto(W,J['cosciaD'],J['gambaD']),tratto(W,J['cosciaS'],J['gambaS']));gonna*=ss((rg-.045)/.03)*(1-manto)
g=M[:,[ix('cosciaD'),ix('cosciaS')]].copy();M[:,ix('bacino')]+=(g*.35*gonna[:,None]).sum(1);M[:,[ix('cosciaD'),ix('cosciaS')]]=g*(1-.35*gonna[:,None])
for _ in range(2):M=.5*M+.5*(A@M)/dg[:,None]
M/=M.sum(1)[:,None];vedi(W,F,M@PAL.astype(float),'pesi.jpg')
q=np.argsort(-M,1)[:,:4];w=np.take_along_axis(M,q,1);w/=w.sum(1)[:,None];w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1)
nome=sys.argv[2]
def scrivi(f,t,parti):
    t=json.dumps(t,separators=(',',':')).encode();t+=b' '*(-(len(t)+4)%4);d=struct.pack('<I',len(t))+t+b''.join(a.tobytes() for a in parti);open(G+f,'wb').write(d);print(f,len(d)//1024,'KB')
num=np.c_[np.zeros((nw,3)),W*4000].round().astype('<i2');uv=(np.c_[U[:,0],1-U[:,1]]*65535).round().clip(0,65535).astype('<u2')
LATO=2048
scrivi('pezzi/'+nome+'.bin',dict(p=nw,n=len(P),t=len(F),s=0,scala=[None]*3,lato=LATO),[np.zeros((nw,3),'<u2'),num,inv.astype('<u2'),uv,T.astype('<u2'),q.astype('u1'),w.astype('u1')])
arma=lambda s:[[s*-.05,.12,.99],[0,-.99,.12]]
unit=lambda v:(np.array(v)/np.linalg.norm(v)).round(5).tolist()
gambe=(np.linalg.norm(J['gambaD']-J['cosciaD'])+np.linalg.norm(J['piedeD']-J['gambaD']))/(.1464+.1210)
scrivi('corpi/'+nome+'.bin',dict(v=1,ossa={n:[o[0],list(o[1])] for n,o in OSSA.items()},gambe=round(gambe,4),presa=dict(D=[-.195,-.068,.082],S=[.215,-.068,.082]),arma=dict(D=[unit(v) for v in arma(-1)],S=[unit(v) for v in arma(1)]),metri=1.8),[np.zeros(3,'<i2')])
im=np.asarray(m.visual.material.baseColorTexture.convert('RGB').resize((LATO,LATO),Image.LANCZOS)).astype(np.float32)/255
# sulla mappa la luce è fredda e bassa: un poco più chiaro e più saturo del dipinto
l=im.mean(2,keepdims=True);im=l+(im-l)*1.45;im=np.clip(np.clip(im,0,1)**.78*np.array([1.08,1,.88],"f4"),0,1)
im=Image.fromarray((im*255).astype('u1'));im.save(G+'pelle/'+nome+'.webp',quality=82,method=6);print(os.path.getsize(G+'pelle/'+nome+'.webp')//1024,'KB pelle')
