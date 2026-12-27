"""Kimodo (SOMA, 30 fps) -> pose di js/corpo3d.js. Uso: cuoci.py cartella inizio fine"""
import sys,json,numpy as np;sys.path.insert(0,'.')
from soma import *
from scipy.ndimage import gaussian_filter1d as gf
inv=lambda q:q*np.array([-1,-1,-1,1.])
def euler(q): # YXZ: gradi(x,y,z)
    x,y,z,w=np.moveaxis(q,-1,0);sx=np.clip(2*(w*x-y*z),-1,1)
    return np.degrees(np.stack([np.arcsin(sx),np.unwrap(np.arctan2(2*(x*z+w*y),1-2*(x*x+y*y))),np.unwrap(np.arctan2(2*(x*y+w*z),1-2*(x*x+z*z)))],-1))
un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def cuoci(d,a=0,b=None,liscia=.7,gira=True,fermo=False): # gira=False: tiene il verso della registrazione; fermo=True: toglie la strada del bacino
    G,P=carica(d);G,P=G[a:b],P[a:b];F=len(P);g=lambda n:G[:,J[n]];p=lambda n:P[:,J[n]]
    # il verso medio dei piedi all'inizio diventa "avanti"
    v=qr(g('Hips')[:3],np.array([0,0,1.])).mean(0);yaw=-np.arctan2(v[0],v[2]) if gira else 0;q0=np.array([0,np.sin(yaw/2),0,np.cos(yaw/2)])
    G=qm(np.broadcast_to(q0,G.shape),G);o=P[0,0]*[1,0,1];P=qr(np.broadcast_to(q0,P.shape[:-1]+(4,)),P-o)
    if fermo: P=P-gf(P[:,:1],3,axis=0)*[1,0,1]
    kk=.255/.853;gr=min(P[:,J['LeftFoot'],1].min(),P[:,J['RightFoot'],1].min());R={}
    pet=g('Chest');R['bacino']=euler(g('Hips'));R['busto']=euler(qm(inv(g('Hips')),pet));R['testa']=euler(qm(inv(pet),g('Head')))
    alt=.853+gr;R['alza']=np.stack([p('Hips')[:,0]*kk,(p('Hips')[:,1]-alt-.08)*kk,p('Hips')[:,2]*kk],-1)
    for L,N,s in(('D','Right',-1),('S','Left',1)):
        sp,go,ma=p(N+'Arm'),p(N+'ForeArm'),p(N+'Hand');l=.2874+.2713
        R['mano'+L]=dict(a=qr(inv(pet),ma-sp)/l,gomito=un(qr(inv(pet),go-(sp+ma)/2)),arma=un(qr(inv(pet),qr(g(N+'Hand'),np.array([0,0,1.])))),filo=un(qr(inv(pet),qr(g(N+'Hand'),np.array([s,0,0.])))))
        pf=p(N+'Foot');dt=qr(g(N+'Foot'),un(np.array([0,-.0506,.1323])));base=np.degrees(np.arctan2(.0506,.1323))
        R['piede'+L]=dict(a=np.stack([pf[:,0]*kk-s*.075,(pf[:,1]-gr)*kk,pf[:,2]*kk],-1),punta=np.degrees(-np.arcsin(np.clip(dt[:,1],-1,1)))-base,fuori=np.degrees(np.arctan2(dt[:,0],dt[:,2])))
    f=lambda x:{k:f(v) for k,v in x.items()} if isinstance(x,dict) else gf(x,liscia,axis=0) if liscia else x
    return f(R),F
def quadri(R,F):
    pr=lambda x,i:{k:pr(v,i) for k,v in x.items()} if isinstance(x,dict) else [round(float(y),4) for y in x[i]] if x.ndim>1 else round(float(x[i]),2)
    return [pr(R,i) for i in range(F)]
if __name__=='__main__':
    R,F=cuoci(sys.argv[1]);json.dump(quadri(R,F),open(sys.argv[2],'w'))
