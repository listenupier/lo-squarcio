import sys,glob,numpy as np,cv2;sys.path.insert(0,'/tmp/k')
from soma import *
E=[(i,p) for i,p in enumerate(par) if p>=0]
def foglio(ds,out,n=14,passo=None):
    H=210;W=125;im=np.full((H*2*len(ds),W*n,3),245,np.uint8)
    for r,d in enumerate(ds):
        G,P=carica(d);F=len(P);v=np.linalg.norm(np.diff(P[:,J['RightHand']],axis=0),axis=1)*30
        for c in range(n):
            f=int(c*(F-1)/(n-1));w=P[f]
            for k,(ax,sg) in enumerate([(2,1),(0,-1)]):
                o=np.array([W*c+62,H*(2*r+k)+195]);c0=P[f,0,ax]
                X=[(int(o[0]+sg*(p[ax]-c0)*95),int(o[1]-p[1]*95)) for p in w]
                for a,b in E: cv2.line(im,X[a],X[b],(200,80,30) if 'Left' in names[a] else (30,30,200) if 'Right' in names[a] else (40,40,40),2,16)
                h=w[J['RightHand']];g=qr(G[f,J['RightHand']],np.array([0,0,1.]));
                a_=h-g*.15;b_=h+g*.75;cv2.line(im,(int(o[0]+sg*(a_[ax]-c0)*95),int(o[1]-a_[1]*95)),(int(o[0]+sg*(b_[ax]-c0)*95),int(o[1]-b_[1]*95)),(20,150,20),2,16)
            cv2.putText(im,str(f),(W*c+4,H*2*r+14),0,.4,(0,0,0),1)
        cv2.putText(im,d.split('/')[-1]+f' v{v.max():.1f}@{v.argmax()}',(4,H*2*r+30),0,.45,(0,0,200),1)
    cv2.imwrite(out,im)
if __name__=='__main__': foglio(sys.argv[2:],sys.argv[1])
