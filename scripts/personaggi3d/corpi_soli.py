"""solo corpi e pelli: python3 corpi_soli.py goliath aasimar …
Non servono i pacchetti degli abiti che vuole esporta.py: bastano i dati di MakeHuman e makehuman_system_assets. Il risultato e' lo stesso, byte per byte."""
import sys,re,json,os,struct,numpy as np
R=os.path.dirname(os.path.abspath(__file__))+'/'; sys.path.insert(0,R)
import corpi as C, immagini as I, umano as U
s=open(R+'esporta.py').read()
FUORI=os.path.join(R,'../../art/persona3d/')
exec(re.search(r'^def scrivi.*?(?=^\S)',s,re.S|re.M).group(0))
usati=np.r_[np.arange(13380),np.arange(14598,14742),np.arange(15328,19150)]
exec(re.search(r'^def un_corpo.*?(?=^\S)',s,re.S|re.M).group(0))
for z in sys.argv[1:]:
    for g in 'mf':
        un_corpo((z,g))
        if f'{z}_{g}' in I.PELLI: I.pelle(f'{z}_{g}',FUORI)
