import json,os,urllib.request,concurrent.futures as c,sys
# python3 scarica_polyhaven.py <cartella> <modello> [<modello>...]
base,names=sys.argv[1],sys.argv[2:]
def g(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p):
        r=urllib.request.Request(u,headers={'User-Agent':'curl/8'})
        open(p,'wb').write(urllib.request.urlopen(r,timeout=60).read())
def one(n):
    try:
        r=urllib.request.Request('https://api.polyhaven.com/files/'+n,headers={'User-Agent':'curl/8'})
        d=json.load(urllib.request.urlopen(r,timeout=60))['gltf']['1k']['gltf']
        b=f'{base}/{n}/'; g(d['url'],b+'a.gltf'); s=d['size']
        for k,v in d['include'].items():
            assert '..' not in k; g(v['url'],b+k); s+=v['size']
        return n,round(s/1e6,2)
    except Exception as e: return n,repr(e)
with c.ThreadPoolExecutor(4) as x:
    for r in x.map(one,names): print(*r)
