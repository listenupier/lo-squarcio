import numpy as np, trimesh
from numba import njit
from PIL import Image
@njit(cache=True)
def raster(X,Y,D,T,W,H):
    Z=np.full((H,W),-1e9);I=np.full((H,W),-1,np.int32);B=np.zeros((H,W,2))
    for t in range(len(T)):
        a,b,c=T[t];x0,y0,x1,y1,x2,y2=X[a],Y[a],X[b],Y[b],X[c],Y[c];ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(ar)<1e-12: continue
        for y in range(max(0,int(np.floor(min(y0,y1,y2)))),min(H-1,int(np.ceil(max(y0,y1,y2))))+1):
            for x in range(max(0,int(np.floor(min(x0,x1,x2)))),min(W-1,int(np.ceil(max(x0,x1,x2))))+1):
                u=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/ar;v=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/ar
                if u<-1e-6 or v<-1e-6 or u+v>1+1e-6: continue
                d=D[a]*(1-u-v)+D[b]*u+D[c]*v
                if d>Z[y,x]: Z[y,x]=d;I[y,x]=t;B[y,x,0]=u;B[y,x,1]=v
    return Z,I,B
def assi(az,el):
    ca,sa,ce,se=np.cos(az),np.sin(az),np.cos(el),np.sin(el)
    v=np.array([sa*ce,se,ca*ce]);r=np.array([ca,0,-sa]);u=np.cross(v,r);return r,u,v
def carica(p='/mnt/project-files/baratro/avanzamento/2026-12-24/borin-trellis-b-leggero.glb'):
    m=list(trimesh.load(p).geometry.values())[0]
    t=m.visual.material.baseColorTexture.convert('RGB');return np.array(m.vertices),np.array(m.faces).astype(np.int64),np.array(m.visual.uv),np.array(t)
def rende(P,T,UV,tex,az,el,W=500,H=700,s=620,cx=250,cy=350,N=None):
    r,u,v=assi(az,el);Z,I,B=raster(cx+P@r*s,cy-P@u*s,P@v,T,W,H);im=np.full((H,W,3),90,np.uint8);k=I>=0;t=T[I[k]];b=B[k]
    q=UV[t[:,0]]*(1-b.sum(1))[:,None]+UV[t[:,1]]*b[:,:1]+UV[t[:,2]]*b[:,1:]
    h,w=tex.shape[:2];im[k]=tex[np.clip(((1-q[:,1])*h).astype(int),0,h-1),np.clip((q[:,0]*w).astype(int),0,w-1)];return im
