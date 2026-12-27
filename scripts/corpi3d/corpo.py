"""geometria: via l'ascia, buchi chiusi, gusci interni tolti, pesi delle ossa"""
from base import *
import scipy.sparse as sp, json, sys
from scipy.sparse.csgraph import connected_components as cc
P,T,UV,_=carica()
_,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel();nw=inv.max()+1;PW=np.zeros((nw,3));PW[inv]=P
F=inv[T];ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0]);T,F=T[ok],F[ok]
def comp(sel):
    f=F[sel];e=np.r_[f[:,:2],f[:,1:],f[:,[2,0]]];n,l=cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(nw,nw)),directed=False);return l
C=PW[F].mean(1);x,y,z=C.T
# ascia: lama davanti alla mano, manico dietro. La mano sta fra z -0.02 e 0.10
a=np.array([-.262,-.085,-.09]);b=np.array([-.205,-.20,.17]);d=(b-a)/np.linalg.norm(b-a);dist=np.linalg.norm(np.cross(C-a,d),axis=1)
asc=((x<-.155)&(z>.105)&(y<-.12)&(y>-.36)&(x<-.165-(z-.12)*.0)&((dist<.035)|(x<-.17)&(z>.15)|(y<-.215)&(x<-.17)&(z>.12)))|((dist<.03)&(z<-.012)&(y>-.14)&(x<-.215))
via=asc.copy();print('ascia',via.sum());AT,AF=T[asc],F[asc]
T,F,C=T[~via],F[~via],C[~via]
l=comp(np.ones(len(F),bool))[F[:,0]];u,c=np.unique(l,return_counts=True);pic=np.isin(l,u[c<7]);T,F,C=T[~pic],F[~pic],C[~pic];print('schegge',pic.sum())
# buchi piccoli
e=np.r_[F[:,:2],F[:,1:],F[:,[2,0]]];tt=np.r_[T[:,:2],T[:,1:],T[:,[2,0]]];key=e[:,0].astype(np.int64)*nw+e[:,1];rk=e[:,1].astype(np.int64)*nw+e[:,0];bo=~np.isin(rk,key);nx={}
for (p,q),(tp,tq) in zip(e[bo],tt[bo]): nx.setdefault(q,(p,tq))
nuovi=[];visti=set();buchi=0
for s in list(nx):
    if s in visti: continue
    L=[];q=s
    while q in nx and q not in visti and len(L)<60: visti.add(q);L.append((q,nx[q][1]));q=nx[q][0]
    if q!=s or len(L)<3 or len(L)>48: continue
    Q=PW[[k[0] for k in L]]
    if np.ptp(Q,axis=0).max()>.07: continue
    buchi+=1
    for i in range(1,len(L)-1): nuovi.append((L[0][0],L[i][0],L[i+1][0],L[0][1]))
print('buchi',buchi,len(nuovi))
# vertici finali: (punto saldato, uv)
VP=[*P];VU=[*UV];TT=[*map(tuple,T)];FF=[*map(tuple,F)]
for p,q,r,t in nuovi:
    i=len(VP);VP+=[PW[p],PW[q],PW[r]];VU+=[UV[t]]*3;TT.append((i,i+1,i+2));FF.append((p,q,r))
P2,U2,T2,F2=np.array(VP),np.array(VU),np.array(TT),np.array(FF)
# normali dal guscio
N=np.zeros((nw,3));g=np.cross(PW[F2[:,1]]-PW[F2[:,0]],PW[F2[:,2]]-PW[F2[:,0]]);[np.add.at(N,F2[:,i],g) for i in range(3)];N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
X,Y,Z=PW.T;ss=lambda t:(lambda k:k*k*(3-2*k))(np.clip(t,0,1))
OS=['bacino','busto','testa','manto','braccioD','avambD','manoD','braccioS','avambS','manoS','cosciaD','gambaD','piedeD','cosciaS','gambaS','piedeS'];W=np.zeros((nw,len(OS)));ix=OS.index
sotto=(PW[F2][:,:,1].max(1)<.022);
f=F2[sotto];ee=np.r_[f[:,:2],f[:,1:]];n,lb=cc(sp.coo_matrix((np.ones(len(ee)),(ee[:,0],ee[:,1])),(nw,nw)),directed=False)
us=np.zeros(nw,bool);us[f.ravel()]=True;br=np.zeros(nw)
for k in np.unique(lb[us]):
    m=(lb==k)&us;c=PW[m].mean(0)
    if abs(c[0])>.2 and -.23<c[1] and c[2]<.11 and c[2]>-.09 and np.abs(PW[m][:,0]).min()>.15: br[m]=1
