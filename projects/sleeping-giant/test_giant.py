import json, sys
S=100
cast=json.load(open('projects/sleeping-giant/cast.json'))
G=lambda face='deadpan',**k: dict(character='giant',pos=[0,0],lift=-3.96*S,scale=S,headOnly=True,blink=False,faces=[{'f':0,'v':face}],**k)
shots=[
 dict(id='wide',frames=10,set='giantHill',look='NIGHT_MOON',actors=[G()],shadow=dict(focus=[0,60,-120],extent=300),
      camera=dict(fov=50,keys=[dict(f=0,pos=[-120,70,330],target=[10,75,-60])])),
 dict(id='eye',frames=10,set='giantHill',look='NIGHT_MOON',actors=[G('blank')],shadow=dict(focus=[0,60,0],extent=120),
      camera=dict(fov=47,keys=[dict(f=0,pos=[-20,70,190],target=[0,62,0])])),
 dict(id='hilltop',frames=10,set='giantHill',look='NIGHT_MOON',actors=[dict(character='owl',pos=[20,-150],lift=104,yaw=20,faces=[{'f':0,'v':'worried'}]),G()],
      shadow=dict(focus=[20,104,-150],extent=40), camera=dict(fov=47,keys=[dict(f=0,pos=[26,110.5,-134],target=[20,108,-152])])),
 dict(id='ear',frames=10,set='giantHill',look='NIGHT_MOON',actors=[dict(character='owl',pos=[75,48],yaw=-110,faces=[{'f':0,'v':'neutralTalk'}]),G()],
      shadow=dict(focus=[60,20,40],extent=70), camera=dict(fov=47,keys=[dict(f=0,pos=[110,14,150],target=[45,22,20])])),
]
json.dump(dict(shots=dict(fps=30,width=720,height=960,shots=shots,cast=cast),captions=[]),open('projects/sleeping-giant/test_giant.json','w'))
