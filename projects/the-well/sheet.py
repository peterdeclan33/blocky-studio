import sys,glob,re
from PIL import Image,ImageDraw
tag,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]); w=int(sys.argv[4]); lo,hi=map(int,sys.argv[5].split('-'))
fs=sorted((int(re.search(r's(\d+)\.',f).group(1)),f) for f in glob.glob(f'out/frames/{tag}/s*.jpeg'))
fs=[x for x in fs if lo<=x[0]<=hi]; h=w*16//9
im=Image.new('RGB',(cols*w,-(-len(fs)//cols)*h))
for k,(n,f) in enumerate(fs):
    a=Image.open(f).resize((w,h)); ImageDraw.Draw(a).text((6,6),str(n+1),fill='red',font_size=30); im.paste(a,(k%cols*w,k//cols*h))
im.save(out,quality=88)