lim=np.interp(-Y,[-.022,.003,.02,.055,.09,.108],[.158,.168,.184,.188,.198,.200]);lim=np.where((Y<-.10)&(Z<.02),.228,np.where(Y<-.10,.196,lim))
br[(Y<.022)&(Y>-.228)&(np.abs(X)>lim)&(Z>-.09)&(Z<.12)]=1;us[br>0]=True
manica=(Y>=.0)&(Y<.26)&(np.abs(Z)<.12)
br=np.maximum(br,np.where(manica&(Y>=.022),ss((np.abs(X)-.135)/.05),0))
gam=(~us|(br==0))&(Y<-.09)&((((np.abs(X)-.08)/.090)**2+((Z-.02)/.118)**2<1.03)|(Y<-.29))
fuori=np.zeros(nw)
for i,(x0,y0,z0) in enumerate(PW):
    w=W[i];L='D' if x0<0 else 'S'
    if gam[i]:
        an=1-ss((y0+.21)/.10);ki=1-ss((y0+.375)/.07);pi=1-ss((y0+.455)/.045);cs=ss(.5+abs(x0)/.03)
        w[ix('bacino')]=1-an;w[ix('coscia'+L)]=an*(1-ki);w[ix('gamba'+L)]=an*ki*(1-pi);w[ix('piede'+L)]=an*ki*pi;continue
    # tronco: bacino -> busto; gonna con le cosce
    su=ss((y0+.06)/.10);giu=ss((-.06-y0)/.20)*.62;dx=ss(.5-x0/.16)
    corpo=np.zeros(len(OS));corpo[ix('busto')]=su;corpo[ix('bacino')]=(1-su)*(1-giu);corpo[ix('cosciaD')]=(1-su)*giu*dx;corpo[ix('cosciaS')]=(1-su)*giu*(1-dx)
    # manto: dietro, dal collo in giu
    if z0<-.09 and y0>-.13: m=ss((-z0-.09)/.06)*ss((.34-y0)/.16);k=corpo*0;k[ix('manto')]=1;corpo=corpo*(1-m)+k*m
    # testa e barba
    t=ss((y0-.315)/.05)*(1-ss((abs(x0+.01)-.10)/.035)) if (z0>-.05 or y0>.365) else 0
    if y0>.372 and abs(x0)<.16: t=max(t,ss((y0-.372)/.015))
    if z0>.115 and abs(x0)<.125 and y0<.36:
        tor=.10+.065*ss((.24-y0)/.18);t=max(t,ss((z0-tor)/.03)*(.35+.6*ss((y0-.10)/.22)))
    k=corpo*0;k[ix('testa')]=1;corpo=corpo*(1-t)+k*t
    b=br[i]
    # il manto sulle spalle segue un poco il braccio
    if b<1: b=max(b,.62*ss((abs(x0)-.15)/.09)*ss((.33-y0)/.10)*ss((y0-.03)/.05)*ss((z0+.16)/.08))
    k=corpo*0;g=1-ss((y0-.0)/.075);m=1-ss((y0+.118)/.035);k[ix('braccio'+L)]=1-g;k[ix('avamb'+L)]=g*(1-m);k[ix('mano'+L)]=g*m
    W[i]=corpo*(1-b)+k*b
