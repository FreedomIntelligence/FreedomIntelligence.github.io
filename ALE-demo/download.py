"""Download ALE Demo model inputs. Usage: python3 download.py [audio|mono|array|av|all|new|dice]"""
import base64, hashlib, json, sys, urllib.request
from pathlib import Path

def fetch(name):
    with urllib.request.urlopen('https://freedomintelligence.github.io/ALE-demo/'+name, timeout=90) as r:
        return r.read()

def main(target):
    if target not in ('audio','mono','array','av','all','new','dice'):
        raise SystemExit('Choose audio, mono, array, av, new, dice or all')
    index=json.loads(fetch('bundle-'+target+'.json'))
    data=bytearray(base64.b64decode(index['prefix']))
    cache={}
    for name,start,end in index['parts']:
        if name not in cache:
            print('Downloading',name,flush=True)
            cache[name]=fetch(name)
        data.extend(cache[name][start:end])
    data.extend(base64.b64decode(index['suffix']))
    if hashlib.sha256(data).hexdigest()!=index['sha256']:
        raise SystemExit('Checksum mismatch. Delete cached copies and retry.')
    dest=Path(index['name']).name
    with open(dest,'xb') as f:
        f.write(data)
    print('Saved',dest,len(data),'bytes')
if __name__=='__main__':
    main(sys.argv[1] if len(sys.argv)>1 else 'audio')
