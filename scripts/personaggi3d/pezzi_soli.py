"""rifa' solo i pezzi che non vengono dagli abiti (teste di bestia, coda, zanne, dischi): python3 pezzi_soli.py testa_lucertola coda_rettile …
Non servono i pacchetti degli abiti: bastano i dati di MakeHuman e makehuman_system_assets."""
import sys, types
sys.path.insert(0, __file__.rsplit('/', 1)[0] if '/' in __file__ else '.')
for m in ('tuniche', 'teste', 'armature', 'corazze'): q = types.ModuleType(m); q.PEZZI = {}; sys.modules[m] = q
import esporta as E
nomi = sys.argv[1:]; E.PZ = {'corpo': E.Z.corpo(), **{n: E.X.NOSTRI[n][0]() for n in nomi}}
for n in nomi: print(E.un_pezzo(n))
