"""Trova un pezzo di registrazione che si ripete (passo, attesa) e lo chiude ad anello."""
import sys,numpy as np;sys.path.insert(0,'.')
from cuoci import cuoci
from esporta_mosse import piatta
COL={'alza':slice(0,3),'x':0,'z':2}
def anello(cart,lmin,lmax,inizio=8,fuso=6,relativo=True):
    """torna (matrice N+1 righe con ultima = prima, strada del ciclo). Col relativo i piedi sono misurati dal bacino."""
    R,F=cuoci(cart);m=piatta(R,F,1);z=R['alza'][:,2].copy();x=R['alza'][:,0].copy()
    if relativo:
        # il corpo sta fermo sul posto: si toglie la strada media, resta l'oscillazione
        t=np.arange(F);pz=np.polyfit(t[inizio:],z[inizio:],1);px=np.polyfit(t[inizio:],x[inizio:],1)
        for c in (2,): m[:,c]-=np.polyval(pz,t)
        m[:,0]-=np.polyval(px,t)
        o=3*10
        for k in (o,o+5): m[:,k]-=np.polyval(px,t);m[:,k+2]-=np.polyval(pz,t)
    w=np.ones(m.shape[1]);w[3:12]=1/40;w[[33,34,38,39]]=1/60;w[[30,31,32,35,36,37]]=4
    best=(9e9,0,0)
    for a in range(inizio,F-lmin-fuso):
        for b in range(a+lmin,min(F-fuso,a+lmax)+1):
            d=np.abs((m[a:a+fuso]-m[b:b+fuso])*w).mean()
            if d<best[0]: best=(d,a,b)
    d,a,b=best;c=m[a:b].copy()
    for i in range(fuso): k=(i+.5)/fuso;c[i]=m[b+i]*(1-k)+m[a+i]*k
    print(cart,'errore %.4f'%d,a,b,'ciclo',b-a,'strada %.3f'%((z[b]-z[a])))
    return np.vstack([c,c[:1]]),z[b]-z[a]