# tele fra mano e gonna, e fra le due gambe: si tagliano, se no si tirano
bb=br[F2];misto=(bb.max(1)>.99)&(bb.min(1)<.01)&(PW[F2][:,:,1].max(1)<.0)
lato=X[F2]>0;gg=gam[F2].all(1)&(lato.any(1)&~lato.all(1))&(PW[F2][:,:,1].mean(1)<-.28)
print('tele',misto.sum(),gg.sum());T2=T2[~(misto|gg)];F2=F2[~(misto|gg)]
# liscio un poco i pesi lungo la superficie, senza passare da gambe a gonna
e=np.r_[F2[:,:2],F2[:,1:],F2[:,[2,0]]];A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(nw,nw)).tocsr();A=((A+A.T)>0).astype(float);dg=np.array(A.sum(1)).ravel()+1e-9
for _ in range(3): W=.5*W+.5*(A@W)/dg[:,None]
W/=W.sum(1)[:,None]
# gusci interni: si tengono le facce viste da fuori, gruppo per gruppo (gambe, braccia, resto) cosi quelle che si scoprono muovendosi ci sono
grp=np.where(gam,1,np.where(br>.6,2,0));gf=np.where((grp[F2]==1).all(1),1,np.where((grp[F2]==2).all(1),2,0));vis=np.zeros(len(F2),bool)
rng=np.random.default_rng(0);S=600
for h in (0,1,2,9):
    s=np.where(gf==h)[0] if h<9 else np.arange(len(F2));n=90
    for i in range(n):
        el=np.arcsin(-.55+1.5*(i+.5)/n);az=i*2.39996;r,u,v=assi(az,el);_,I,_=raster(S/2+PW@r*S*.85,S/2-PW@u*S*.85,PW@v,F2[s],S,S);vis[s[np.unique(I[I>=0])]]=True
# un giro di vicini
vv=np.zeros(nw,bool);vv[F2[vis].ravel()]=True;ten=vis.copy();print('facce',len(F2),'viste',vis.sum())
T3,F3=T2[ten],F2[ten];ord_,ni=np.unique(T3.ravel(),return_inverse=True);ni=ni.reshape(-1,3);w0=np.zeros(len(P2),int);w0[T2.ravel()]=F2.ravel();wi=w0[ord_]
q=np.argsort(-W[wi],1)[:,:4];pw=np.take_along_axis(W[wi],q,1);pw/=pw.sum(1)[:,None];pi=np.round(pw*255).astype(int);pi[:,0]+=255-pi.sum(1)
ao,ani=np.unique(AT.ravel(),return_inverse=True);an=np.zeros((nw,3));ag=np.cross(PW[AF[:,1]]-PW[AF[:,0]],PW[AF[:,2]]-PW[AF[:,0]]);[np.add.at(an,AF[:,i],ag) for i in range(3)];an/=np.linalg.norm(an,axis=1)[:,None]+1e-12
np.savez('ascia.npz',P=P[ao],N=an[inv[ao]],U=UV[ao],T=ani.reshape(-1,3))
np.savez('corpo.npz',P=PW[wi],N=N[wi],U=U2[ord_],T=ni,Q=q,W=pi);print('vertici',len(wi),'triangoli',len(ni))
# controllo a vista: colore = osso dominante
pal=np.random.default_rng(3).integers(60,255,(len(OS),3));tx=np.zeros((4,len(OS),3),'u1');tx[:]=pal
Dm=(W@pal).astype(int);
S2=Image.new('RGB',(2400,1100))
for i,(az,el) in enumerate([(0,.1),(5.4,.3),(2.6,.2),(0,-.5)]):
    r,u,v=assi(az,el);Zb,I,B=raster(300+PW@r*1000,550-PW@u*1000,PW@v,F3,600,1100);im=np.full((1100,600,3),40,'u1');k=I>=0;fa=F3[I[k]];sh=np.abs(np.einsum('ij,j->i',N[fa[:,0]],v))[:,None]*.6+.4;im[k]=np.clip(Dm[fa].mean(1)*sh,0,255);S2.paste(Image.fromarray(im),(i*600,0))
S2.save('pesi.jpg')
