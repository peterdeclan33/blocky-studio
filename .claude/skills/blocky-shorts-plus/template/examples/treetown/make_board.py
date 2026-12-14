import re
script=open('plan/script.txt').read().split('\n',1)[1]
words=re.findall(r"[A-Za-z0-9']+",script)
WPM=175; SEC=60/WPM
S=[
("in this town","street_day","day","HOOK: hero (the shortest kid, red cap, no leaves) in front of a giant family tree; babies in leafy pods hang from its branches; push-in on his deadpan face"),
("grew on a tree","street_day","day","wide street: every yard has a huge tree, pods dangling; neighbours watering their trees"),
("except me","street_day","day","close hero: looks straight at the camera"),
("every family has","street_day","day","dolly along the street: tree after tree, each with a family name sign on the trunk"),
("in the front yard","street_day","day","a mom hugs her tree trunk like a family member; her kids hang off a branch upside down"),
("when a baby's ripe","street_day","day","close: a pod on a branch swells and glows (ripe)"),
("the parents just","street_day","day","a dad on a step ladder reaches up, a mom holds out a basket"),
("pick it","street_day","day","POP: the pod snaps off, a baby lands in the basket, giggles (SFX)"),
("my classmates","schoolyard","day","school front: kids walk in, every one with leaves sprouting from their hair"),
("leaves in their hair","schoolyard","day","close: a girl tucks a leaf behind her ear like a strand of hair"),
("in the fall","schoolyard","autumn","same kids, autumn light: the leaves on their heads all orange"),
("it turns orange","schoolyard","autumn","close: one kid looks up at the orange leaf on her own head, horrified"),
("my best friend","schoolyard","autumn","best friend (Pip) shakes his head, leaves rain down around him like a dog shaking water"),
("every november","schoolyard","autumn","hero next to Pip, now bald with one leaf left; hero brushes leaves off his shoulder"),
("at lunch","schoolyard","noon","schoolyard wide: noon sun, kids lined up on the grass"),
("everyone stands in the sun","schoolyard","noon","the whole class with arms out wide, eyes closed, faces to the sun, totally still"),
("in the sun","schoolyard","noon","the sun, huge and bright; kids' silhouettes against it"),
("arms out","schoolyard","noon","low angle along the row: arms out, sun flare between them"),
("that's how they eat","schoolyard","noon","close a girl: content sigh, 'mmm' (sun glow on her face)"),
("i brought a sandwich","schoolyard","noon","the hero in the middle of the row holding a sandwich, mid-bite"),
("everyone stared","schoolyard","noon","whip: every head turns to him, arms still out; THUMBNAIL SHOT"),
("and dogs keep peeing","street_day","day","sidewalk: Kevin standing still like a tree; a little dog trots up and lifts a leg (cut before anything shows)"),
("kevin says","street_day","day","close Kevin, deadpan, shrugs"),
("just part of it","street_day","day","Kevin from behind: a bird lands on his outstretched arm, he doesn't flinch"),
("our tree","home_yard","day","hero's front yard: our family tree, three photo frames hanging from branches by ribbons"),
("my mom my dad","home_yard","day","close: the frames turn in the breeze: baby mom, baby dad, baby sister, each in a leafy pod"),
("and my sister","home_yard","day","the frames swing: baby sister's photo spins to face us"),
("in old baby photos","home_yard","day","hero holds up a photo of baby sister in her pod, compares it to his own face"),
("there's no photo of me","home_yard","day","empty ribbon hanging, swinging; hero looks up at it"),
("so i tried to fix it","home_yard","dusk","dusk: hero digs a hole next to the tree with a toy shovel"),
("i planted myself","home_yard","dusk","hero standing in the hole up to his knees, arms out like branches"),
("watered my feet","home_yard","dusk","hero pours a watering can over his own feet, serious face"),
("stood there all night","home_yard","night","night timelapse: moon crosses the sky, hero still standing, the house lights go off one by one"),
("in the morning","home_yard","dawn","dawn: hero still standing, sleepy"),
("a bird built a nest","home_yard","dawn","close: a bird sits in a nest on his head; he doesn't move, eyes slide up"),
("in my hair","home_yard","dawn","wide: Mom on the porch with coffee, stops, stares at him and the bird"),
("then i found it","home_yard","day","hero climbing the tree trunk, branch by branch"),
("at the very top","treetop","day","top of the tree above the roofs, wind, the whole town below"),
("our tree","treetop","day","hero pokes his head out of the leaves, blinking in the sun"),
("one tiny broken branch","treetop","day","close: a tiny snapped twig"),
("with my name on it","treetop","day","slow push-in: a little wooden tag on the twig: his name (MAX)"),
("you fell off early","home_yard","warm","Mom at the bottom of the tree looking up, gentle smile"),
("a big storm","storm","storm","FLASHBACK: night storm, the tree thrashing, lightning; a tiny pod snaps off its branch"),
("we found you","home_yard","memory","FLASHBACK warm: baby hero in the grass, Mom and Dad leaning over him"),
("so i did come","treetop","warm","hero on the top branch, small smile, wind in his clothes"),
("from the tree","treetop","warm","close: hero touches the name tag"),
("i just left early","treetop","golden","wide: hero sitting on the top branch, town glowing below"),
("that's why you're so short","home_yard","golden","Dad at the bottom of the tree, deadpan, hands on hips"),
("short","home_yard","golden","ENDING: hard cut to hero's deadpan face at the camera; hold 0.8 s, cut to black"),
]
import json,os
TW=[w for tr in json.load(open('vo/timings.json'))['turns'] for w in tr['words']]
words=[w['w'] for w in TW]
norm=lambda w: re.sub(r"[^a-z0-9]","",w.lower())
L_=[norm(w) for w in words]
idx=[];p=0
for ph,*_ in S:
    toks=[norm(t) for t in ph.split()]
    for i in range(p,len(L_)):
        if L_[i:i+len(toks)]==toks: idx.append(i);p=i+1;break
    else: raise SystemExit("not found: "+ph)
