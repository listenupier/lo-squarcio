"""Scrive js/mosse3d.js: ogni mossa e' un elenco di numeri per fotogramma, nell'ordine di CAMPI in js/corpo3d.js"""
import sys,numpy as np;sys.path.insert(0,'.')
from cuoci import cuoci
CAMPI=[('alza',),('bacino',),('busto',),('testa',)]+[('mano'+L,k) for L in 'DS' for k in(('a','gomito','arma','filo') if L=='D' else ('a','gomito'))]+[('piede'+L,k) for L in 'DS' for k in('a','punta','fuori')]
def piatta(R,F,passo):
    c=[]
    for k in CAMPI:
        v=R[k[0]] if len(k)==1 else R[k[0]][k[1]];c.append(v.reshape(F,-1))
    m=np.concatenate(c,1)[::passo];return m
if __name__=='__main__':
    out=[]
    for a in sys.argv[2:]:
        nome,cart,i,f,passo=a.split(',');R,F=cuoci('registrazioni/'+cart,int(i),int(f) or None);m=piatta(R,F,int(passo))
        s=','.join(('%.3f'%x).rstrip('0').rstrip('.').replace('-0.','-.').lstrip('0') or '0' for x in m.ravel()).replace('-0,','0,')
        out.append("    %s: { passo: %s, q: [%s] }"%(nome,passo,s))
    open(sys.argv[1],'w').write("/* Il Baratro - mosse dei corpi 3D. File GENERATO da scripts/corpi3d: movimento creato con Kimodo SOMA (NVIDIA Open Model License) e portato sullo scheletro di js/corpo3d.js.\n   Tempi, impatto e passi li decide js/corpo3d.js. */\n(function (root) {\n  'use strict';\n  const API = {\n"+',\n'.join(out)+"\n  };\n  if (typeof module !== 'undefined') module.exports = API;\n  else root.SQ_MOSSE3D = API;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n")
