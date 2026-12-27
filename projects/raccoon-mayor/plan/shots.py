"""The storyboard's shot list: [scene, line spoken, picture and camera, sound]. Checks itself against script.txt."""
import re, pathlib
S=[
("Parade stage","In this town, the mayor is three raccoons in a coat, and it's illegal to notice.","Low angle. Everyone looks up.","brass band, off key"),
("Close-up","I noticed.","Snap push to his face.","music stops"),
("Square, day","You see, the mayor is 7 feet tall, and he bends in two places.","Tilt up. He wobbles.","two creaks"),
("Square, day","Last week, his stomach sneezed. Everybody said, \"Bless you, Mayor.\"","Crash zoom to the belly.","tiny sneeze"),
("Alley, dusk","And there's only one rule. If you notice, you go in the dumpster.","Slow push, low and scary.","lid creak, low riser"),
("Alley, night","Nobody has ever come back out.","Hold on the empty shoes.","crickets, far clink"),
("Close-up","My name is Gus, and noticing is the only thing I'm good at.","The eye swings to the lens.","pop, squeak"),
("Classroom","My teacher washes her sandwich in the fish bowl.","Gus looks back at us.","splish splash"),
("School bus","The bus driver has 6 hands. I never miss a thing.","Count the hands, 2 by 2.","horn, 6 quick pops"),
("Home","Mom always says one thing. \"Eyes down, coat on.\"","She does up his buttons.","button clicks"),
("Main street","She says it every morning. It's July.","Pull back to the sign.","sizzle, drips"),
("Bedroom, night","But here's the weird part. Every night, I go to sleep in my bed.","From above. Slow drift.","soft snore"),
("Roof, sunrise","And every morning, I wake up on the roof, holding a chicken leg.","Smash cut. Pull back.","rooster"),
("Doctor","The doctor says I'm growing.","Doctor's tail is showing.","rubber squeak"),
("Parade stage","Then came the big parade. The mayor waved, and his middle fell out.","Slow motion fall.","band dies, slide whistle"),
("Parade stage","It rolled across the stage.","Camera rolls with it.","bump, bump, bump"),
("Parade stage","It looked at me. I looked at it.","Over his shoulder. Freeze.","silence, one blink"),
("Crowd","The whole town looked at the sky.","High angle. All at once.","whistling"),
("Close-up","I bit my lip. I turned purple.","Slow push. He shakes.","kettle whistle rising"),
("Close-up","\"RACCOON!\"","Crash zoom, tilted.","echo, birds fly off"),
("Alley, dusk","Clang. Dumpster.","He drops in head first.","CLANG"),
("In the dumpster","Everybody who ever noticed was in there, eating lasagna.","Lights come on. Wide.","accordion, forks"),
("In the dumpster","That's why nobody comes back. It's really good lasagna.","Slow push on heart eyes.","happy chewing"),
("In the dumpster","Then we heard the siren.","Freeze. Red, then blue.","forks drop, siren"),
("Square, dusk","Animal Control. He was 9 feet tall, with a net the size of a bus.","Tilt up, and up, and up.","boot thuds, deep boom"),
("Close-up","\"Somebody yelled raccoon,\" he said.","He leans down to the lens.","leather creak"),
("From the dumpster","That was me. I peeked out. He lined up the whole town.","Over the dumpster's edge.","gulp"),
("Square, dusk","He shook the mayor. Raccoon, raccoon, raccoon.","One cut per raccoon.","3 plops"),
("The net","Into the net.","Net swings to the lens.","whoosh, boing"),
("Square, dusk","The police chief ran, and his legs went two different ways. Net.","Track, then he splits.","rip, whoosh"),
("Classroom","My teacher hid in the fish bowl. Net.","Hold. She blinks.","bubbles, whoosh"),
("Square, dusk","Then he grabbed my mom.","Quick push. Music cuts.","gasp"),
("Close-up","Her coat popped open. \"Hi, sweetie,\" said the top one. \"Hi, sweetie,\" said the bottom one.","Top, then tilt down.","pop pop pop, warm chord"),
("The line","I looked down the line. Everybody was shaking. Everybody was in a coat. In July.","Slide down the line.","teeth chatter"),
("Close-up","That's when I understood. Nobody was protecting the mayor. They all thought they were the only one.","Slow push. Tails behind him.","soft piano"),
("Close-up","And then I noticed one more thing. Animal Control was wearing a coat too. And his elbow was wagging.","Pan down his arm.","thump thump thump"),
("Square, golden","I climbed out of the dumpster. I walked right up to him.","Low. Small steps, big man.","footsteps"),
("Square, golden","And I said, \"How many dogs are you?\" Nobody moved.","Look up at him. Hold.","wind, one cough"),
("His knee","\"Five,\" said his knee.","Tilt down. Hold.","tiny voice"),
("Square, golden","He dropped the net. \"We just wanted a job,\" he said.","Coat opens. Tilt up all 5.","clatter, 5 whimpers"),
("Main street","So the mayor gave him one. He's our mailman now. He chases himself.","Camera spins with them.","barking, paper"),
("Parade stage","Now nobody wears a coat.","Coats fly up. Crane up.","cheer, brass band"),
("Chez Dumpster","The dumpster has a waiting list. And noticing is legal.","Slide along the queue.","accordion, bell"),
("Home, night","Last night, I laughed so hard, one of my buttons popped off.","Button hits the lens.","laugh, POP, tink"),
("Close-up","And something inside my shirt said, \"Shh.\"","Creep to the gap.","silence, \"shh\""),
("Close-up","I looked down. It had my eyes. It had my chicken leg.","His view. It waves the leg.","crunch"),
("Home, night","So I buttoned my coat back up.","One slow button.","click"),
("Outside, night","I didn't notice a thing.","Same shot as 2. Cut to black.","whistling, crunch"),
]
script=(pathlib.Path(__file__).parent/"script.txt").read_text()
n=lambda t:" ".join(t.split())
assert n(" ".join(x[1] for x in S))==n(script),"shot lines and script.txt differ"
W=[len(x[1].split()) for x in S]; T=sum(W)/188*60
def times():
    t=0
    for w in W:
        yield t; t+=w/188*60
if __name__=="__main__":
    f=lambda t:f"{int(t)//60}:{int(t)%60:02d}"
    out=["# Don't Notice Him: shot list","",f"{len(S)} key shots, about {f(T)} at 188 words per minute (estimated until the voice-over exists).","","| # | time | place | line | picture and camera | sound |","|---|---|---|---|---|---|"]
    out+=[f"| {i+1} | {f(t)} | {a} | {b} | {c} | {d} |" for i,((a,b,c,d),t) in enumerate(zip(S,times()))]
    (pathlib.Path(__file__).parent/"SHOTS.md").write_text("\n".join(out)+"\n"); print(f(T),len(S))