idx[0]=0
end=TW[-1]['end']+0.9
ST=lambda i: 0.0 if i==0 else max(0.0, TW[i]['t']-0.04)
out=["# Tree Town storyboard","",f"Locked to the ElevenLabs voice-over (pauses tightened to 0.3 s): {TW[-1]['end']:.1f} s of voice + 0.9 s hold.","",
"| shot | est. start | length | cuts on | place | light | what we see |","|---|---|---|---|---|---|---|"]
Ls=[]
for k,(ph,pl,md,d) in enumerate(S):
    a=ST(idx[k]); b=(ST(idx[k+1]) if k+1<len(S) else end); Ls.append(b-a)
    out.append(f"| S{k+1:03d} | {a:5.1f} | {b-a:4.2f} | \"{ph}\" | {pl} | {md} | {d} |")
out+=["",f"{len(S)} shots, mean {sum(Ls)/len(Ls):.2f} s, longest {max(Ls):.2f} s, total {end:.1f} s"]
open('plan/SHOTS.md','w').write("\n".join(out)+"\n")
print(out[-1])
for k,l in enumerate(Ls):
    if l>2.2 or l<0.5: print("check",f"S{k+1:03d}",round(l,2),S[k][0])
# ---- plan.gen.ts (estimated timings until the voice-over arrives)
import json
FPS=30
shots=[]
for k,(ph,pl,md,d) in enumerate(S):
    a=round(ST(idx[k]),3); b=round(ST(idx[k+1]),3) if k+1<len(S) else round(end,3)
    shots.append({"id":f"S{k+1:03d}","t":a,"mood":md,"place":pl,"note":d,"end":b})
W=[[w['w'],round(w['t'],3),round(w['end'],3)] for w in TW]
open('src/plan.gen.ts','w').write("// generated by plan/make_board.py (locked to vo/timings.json); do not edit\nexport const FPS = 30;\n"
 f"export const DURATION = {round(end*FPS)};\nexport const SHOTS = {json.dumps(shots)};\nexport const WORDS = {json.dumps(W)};\n")
