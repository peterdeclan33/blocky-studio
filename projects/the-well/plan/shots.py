"""The storyboard's shot list: [scene, line spoken, picture and camera, sound]. Checks itself against script.txt."""
import re, pathlib
S=[
("Square, day","In this town, every Friday, the kid with the lowest health bar gets thrown down the well.","Mayor tosses him. Push in.","whoosh, crowd cheer"),
("Inside the well","I've been thrown in 11 times.","Looking up as he falls, bored.","wind"),
("Square, day","It keeps throwing me back.","He blasts out. Whip up.","water boom, pop"),
("Birthday","You see, you get your health bar when you turn 10.","The bar pops up. Quick push.","ding"),
("Square, day","The mayor has 9,000 health and a throne with wheels.","Low angle. Bar slides in.","coins, squeaky wheels"),
("Classroom","My teacher has 500 and a chair. I have 1. I sit on the floor.","Teacher first, then drop to him.","chair creak, sad pop"),
("Rich bedroom","Being scared drains your bar, so rich people pay a guy to check under the bed.","Slow push to the dark gap.","clock tick, low riser"),
("Square, day","But here's the weird part. The first time, I flew out soaking wet.","Straight on. Dead stare.","splat, drips"),
("Square, day","The second time, I had a sandwich.","Same angle. Snap cut.","pop"),
("Square, day","The third time, I had a haircut.","Same angle. Hair wobbles.","pop, sparkle"),
("Close-up","And there's always a stamp on my forehead. TOO SMALL. LOVE, GARY.","Crash zoom to the stamp.","stamp thud"),
("Square, day","Nobody knows who Gary is.","Everyone shrugs together.","silence, one cough"),
("Home","Mom used to cry. Now she just hands me a towel.","She doesn't even look.","drips, towel flop"),
("Square, Friday 12","Then came Friday number 12. The mayor picked me up, and the well burped.","Hold, then camera shake.","huge burp"),
("Square","A giant hook came out. On the hook was a massage chair.","Tilt up the rod, down the line.","reel clicks, angel chord"),
("Square","\"Finally,\" said the mayor. He sat down.","Slow, calm push in.","buzzing chair"),
("Square","Yoink!","0.5 s. Hat stays in the air.","YOINK, whoosh"),
("Square","Next, the hook had a hot tub. Yoink! There went 6 lawyers.","Hold on smiles, then gone.","bubbles, YOINK"),
("Square","The police chief ran to stop it, but then he saw the donut. Yoink!","Tracks his run. He stops.","sparkle, YOINK"),
("Square, dusk","In 10 minutes, every gold bar in town was gone.","High and wide. Empty town.","wind, hat rolling"),
("Close-up, dusk","That's when I understood. It was never a monster. It was a guy fishing. And you always throw back the little ones.","Slow push, hook to stamp.","music drops out, riser"),
("Over the well","So I jumped in.","Top down. He drops away.","long falling whoosh"),
("Gary's lake","At the bottom was a lake, and a boat, and Gary.","Biggest wide. Slow reveal.","echo, deep boom"),
("Gary's lake","He was 200 feet tall, in a very tiny hat.","Tilt up, stop on the hat.","tiny squeak"),
("The bucket","His bucket was full of screaming rich people.","Look down into the bucket.","tiny screams"),
("Gary's lake","He was buttering a pan.","Hold. He hums.","butter scrape, humming"),
("In the bucket","I climbed into the bucket. \"Everybody, get scared!\" I yelled. \"We are scared!\" said the mayor. He still had 8,000.","Whip from kid to mayor.","panic crowd"),
("In the bucket","So I read them the recipe. \"Step 1. Peel the mayor.\"","He clears his throat.","paper unroll, silence"),
("Close-up","Their bars dropped like rocks. 8,000. 600. 12. 1.","One jolt per number.","4 falling dings"),
("Gary's lake","Gary picked up the mayor and measured him. He sighed.","Gary's shoulders sink.","giant sigh"),
("Close-up","Stamp! TOO SMALL. He threw him back.","Stamp fills the lens.","STAMP"),
("Mom's yard","Stamp! Stamp! Stamp! It rained lawyers all over town.","Mom looks up, unbothered.","3 stamps, thuds"),
("Gary's lake","Then he picked up me. Ding! I looked up. My bar was gold. 11 weeks of sandwiches.","The bar fills across the top.","DING, gold shimmer"),
("In Gary's hand","I tried to get scared. But I'd been down there 11 times. It felt like my uncle's house.","He leans back with a soda.","straw slurp"),
("Gary's lake","Gary smiled. He reached behind his back, and he pulled out a camera.","Scary low angle, then camera.","fear riser, cuts off"),
("The photo","Click! He took one photo with me, stamped my forehead, and threw me home. BEST CATCH EVER. LOVE, GARY.","White flash to a photo.","shutter, stamp"),
("Square, golden","Now everybody in town wants to be a 1. The mayor sits on the floor. I got his throne, and it does have wheels.","He rolls right past.","squeaky wheels, wheee"),
("Yard, night","But last night, there was a hook in my yard, with a sandwich on it.","Slow creep in.","crickets, creak"),
("Close-up, night","I know it's a trap.","Hold one beat.","silence"),
("Yard, night","It's just a really good sandwich.","He walks to it. Cut to black.","YOINK after black"),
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
    out=["# The Well Keeps Throwing Me Back: shot list","",f"40 key shots, about {f(T)} at 188 words per minute (estimated until the voice-over exists).","","| # | time | place | line | picture and camera | sound |","|---|---|---|---|---|---|"]
    out+=[f"| {i+1} | {f(t)} | {a} | {b} | {c} | {d} |" for i,((a,b,c,d),t) in enumerate(zip(S,times()))]
    (pathlib.Path(__file__).parent/"SHOTS.md").write_text("\n".join(out)+"\n"); print(f(T),len(S))
