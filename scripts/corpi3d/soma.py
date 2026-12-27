import numpy as np,re,sys
s=open('/tmp/k/kimodo.cpp/src/skeleton.hpp').read()
def blk(n): return s[s.index(n):].split('=',1)[1] if 0 else s[s.index(n+'{'):] 
names=re.findall(r'"([A-Za-z0-9]+)"',blk('soma30_names').split('};')[0])
par=list(map(int,blk('soma30_parents').split('{',1)[1].split('}')[0].split(',')))
off=np.array([float(x) for x in re.findall(r'-?[\d.]+(?:e-?\d+)?',re.sub('F','',blk('soma30_offsets').split('{',1)[1].split('}};')[0]))]).reshape(30,3)
J={n:i for i,n in enumerate(names)}
def qm(a,b):
    ax,ay,az,aw=np.moveaxis(a,-1,0);bx,by,bz,bw=np.moveaxis(b,-1,0)
    return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
def qr(q,v):
    v=np.broadcast_to(v,q.shape[:-1]+(3,));t=2*np.cross(q[...,:3],v);return v+q[...,3:]*t+np.cross(q[...,:3],t)
def carica(d):
    r=np.fromfile(d+'/root_positions.f32','f4').reshape(-1,3).astype(float);q=np.fromfile(d+'/local_rotations_xyzw.f32','f4').reshape(-1,30,4).astype(float)
    G=np.zeros_like(q);P=np.zeros((len(q),30,3))
    for j in range(30):
        p=par[j]
        if p<0: G[:,j]=q[:,j];P[:,j]=r
        else: G[:,j]=qm(G[:,p],q[:,j]);P[:,j]=P[:,p]+qr(G[:,p],off[j])
    return G,P
