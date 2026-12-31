"""Full-size frames of parts 2-4 -> out/frames/film/fNNNN.jpeg (film frame numbers), motion blur (4 sub-frames) on the fast moments.
Resumable: a finished chunk is skipped. usage: render_parts.py <build dir> [a-b in film frames]"""
import sys, os, re, glob, shutil, subprocess, time
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__)))
B=sys.argv[1]; A,Z=(map(int,sys.argv[2].split('-')) if len(sys.argv)>2 else (417,3407))
PARTS=[('Part2',417,721),('Part3',1138,1044),('Part4',2182,1226)]
# (from, to) in film seconds: the moments where something flies
BL=[(15.02,15.4),(16.94,17.25),(17.64,17.9),(21.42,21.8),(22.88,23.1),(24.3,24.7),(26.3,26.5),(27.5,27.9),(28.2,28.55),(30.5,30.7),(33.5,33.7),(35.6,36.0),(36.98,37.2),
 (40.7,41.0),(41.4,41.6),(43.04,43.4),(43.95,44.25),(47.86,48.15),(49.1,49.5),(52.6,52.95),(53.2,53.35),(54.0,54.3),(58.5,58.75),(61.9,62.05),(62.3,62.6),(65.56,65.72),(67.55,67.75),(71.4,71.55),(71.75,71.95),
 (77.0,77.7),(82.3,82.6),(89.04,89.3),(89.6,89.8),(93.2,93.4),(100.4,100.5),(100.72,100.82),(101.82,101.95),(103.3,103.65),(105.88,106.05),(106.95,107.35),(109.6,110.0),(112.02,112.2),(112.52,112.8)]
blur=set()
for a,b in BL: blur|=set(range(round(a*30),round(b*30)+1))
br=next(iter(glob.glob('/opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell'))); env=dict(os.environ,BLOCKY_BROWSER=os.environ.get('BLOCKY_BROWSER',br))
OUT='out/frames/film'; T=f'out/frames/tmp_{A}'; os.makedirs(OUT,exist_ok=True)
jobs=[]
for c,f0,n in PARTS:
    i=f0
    while i<f0+n:
        j=i; k=i in blur
        while j+1<f0+n and (j+1 in blur)==k and j-i<(23 if k else 89): j+=1
        if j>=A and i<=Z: jobs.append((c,f0,i,j,4 if k else 1))
        i=j+1
def one(a):
    fs,out=a; m=np.mean([np.asarray(Image.open(f),np.float32) for f in fs],0); Image.fromarray((m+.5).astype('uint8')).save(out+'.tmp','JPEG',quality=95,subsampling=0); os.replace(out+'.tmp',out)
for c,f0,i,j,k in jobs:
    if all(os.path.exists(f'{OUT}/f{x:04d}.jpeg') for x in range(i,j+1)): continue
    t=time.time(); shutil.rmtree(T,ignore_errors=True); a,b=(i-f0)*k,(j-f0)*k+k-1
    subprocess.run(['npx','--no-install','remotion','render',B,c+('Sub' if k>1 else ''),T,'--sequence','--image-format=jpeg','--jpeg-quality=95',f'--frames={a}-{b}','--image-sequence-pattern=s[frame].[ext]','--gl=swangle','--concurrency=4','--timeout=240000','--log=error'],check=True,env=env)
    fs=sorted(glob.glob(T+'/*.jpeg'),key=lambda f:int(re.sub(r'\D','',os.path.basename(f)))); assert len(fs)==(j-i+1)*k,(len(fs),i,j,k)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one,[(fs[x*k:x*k+k],f'{OUT}/f{i+x:04d}.jpeg') for x in range(j-i+1)]))
    print(f'{i}-{j} x{k} {time.time()-t:.0f}s',flush=True)
print('ALL DONE',flush=True)
