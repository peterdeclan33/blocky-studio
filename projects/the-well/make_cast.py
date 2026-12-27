"""Character sheet from out/frames/cast -> storyboard/characters.jpg"""
from PIL import Image,ImageDraw,ImageFont
F=lambda n,z:ImageFont.truetype(f'public/fonts/Poppins-{n}.ttf',z)
N=['THE KID','THE MAYOR','MOM','THE TEACHER','POLICE CHIEF','THE BED GUY']+[f'LAWYER {i}' for i in range(1,7)]+['GRANDMA','THE CHEF','THE PUNK','THE FARMER','LITTLE KID','THE HIPPIE','BODYBUILDER','GARY (200 FT)']
w,h,P=400,533,20
im=Image.new('RGB',(5*w+6*P,100+4*(h+50+P)),'#12141c');d=ImageDraw.Draw(im); d.text((P,24),'THE WELL: CHARACTERS',font=F('ExtraBold',42),fill='#ffd23a')
for i,n in enumerate(N):
    x,y=P+i%5*(w+P),100+i//5*(h+50+P); im.paste(Image.open(f'out/frames/cast/s{i:02d}.jpeg').resize((w,h),Image.LANCZOS),(x,y+50))
    d.text((x+w/2,y+25),n,font=F('Bold',27),fill='#ffffff',anchor='mm')
im.save('storyboard/characters.jpg',quality=89)
