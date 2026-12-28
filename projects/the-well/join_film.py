"""Link the parts' frames into one numbered run: out/frames/film/s%04d.jpeg (frames 0-728 are already there)."""
import os
for tag,f0,n in (('p3',729,1497),('p4',2226,2292)):
    for i in range(n):
        o=f'out/frames/film/s{f0+i:04d}.jpeg'
        if os.path.exists(o): os.remove(o)
        os.link(f'out/frames/{tag}/s{i:03d}.jpeg',o)
print(len(os.listdir('out/frames/film')))
