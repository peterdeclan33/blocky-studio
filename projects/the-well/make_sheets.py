"""Storyboard pages: 8 shots a page with number, time, line, camera and sound. usage: make_sheets.py <frame tag>"""
import sys; sys.path.insert(0,'plan')
from shots import S,times
from PIL import Image,ImageDraw,ImageFont
B=lambda z:ImageFont.truetype('public/fonts/Poppins-Bold.ttf',z)
X=lambda z:ImageFont.truetype('public/fonts/Poppins-ExtraBold.ttf',z)
W,H,PAD,TX=440,782,26,196; T=list(times())
def wrap(d,t,f,w):
    o=[];l=''
    for k in t.split():
        if d.textlength((l+' '+k).strip(),font=f)<=w:l=(l+' '+k).strip()
        else:o.append(l);l=k
    return o+[l]
for p in range(5):
    im=Image.new('RGB',(4*W+5*PAD,96+2*(H+TX+PAD)),'#12141c');d=ImageDraw.Draw(im)
    d.text((PAD,24),'THE WELL KEEPS THROWING ME BACK',font=X(38),fill='#ffd23a'); d.text((im.width-PAD,32),f'STORYBOARD {p+1}/5',font=B(28),fill='#9aa3b8',anchor='ra')
    for k in range(8):
        i=p*8+k; x=PAD+(k%4)*(W+PAD); y=96+(k//4)*(H+TX+PAD); pl,li,ca,so=S[i]
        im.paste(Image.open(f'out/frames/{sys.argv[1]}/s{i:02d}.jpeg').resize((W,H),Image.LANCZOS),(x,y))
        d.rounded_rectangle((x+10,y+10,x+74,y+60),12,fill='#ffd23a'); d.text((x+42,y+35),str(i+1),font=X(32),fill='#12141c',anchor='mm')
        yy=y+H+10; d.text((x,yy),f'{int(T[i])//60}:{int(T[i])%60:02d}  {pl}',font=B(19),fill='#7fe0d8'); yy+=30
        z=22
        while len(wrap(d,li,B(z),W))*(z+5)>150: z-=1
        for l in wrap(d,li,B(z),W): d.text((x,yy),l,font=B(z),fill='#ffffff'); yy+=z+5
        yy+=6
        for lab,t,c in (('CAMERA: ',ca,'#ffc46a'),('SOUND: ',so,'#a8b4ff')):
            for l in wrap(d,lab+t,B(17),W): d.text((x,yy),l,font=B(17),fill=c); yy+=22
        assert yy<=y+H+TX+4,(i+1,yy-y-H)
    im.save(f'storyboard/page_{p+1}.jpg',quality=88)
