"""The storyboard's shot list: [scene, line spoken, picture and camera, sound]. Checks itself against script.txt."""
import re, pathlib
S=[
("Bedroom, night","In this world, when you turn 10, you have to box the monster under your bed.","Push in. Gloves slide out from under the bed.","floor creak, low growl"),
("Bedroom","The winner gets the bed.","Low angle. He bounces.","crowd cheer, boing"),
("Under the bed","The loser sleeps under it. Forever.","Floor level. Eyes open one by one.","cheer cuts off, drip"),
("The ring","My brother lost in nine seconds.","Straight down on him. Stars spin.","POW, bell"),
("Under the bed","He's been under there since March.","Slow push to the beard.","one cricket"),
("Bedroom","We feed him pizza, because it's flat.","Low. A hand grabs the slice.","cardboard slide, munch"),
("Bedroom, day","And I was in trouble, because I've never won a fight in my life.","Tilt from scoreboard to face.","sad horn"),
("Bedroom, day","I lost to a balloon.","Hold. Balloon bobs, smiling.","squeak, bonk"),
("Bedroom, day","I lost to a sweater.","Handheld. Sleeves whip.","muffled yelling"),
("Bedroom, day","It had me for an hour.","Slow push. The sleeve squeezes.","clock tick, stretch"),
("Garage gym","So Grandma trained me.","Whip in. Grandma leans closer.","whistle, drums start"),
("The ring, 1952","She won her fight in 1952,","Old film look. Flashbulbs.","old crowd, camera pops"),
("Close-up","and she still has his ear.","Push to the jar. The ear twitches.","jar clink, squelch"),
("Kitchen","She made me punch a frozen turkey.","Crash zoom on the hit.","CLONK, ice crack"),
("Our street, day","She made me chase the mailman.","Camera runs backward with them.","fast feet, dog bark"),
("Our street, day","Nobody told the mailman.","Close on his face. Letters fly.","scream, paper flutter"),
("Bedroom, midnight","On my birthday, at midnight, my bed flipped over.","Camera tips with the bed.","clock bong, WHOOSH"),
("Falling","There was a boxing ring down there,","Straight down through the hole.","long falling yell"),
("The crowd","and 900 monsters eating popcorn.","Fly along the rows.","roar, crunching"),
("Close-up","The popcorn was screaming.","Push into the bucket.","tiny screams"),
("The ring","Then my monster came out.","Over his shoulder. Curtain opens.","heavy step, step"),
("The ring","He kept coming out.","Tilt up, and up.","step, step, step, step"),
("The ring","He had six arms, and a glove on every one.","Gloves pop up one by one.","six punches: pop pop pop"),
("Close-up","His name was Kevin.","Hard stop on the name tag.","music stops, cough"),
("Close-up","Ding!","Bell shakes the frame.","DING"),
("The ring","Round one. I closed my eyes, and I swung as hard as I could.","Slow motion swing.","long whoosh"),
("The ring","I knocked out the referee.","Snap to full speed.","POW, whistle falls"),
("The ring","Round two. Kevin hit me so hard, I tasted Tuesday.","He flies past. Calendar pages swirl.","BOOM, slurp"),
("Over the crowd","My tooth flew into the crowd,","Follow the tooth.","whistle through air, tink"),
("The crowd","and the Tooth Fairy threw me a dollar.","Snap to her. Bill spins at us.","cash register, burp"),
("Corner","\"Look at his knees!\" yelled Grandma.","Whip to the corner.","megaphone squeal"),
("Close-up","They were shaking.","Down at the slippers.","rattle, squeaky toy"),
("The ring","And Kevin wasn't even looking at me. He was looking at my closet.","Slide off Kevin to the closet.","sound drains away"),
("The ring","Round three. I put my gloves down. \"Kevin, what's in the closet?\"","Slow push in.","one soft bell"),
("The crowd","900 monsters stopped chewing.","Dead still. Only the camera moves.","total silence"),
("Close-up","\"Kid,\" he whispered, \"why do you think we all live under the bed?\"","Tight on the two faces.","whisper, heartbeat"),
("The closet","The closet door creaked open,","Creep forward.","long creak"),
("The closet","and out came a sleeve.","Floor level. It feels its way out.","wool dragging"),
("The closet","It was the sweater.","Rack from his face to the sweater.","violin screech"),
("The ring","It was as big as a bus now, and it was hungry.","Pull back, still not far enough.","huge stomach rumble"),
("The crowd","It ate the front row.","Shake. Monsters fly in.","vacuum, screams"),
("Close-up","It ate the bell.","Hold on the lump going up.","GULP, muffled ding"),
("The ring","It ate Kevin, one glove at a time.","Push to Kevin's face.","slurp, slurp, slurp"),
("The ring","\"Who even made that thing?\" I yelled.","Whip to him.","roar behind him"),
("Corner","Grandma looked at her shoes. \"It was a gift,\" she said.","Slow push. Needles slide out of view.","everything quiet, click"),
("Close-up","Then I saw it. One loose thread.","Push along the thread.","sparkle, heart beat"),
("Close-up","I can't win a fight. But I can chase a mailman.","Push to his grin.","drums come back"),
("Our street, night","So I grabbed that thread, and I ran. Out the door, down the street,","Camera runs backward in front.","fast feet, zzzzip"),
("Our street, night","past the mailman. He started running, too.","Mailman slides into frame.","scream, paper flutter"),
("The ring","When I got back, there was no more sweater. Just a mountain of yarn,","Tilt up the mountain.","soft flump"),
("The ring","and Kevin, and 900 monsters, all clapping.","Kevin pops out. Crane up.","POP, huge cheer"),
("Bedroom, night","Now we have bunk beds. I'm on top, my brother's in the middle, and Kevin's on the bottom.","Slide down, bed by bed.","soft music, snore"),
("Bottom bunk","He needs a night light.","Push in. Kevin's eyes shift.","click, little sigh"),
("Living room","But Grandma felt bad about all that yarn.","Slow push.","sniff, clock tick"),
("Living room, night","So last night, she knitted it back together.","Creep in. An eye button turns.","needles: click click click"),
("Bedroom, night","And this time, she gave it legs.","Tilt up from the feet. Cut to black.","thump. thump. thump."),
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
    out=["# You Have To Box The Monster Under Your Bed: shot list","",f"{len(S)} key shots, about {f(T)} at 188 words per minute (estimated until the voice-over exists).","","| # | time | place | line | picture and camera | sound |","|---|---|---|---|---|---|"]
    out+=[f"| {i+1} | {f(t)} | {a} | {b} | {c} | {d} |" for i,((a,b,c,d),t) in enumerate(zip(S,times()))]
    (pathlib.Path(__file__).parent/"SHOTS.md").write_text("\n".join(out)+"\n"); print(f(T),len(S))
