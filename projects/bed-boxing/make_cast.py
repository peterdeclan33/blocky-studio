"""Character sheet from out/frames/cast -> storyboard/characters.jpg"""
from PIL import Image,ImageDraw,ImageFont
F=lambda n,z:ImageFont.truetype(f'public/fonts/Poppins-{n}.ttf',z)
N=["ME","GRANDMA","MY BROTHER","KEVIN","THE SWEATER","THE SWEATER, LATER","THE REFEREE","THE TOOTH FAIRY","THE MAILMAN","THE 900","THE POPCORN","THE BALLOON"]
w,h,P=330,440,18
im=Image.new('RGB',(4*w+5*P,96+3*(h+46+P)),'#12141c');d=ImageDraw.Draw(im); d.text((P,22),"BOX THE MONSTER UNDER YOUR BED: CHARACTERS",font=F('ExtraBold',38),fill='#ffd23a')
for i,n in enumerate(N):
    x,y=P+i%4*(w+P),96+i//4*(h+46+P); im.paste(Image.open(f'out/frames/cast/s{i:02d}.jpeg').resize((w,h),Image.LANCZOS),(x,y+46))
    d.text((x+w/2,y+23),n,font=F('Bold',25),fill='#ffffff',anchor='mm')
im.save('storyboard/characters.jpg',quality=89)
