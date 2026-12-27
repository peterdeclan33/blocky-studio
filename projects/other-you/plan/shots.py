"""The storyboard's shot list: [scene, line spoken, picture and camera, sound]. Checks itself against script.txt."""
import re, pathlib
S=[
("Home, day","In this world, on your 10th birthday, somebody knocks on your door, and it's you.","Push in on the two faces.","door creak, gasp"),
("Home, day","Only one of you can stay.","Vote Man unfolds his arms over them.","low riser"),
("Kitchen","Your family votes, and the box has teeth.","Slow push to the box.","paper shuffle, ding"),
("Cousin's street","My cousin lost to a cousin who could juggle.","Whip in. Balls keep flying.","whip, pop pop pop"),
("Next door","The boy next door lost to himself with better hair.","Slide along. Hair sways.","sparkle, hair whoosh"),
("Front door, night","The loser walks out into the dark,","Low, behind the loser. Eyes blink in the dark.","slow footsteps"),
("Front door, night","and the door locks behind him. Don't look through the mail slot. Something looks back.","Hold. Fingers slide out under the door.","SLAM, silence"),
("Close-up, doormat","And the new you always shows up in worn-out shoes, like he's walked a very long way.","Floor level. Toe wiggles.","squeak, squeak"),
("Close-up","Nobody asks why. They just smile, and scratch your face off the photos.","Whole family stares, smiling. A photo gets scratched.","one cough"),
("Kitchen","So I was in trouble. I bite.","Crash zoom to his grin.","CHOMP"),
("Living room","I once sold our couch.","Hold. Money fans.","cash register"),
("Hallway","And I have never closed a door in my life.","Pull back. All doors open.","creak, creak, creak"),
("Kitchen","Not the fridge,","Hard cut. Food slides out.","glass clinks"),
("Our street","not the car,","Hard cut. Dad holds his hat.","car alarm"),
("Bathroom","not the bathroom.","Hard cut. Grandma freezes.","splash, scream"),
("School hallway","At school, they call me Drafty.","Track with him. Papers fly.","wind, lockers rattle"),
("Kitchen, snow","Every day, Mom yells the same thing. \"Were you born in a barn?\"","Slow push on Mom.","blizzard, teeth chatter"),
("Home, birthday","Then I turned 10. Knock. Knock. Knock.","Whip to the door.","party horn, 3 knocks"),
("Front door","It was me, in a tie, smiling with way too many teeth.","Tilt up, shoes to smile. Head tips slowly.","music box, one wrong note"),
("Close-up","\"Good evening,\" he said. \"I love your porch.\"","Over my shoulder.","tooth sparkle"),
("Laundry","By lunch, he'd ironed the dog.","Hold. Dog wobbles flat.","steam hiss, boing"),
("Kitchen","He wrote our toaster a thank-you note, and the toaster smiled.","Slow push to the note.","ding, toast pops"),
("Living room","He bought back the couch.","Tilt up to the couch.","hero trumpet"),
("Living room","So I tried being nice, too. I hugged Grandma,","Slow push. She's rigid.","sweet strings"),
("Our street","and she called the police.","Snap cut.","siren, handcuffs"),
("Living room, midnight","At midnight, the Vote Man opened the box.","Low angle. The box opens its mouth.","clock bongs, creak"),
("Living room, midnight","Dad picked him. My sister picked him twice.","Pan Dad to sister. A face at the window.","2 pen clicks"),
("Living room, midnight","The dog used both paws.","Drop down to the dog.","stamp, stamp"),
("Living room, midnight","Even I picked him. He'd made pancakes.","Tilt up the pancakes.","chewing"),
("Close-up","Mom wrote \"both,\"","Mom shows it to the lens.","pen scratch, warm chord"),
("Living room, midnight","and the Vote Man threw it out.","Follow the paper down.","crumple, clunk"),
("Close-up","I got one vote, in very neat handwriting. \"Drafty, please.\"","Creep in on the card.","music drops out"),
("Living room, midnight","I looked at the other me. He'd stopped smiling.","Slow push. His smile is gone.","soft piano"),
("Front door, midnight","But rules are rules, so I walked out.","Behind him. He gets small.","footsteps, cold wind"),
("Street of doors","There was no porch. Just a street of front doors that never ended,","Crane up to the moon and the upside-down city.","deep boom, echo"),
("Street of doors","and on every step, a me.","Slide past. All heads tip together.","murmurs"),
("Street of doors","Me with a mustache.","Snap cut.","pop"),
("Street of doors","Me with a parrot. The parrot was also me.","Snap cut.","pop, squawk"),
("Street of doors","And they were all whispering the same thing. \"Good evening. I love your porch.\"","Down the line. All bow at once.","many whispers, almost in sync"),
("Close-up","They were practicing.","Slow push to his eyes.","one piano note"),
("Memory","He wasn't a better me. He was just a me who'd lost 40 times, and walked to the next door, and knocked.","Slow drift to the marks.","chalk scratch"),
("Street of doors","Then I felt warm air on my neck. I'd left our door open.","Rack to the gold door.","warm hum, creak"),
("Our door","\"Were you born in a barn?\" yelled Mom.","Crash zoom to Mom.","echo, music slams in"),
("Street of doors","Every single me turned around. Then we all ran for it.","All heads snap round. Then the stampede.","stampede"),
("Kitchen","Boom! 400 of me, in one kitchen.","Camera shake.","BOOM, dishes break"),
("Kitchen","\"Only one can stay!\" screamed the Vote Man.","Low angle, tilted.","whistle, echo"),
("Kitchen","Mom looked at all of us. \"Who left that door open?\"","Push on Mom. Quiet.","all sound stops"),
("Kitchen","400 hands went up.","From above. All at once.","one big whoosh"),
("Close-up","Then, very slowly, the one in the tie put his hand up, too.","Slow push. Music swells.","soft strings"),
("Kitchen","\"See?\" said Mom. \"That's one kid. There's just a lot of him.\"","Pull back. All hug in.","full warm chord"),
("Front door, dawn","The Vote Man checked his book twice, and he went home.","Hold. He shuffles off.","page flips, sad horn"),
("Hallway","Now there are 401 of me and one bathroom.","Slide down the line.","knocking, flush"),
("Kitchen, day","The nice one bit me yesterday. I was so proud.","Push in. Happy tear.","CHOMP, violin"),
("Living room, night","But last night, somebody knocked.","Everyone turns at once.","3 knocks"),
("Front door, night","It was Mom, with cookies, smiling with way too many teeth.","Tilt up, shoes to smile. Head tips slowly.","music box again"),
("Living room, night","And Mom was standing right behind me.","Push past the box to both Moms. Cut to black.","pen click after black"),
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
