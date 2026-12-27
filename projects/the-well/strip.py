"""contact sheet of rendered frames: strip.py <tag> <out> <cols> <width>"""
import sys,glob,re
from PIL import Image,ImageDraw
tag,out,cols,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);h=w*16//9
fs=sorted((int(re.search(r's(\d+)\.',f).group(1)),f) for f in glob.glob(f'out/frames/{tag}/s*.jpeg'))
im=Image.new('RGB',(cols*w,-(-len(fs)//cols)*h))
for k,(n,f) in enumerate(fs):
    a=Image.open(f).resize((w,h));ImageDraw.Draw(a).text((4,4),f'{n} {n/30:.2f}',fill='red',font_size=18);im.paste(a,(k%cols*w,k//cols*h))
im.save(out,quality=88)
