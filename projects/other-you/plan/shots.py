"""The storyboard's shot list: [scene, line spoken, picture and camera, sound]. Checks itself against script.txt."""
import re, pathlib
S=[
("Home, day","In this world, when you turn 10, a second you knocks on the door,","Push in on the two faces.","door creak, gasp"),
("Home, day","and only one of you can stay.","Vote Man unfolds his arms over them.","low riser"),
("Kitchen","Your family votes, and the box has teeth.","Slow push to the box.","paper shuffle, ding"),
("Cousin's street","My cousin lost to a cousin who could juggle. He's still juggling.","Whip in. Balls keep flying.","whip, pop pop pop"),
("Next door","The boy next door lost to himself with better hair. It breathes.","Slide along. Hair sways.","sparkle, hair whoosh"),
("Front door, night","And there's only one rule. The loser walks out the door,","Low, behind the loser. Eyes blink in the dark.","slow footsteps"),
("Front door, night","and nobody ever comes back in. Sometimes you see fingers.","Hold. Fingers slide out under the door.","SLAM, silence"),
("Close-up, doormat","But the second you always shows up in worn-out shoes.","Floor level. Toe wiggles.","squeak, squeak"),
("Close-up","Nobody asks why. They just smile.","Whole family stares, smiling.","one cough"),
("Kitchen","I'm not a great kid. I bite.","Crash zoom to his grin.","CHOMP"),
("Living room","I once sold our couch.","Hold. Money fans.","cash register"),
("Hallway","And I have never closed a door in my life.","Pull back. All doors open.","creak, creak, creak"),
("Kitchen","The fridge,","Hard cut. Food slides out.","glass clinks"),
("Our street","the car,","Hard cut. Dad holds his hat.","car alarm"),
("Bathroom","the bathroom.","Hard cut. Grandma freezes.","splash, scream"),
("School hallway","At school, everyone calls me Drafty.","Track with him. Papers fly.","wind, lockers rattle"),
("Kitchen, snow","Mom always says one thing. \"Were you born in a barn?\"","Slow push on Mom.","blizzard, teeth chatter"),
("Home, birthday","Then came my tenth birthday. Knock, knock, knock.","Whip to the door.","party horn, 3 knocks"),
("Front door","It was me, in a tie. He didn't blink.","Tilt up, shoes to smile. Head tips slowly.","music box, one wrong note"),
("Close-up","\"Good evening,\" he said. \"I love your porch.\"","Over my shoulder.","tooth sparkle"),
("Laundry","By lunch, he'd ironed the dog.","Hold. Dog wobbles flat.","steam hiss, boing"),
("Kitchen","He wrote the toaster a thank-you note. It wrote back.","Slow push to the note.","ding, toast pops"),
("Living room","He bought back the couch.","Tilt up to the couch.","hero trumpet"),
("Living room","So I tried being nice, too. I hugged Grandma,","Slow push. She's rigid.","sweet strings"),
("Our street","and she called the police.","Snap cut.","siren, handcuffs"),
("Living room, midnight","At midnight, the Vote Man opened the box. It licked its lips.","Low angle. The box opens its mouth.","clock bongs, creak"),
("Living room, midnight","Dad picked him. My sister picked him twice.","Pan Dad to sister. A face at the window.","2 pen clicks"),
("Living room, midnight","The dog used both paws.","Drop down to the dog.","stamp, stamp"),
("Living room, midnight","Even I voted for him. He'd made pancakes.","Tilt up the pancakes.","chewing"),
("Close-up","Mom wrote \"both,\"","Mom shows it to the lens.","pen scratch, warm chord"),
("Living room, midnight","and the Vote Man threw it out.","Follow the paper down.","crumple, clunk"),
("Close-up","I got one vote, in very neat handwriting.","Creep in on the card.","music drops out"),
("Living room, midnight","I looked at the other me. He was looking at his shoes.","Slow push between them.","soft piano"),
("Front door, midnight","But rules are rules, so I walked out.","Behind him. He gets small.","footsteps, cold wind"),
("Street of doors","It wasn't our porch. It was a street with hundreds of front doors, under a moon with teeth,","Crane up to the moon and the upside-down city.","deep boom, echo"),
("Street of doors","and there was a me on every step.","Slide past. All heads tip together.","murmurs"),
("Street of doors","Me with a mustache.","Snap cut.","pop"),
("Street of doors","Me with a parrot. The parrot was me, too.","Snap cut.","pop, squawk"),
("Street of doors","And all of them were practicing. \"Good evening. I love your porch.\"","Down the line. All bow at once.","many whispers, almost in sync"),
("Close-up","That's when I understood. He wasn't a nicer me.","Slow push to his eyes.","one piano note"),
("Memory","He was just a me who'd lost 40 times. The smile was just practice.","Slow drift to the marks.","chalk scratch"),
("Street of doors","Then I felt warm air on my neck. I'd left the door open.","Rack to the gold door.","warm hum, creak"),
("Our door","\"Were you born in a barn?\" yelled Mom.","Crash zoom to Mom.","echo, music slams in"),
("Street of doors","I ran for it, and so did everybody else.","Run ahead of the crowd.","stampede"),
("Kitchen","Boom! 400 of me landed in the kitchen.","Camera shake.","BOOM, dishes break"),
("Kitchen","\"Only one can stay!\" screamed the Vote Man.","Low angle, tilted.","whistle, echo"),
("Kitchen","Mom looked at all of us. \"Who left that door open?\"","Push on Mom. Quiet.","all sound stops"),
("Kitchen","400 hands went up.","From above. All at once.","one big whoosh"),
("Close-up","Then, very slowly, the one in the tie put his hand up, too.","Slow push. Music swells.","soft strings"),
("Kitchen","\"See?\" said Mom. \"That's one kid. There's just a lot of him.\"","Pull back. All hug in.","full warm chord"),
("Front door, dawn","The Vote Man checked his book twice, and he went home.","Hold. He shuffles off.","page flips, sad horn"),
("Hallway","Now there are 401 of me and one bathroom.","Slide down the line.","knocking, flush"),
("Kitchen, day","The nice one bit me yesterday. I was so proud.","Push in. Happy tear.","CHOMP, violin"),
("Living room, night","And last night, somebody knocked.","Everyone turns at once.","3 knocks"),
("Front door, night","It was a second Mom, and she had cookies. The cookies blinked.","Tilt up, shoes to smile. Head tips slowly.","music box again"),
("Living room, night","Now we're holding a vote.","Push to Mom. Cut to black.","pen click after black"),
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
    out=["# You Meet The Other You: shot list","",f"{len(S)} key shots, about {f(T)} at 188 words per minute (estimated until the voice-over exists).","","| # | time | place | line | picture and camera | sound |","|---|---|---|---|---|---|"]
    out+=[f"| {i+1} | {f(t)} | {a} | {b} | {c} | {d} |" for i,((a,b,c,d),t) in enumerate(zip(S,times()))]
    (pathlib.Path(__file__).parent/"SHOTS.md").write_text("\n".join(out)+"\n"); print(f(T),len(S))
