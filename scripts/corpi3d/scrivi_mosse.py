import sys,numpy as np
from giro import anello
from cuoci import cuoci
from esporta_mosse import piatta
R,F=cuoci('registrazioni/a1_44');M={'ascia':(piatta(R,F,2),2,None)}
m,s=anello('registrazioni/i1_11',70,125,8,12,False);M['attesa']=(m[::5],5,None)
import os
c='registrazioni/c1_11' if os.path.exists('registrazioni/c1_11') else 'registrazioni/c3_11'
m,s=anello(c,16,44);
if (len(m)-1)%2: # passo di 1 se il ciclo e' dispari
    M['passo']=(m,1,s)
else: M['passo']=(m[::2],2,s)
for nome,cart,a,b,passo in (('preso','h1_11',20,70,2),('cade','m1_11',0,86,2)): # colpo subito, caduta
    R,F=cuoci('registrazioni/'+cart);M[nome]=(piatta(R,F,1)[a:b+1][::passo],passo,None)
R,F=cuoci('registrazioni/u1_11',gira=False,fermo=True)
for k in('bacino','busto','testa'): R[k]-=360*np.round(R[k][104]/360) # gli angoli finiscono vicino a zero, cosi' si fondono con la guardia
for L in 'DS': R['piede'+L]['fuori']-=360*np.round(R['piede'+L]['fuori'][104]/360)
M['rialza']=(piatta(R,F,1)[20:105:2],2,None) # si rialza: comincia già steso con la testa indietro
n=lambda x:(('%.3f'%x).rstrip('0').rstrip('.') or '0').replace('-0.','-.').replace('-0','0') if abs(x)<1 and x<0 else (('%.3f'%x).rstrip('0').rstrip('.') or '0').lstrip('0') or '0'
out=["    %s: { passo: %d,%s q: [%s] }"%(k,p,' strada: %.3f,'%s if s else '',','.join(n(x) for x in m.ravel())) for k,(m,p,s) in M.items()]
open('../../js/mosse3d.js','w').write("/* Il Baratro - mosse dei corpi 3D. File GENERATO da scripts/corpi3d: movimento creato con Kimodo SOMA (NVIDIA Open Model License) e portato sullo scheletro di js/corpo3d.js.\n   Tempi, impatto e passi li decide js/corpo3d.js. */\n(function (root) {\n  'use strict';\n  const API = {\n"+',\n'.join(out)+"\n  };\n  if (typeof module !== 'undefined') module.exports = API;\n  else root.SQ_MOSSE3D = API;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n")
