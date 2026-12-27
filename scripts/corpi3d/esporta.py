"""corpo.npz + ascia.npz + pelle.png -> art/scontro/borin-corpo.bin e .webp"""
import numpy as np,json,struct,sys
from PIL import Image
G='/home/user/lo-squarcio/art/scontro/';c=np.load('corpo.npz');a=np.load('ascia.npz');n=len(c['P']);OSSO=6
P=np.r_[c['P'],a['P']];N=np.r_[c['N'],a['N']];U=np.r_[c['U'],a['U']];Q=np.r_[c['Q'],np.full((len(a['P']),4),OSSO)*[1,0,0,0]];W=np.r_[c['W'],np.full((len(a['P']),4),255)*[1,0,0,0]]
I=np.r_[c['T'].ravel(),a['T'].ravel()+n]
pz=[(np.c_[P,np.zeros(len(P))]*30000).round().astype('<i2'),(np.c_[N,np.zeros(len(P))]*127).round().astype('i1'),(np.c_[U[:,0],U[:,1]]*65535).round().clip(0,65535).astype('<u2'),Q.astype('u1'),W.astype('u1'),I.astype('<u2')]
t=json.dumps(dict(v=len(P),i=len(I),corpo=int(c['T'].size))).encode();t+=b' '*(-(len(t)+4)%4);b=struct.pack('<I',len(t))+t+b''.join(p.tobytes() for p in pz);open(G+'borin-corpo.bin','wb').write(b)
Image.open('pelle.png').resize((1536,1536),Image.LANCZOS).save(G+'borin-corpo.webp',quality=84,method=6)
import os,gzip;print(len(P),len(I)//3,len(b)//1024,'KB, gzip',len(gzip.compress(b))//1024,'pelle',os.path.getsize(G+'borin-corpo.webp')//1024)
