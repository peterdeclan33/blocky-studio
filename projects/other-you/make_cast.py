"""Character sheet from out/frames/cast -> storyboard/characters.jpg"""
from PIL import Image,ImageDraw,ImageFont
F=lambda n,z:ImageFont.truetype(f'public/fonts/Poppins-{n}.ttf',z)
N=["ME (DRAFTY)","THE OTHER ME","MOM","DAD","MY SISTER","GRANDMA","THE DOG","THE VOTE MAN","THE SECOND MOM","POLICE","THE JUGGLER","BETTER HAIR","MUSTACHE ME","PARROT ME","HERO ME","SPACE ME","COWBOY ME","KING ME","CHEF ME","DIVER ME","VIKING ME","WIZARD ME","BUNNY ME","ROCK STAR ME"]
w,h,P=330,440,18
im=Image.new('RGB',(6*w+7*P,96+4*(h+46+P)),'#12141c');d=ImageDraw.Draw(im); d.text((P,22),"YOU MEET THE OTHER YOU: CHARACTERS",font=F('ExtraBold',42),fill='#ffd23a')
for i,n in enumerate(N):
    x,y=P+i%6*(w+P),96+i//6*(h+46+P); im.paste(Image.open(f'out/frames/cast/s{i:02d}.jpeg').resize((w,h),Image.LANCZOS),(x,y+46))
    d.text((x+w/2,y+23),n,font=F('Bold',25),fill='#ffffff',anchor='mm')
im.save('storyboard/characters.jpg',quality=89)
