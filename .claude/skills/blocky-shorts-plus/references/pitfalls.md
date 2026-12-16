# Pitfalls: what went wrong in 7 test rounds, and how to avoid it

The template's 10 s example went through 7 render → compare → critic → fix rounds (majors per round: 9, 7, 5, 6, 4, 2,
0). Every item below was a real defect in a render.

## Look
| defect | cause | fix |
|---|---|---|
| candy-bright, neon toy look (L* 64, chroma 45 vs targets ~48 / ~28) | the toon defaults: high ambient, high saturation | ambient ≈ half, stronger sun, saturation ≤ 1, grass #4f8f2c not neon; measure every version with `scripts/compare.py` |
| no deep shade, flat | hemisphere light dominating | hemisphere ≈ 0.66, contact shadows under every foot, body, rock, trunk and house base |
| grass read as polka dots | tiled blotchy texture | value noise at two scales + fine specks; never round blobs |
| the "wilted" patch read as mud, then as a spotlight, then as a smudge | wrong colour; then a hard disc; then a wide blur | grey-green #646a55 / #8a8f7a, cracks + dead stalks, a defined edge ~20% soft |
| sparkles landed on a tree or a forearm | burst centred on the head, random directions | burst around the prop, upward directions only |
| dust puffs read as soap bubbles | translucent spheres | opaque, flat, fast scale-out |

## Things passing through each other
| defect | fix |
|---|---|
| shoes hover above the grass, shadow detached | soles pressed 8–15 mm into grass + a contact blob + a darker footprint |
| the held cone inside the arm box | hold the prop 5 cm **past** the hand end, never inside the arm |
| her cone leaned 35° into her face | after any arm raise, apply the exact inverse rotation so the prop is upright in the world, then add the deliberate tilt |
| petals through the shoe | spawn flowers beside/behind the planted heel, never under the swing path; `check_motion.ts` tests flowers vs soles |
| a corner of the rock inside the toe | move props a few cm; `check_motion.ts` reports overlaps |
| raised arms cut into the torso | arms raised sideways also move outward from the shoulder |

## Framing (the most frequent major)
| defect | fix |
|---|---|
| the action happened half out of frame (the trip at the left edge) | `framing_check.ts`: project every character's boxes through every camera on every frame; fail if cut |
| the end two-shot cropped one character and left 40% empty grass | centre the pair, ≥ 6% margins, fill the lower half with the story (patches, flowers) |
| the hero's own near arm covered his face in the hook | hold the prop in the far hand, swing the near arm low; the check tests face and prop vs the own arms |
| a lamp pole / mailbox "growing" out of a head | the check measures props near heads (≥ 1 head width away) |
| the foreground back of a character took 40% of the frame | keep a foreground body ≤ 30% of the frame width |
| a 1.1 s shot of nearly empty sky | ≤ 0.65 s, keep a roof or tree at the frame edge, make the flying object 6–8% of the width |
| thumbnails disagreed (critic vs builder) | judge on full frames, not on the contact sheet; trust the numeric checks for framing |

## Motion and blur
| defect | cause | fix |
|---|---|---|
| flowers in the hook showed 6–8 stacked hard-edged copies | big close objects sliding fast past a moving low lens; 4 blur samples | keep the camera still relative to the ground in that shot; shutter 45° there (`BlockyTest.tsx`) |
| the fall smeared into a "plank" | 180° shutter on a fast whole-body move | 126° by default, 72° on the fall shot |
| the fall read as floating at 45° | the motion restarted from zero speed mid-fall | one continuous accelerating ease-in from the tip to the impact; the hip never rises |
| the fall ended as a flat heap of overlapping boxes | limbs folded into the body | arms forward in a V, legs straight, the shin resting on the rock, a small bounce |
| the walk read as a slide | legs only | ±30° legs, counter-swinging free arm, small body dip and sway |
| three near-identical frames in one shot | only the push changed | one pose change or head turn per ~0.5 s, or split the shot |
| a cheering arm ghosted for 3 frames | arm rotating too fast for 4 samples | fewer degrees per frame (≤ ~4 rad/s) |
| the flicker tool flags a frame | real cut between two shots of the same character, or fast motion | trace each flag on full frames; a new flag at a code change is real |

## Story readability
| defect | fix |
|---|---|
| the hook was a shin and a shoe: no one to care about | the hero's face, the prop and the rule's effect in one frame from 0.0 s |
| "the catch" was cut away (scoop in the sky → already on the cone) | show the landing on screen: the cone lifted toward it, a 2-frame squash, a pop ring, the face flips on that frame |
| the twist's other half (his loss) was too small to see in a wide | wilt 4–5 flowers clearly (tilt ≥ 60°, shrink, grey-brown) and end on a closer over-the-shoulder two-shot |

## Process
- A critic told to "find problems" always finds some, and some are wrong. Verify each item on full frames before
  fixing; stop when the verified majors are gone.
- Keep every render (`render.sh` refuses to overwrite a version) and compare versions side by side.
- An unattended run stops at the first approval prompt. Pre-approve only the commands the run needs (`render.sh`,
  `npx --no-install remotion`, the Python scripts) before you leave; never switch approvals off.

# Round 2: a voiced Short

One voiced Short, built with the library in `template/src/library/`. Every row was a real defect; the rule column makes the first
version right. In short: **set every lens with numbers** (a numeric lens check), **look at every shot** (`shot_sheet.py`),
**measure the film** (`critic.py`) before calling a version done.

## Voice and plan
| defect | cause | rule |
|---|---|---|
| Whisper skipped the first 3 lines (0–6.9 s got guessed times) | the script's opening was passed as `initial_prompt` | never give Whisper the script as a prompt; align Whisper's words to the script afterwards (`template/vo/transcribe.py`), and warn on any unheard word |
| "99" in the transcript vs "Ninety-nine" in the script | Whisper writes numbers as digits | captions use the script's words, Whisper only gives the times |
| the planner warned on every shot | its old comment said 4–7 s per shot | shots follow style.md §5 (a cut every ~1.25–1.5 s); plus: `plan_src.py` WARNs outside 1.0–1.8 s and FAILs under 0.6 s |
| (plus) a slow, pausy take made every shot long and the Short drag | long breaths between lines; a reading pace near 180 wpm | `vo/prep_voice.py`: pauses > 0.2 s cut to 0.2 s, pace checked (~260 wpm for the fast format; a slower story read is a choice, say it) |
| (plus) anchor words never found | the anchor kept its punctuation ("bloom,") | anchors match without punctuation; give the n-th occurrence for repeated words |
| (plus) the Whisper model download hung on xethub | the HF Xet CAS host blocked by the network | `HF_HUB_DISABLE_XET=1` downloads through the normal LFS hosts |

## Lenses and framing (the most frequent defects again)
| defect | rule |
|---|---|
| the lens sat inside a character (a walking character, a sitting character's shoe) | run your numeric lens check after every staging change: LENS_IN fails if the lens is inside a body or furniture |
| a character or a customer stood between the lens and the subject | BLOCKED check (the lens→subject line); move background extras off every lens line |
| a face shot showed the back / side of the head (5 shots) | FACING check: in a face shot the face must turn toward the lens (dot > 0.3). When a character faces a shelf or a wall, shoot **from inside the shelf** (frame-in-frame between two boards) or from the far end of the aisle |
| the near arm covered the face while pointing / waving | point and wave with the arm **far** from the lens (compute which side the lens is on) |
| the lens aimed at a moving prop and jerked with it | aim at a fixed point (or a face); never at a prop that is being raised |
| a caption covered a price tag / a held card | keep diegetic text above the caption band (y < ~0.6 of the frame): raise the prop or lower the lens |
| text ran off its sign (a long word lost its first and last letters) | every text card shrinks its font to fit 86 % of its width (`textTex` in `library/props.tsx`) |
| a small character (0.7×) leaning in sank behind a counter: a one-colour frame | hide a box under small characters so their head clears the furniture in the close-ups |
| a moving pair: the camera ahead of the kid was inside the dad | the follower walks **behind**, never between the lens and the hero |
| shots of a set aimed by guessing took 3–4 tries | search lens positions numerically: "face toward the lens + subject and prop inside ±12.5° + nothing in between" |

## Passing through each other
| defect | rule |
|---|---|
| a background customer stood inside the dad; the dad stood inside the sitting kid; the kid stood inside a shelf; the kid's chest went into the window sill | OVERLAP check: characters vs characters (cylinders) and vs furniture boxes, on every frame; move people when you move anyone |
| a body in a bed / at a sill | leave 5–10 cm between a leaning body and the furniture |

## Motion
| defect | rule |
|---|---|
| characters stiff in stills, frozen between moves | an idle layer on every actor (`alive()`): breathing bob, slow sway, head + arm drift, antenna wobble |
| big moves flat | anticipation + overshoot (`pop()`): a small dip back, a fast move, a settle |
| shock arms / a raised card smeared into a blur ("out of focus") | a big arm move takes ≥ 0.7 s (≤ ~4 rad/s); a raised prop ≥ 1.0 s |
| the strongest flicker spikes | trace each on full frames: lightning, a caption switch and a big prop sweeping are legit; a jerking lens is not |

## Look
| defect | cause | rule |
|---|---|---|
| a flat, "not premium" look | ambient-only light | key + soft fill + strong rim per shot (style.md §8), bloom on emissives, fake AO, coloured bounce lights |
| a hidden sign behind a hanging mobile | props hung at sign height | hanging props ≥ 0.5 m below signs |
| an orange shirt washed to peach | a strong practical light right over the hero's walk | practicals ≤ ~3 near characters; check skin and shirt colours on the hero in every set |
| a store wide at L* 62 | white floor tiles + low bloom threshold | store exposure ~0.28, tiles ≤ #d4c6f4, bloom threshold 0.8 indoors |
| a night room 30 % near-black | dark navy walls + only moonlight | walls ≥ #4a52b0, hemisphere ≥ 0.65, a warm lamp fill |
| Jupiter's top blown out | a lightning point light next to the planet | effect lights ≤ 1 intensity, ≤ 1.6 m range |
| the hero planet's storm on its back side | the spin turned it away | time a planet's slow spin so its feature faces the lens in its insert |
| a glass jar rendered as solid white | opacity 0.2 + a glow light against the glass | glass opacity ~0.1, front faces only, glow lights off the glass |

## Acting (plus, measured on the template with `tools/check_still.ts`)
| defect | cause | rule |
|---|---|---|
| B stood like a statue for 5.3 s (fewer than 3 moving channels), 3.8 channels moving on average | only a hand-keyed arm and a head bob | `alivePose()` on every actor (breathing, sway, head drift, arms, antennae): 1.2 s, 6.7 channels after |
| 2 blinks in 10 s, at fixed times | hand-placed blink windows | `autoBlink(t, seed, reacts)`: every 2.2–4.8 s, doubles now and then, one blink 3 frames before every reaction, none for 0.4 s after |
| a reaction read late | the face changed but the body did not | `react()`: face ON the word frame, head snaps 2 frames early, body takes with a wind-up + overshoot, then holds |
| (plus) a crouch before a hop sank the shoes 3.6 cm into the grass and onto a flower | rigid legs: lowering the hips pushes the soles down | crouch and landing squash move the UPPER body (`bob`), never `y`; a torso tilt turns the legs back by the same angle |
| (plus) the idle layer moved a held cone 1.4 cm off a flight path, and an arm 0.2 % out of frame | idle drift on a pose that must line up exactly | fade the idle layer (`w`) around hand-offs and catches; re-run framing after adding acting (a lens may need +1° fov) |
| (plus) an overshoot on a head TURN widened a tight two-shot past 30 % | overshoot on yaw swings the head sideways | overshoot the head lift (pitch); keep the turn (yaw) smooth in tight lenses |

## Process
| defect | rule |
|---|---|
| a version or a still overwritten by reusing a name | never overwrite: `render.sh` refuses an existing version and keeps the raw sub-frame render (`v<N>_sub.mp4`); `stills.sh` refuses a used tag; `compare.sh` / `shot_sheet.py` refuse an existing sheet. Number the full film apart from tests (`NAME=short_v`) |
| `render.sh` stopped after the video (no QA) | its line `tr -d ",<CR>"` holds an invisible carriage return (ffprobe prints `369,\r` on Windows); a Python re-save turned it into a line break. Edit shell scripts byte-safe; never re-save them through a text round-trip |
| a filtered render output hid the failure | write every render's full output to `v<N>_render.txt`; never pipe it through `grep` |
| a `// comment` appended mid-line commented out the rest of a code line (twice) | comments on their own line; typecheck after every code edit, before any render |
| a failed bundle left a half-written `build/` that blocked the next one | delete `build/` (generated files only) after a failed bundle |
| `python3` opened the Microsoft Store | Windows stub; `render.sh` / `stills.sh` now skip it (`tools/pick_python.sh`); `PYTHON=/path` still overrides |
| faster-whisper crashed (`metadata_errors`) | pin `av<16` with faster-whisper 1.2.x |

## Lessons log (written after every Short by tools/log_lesson.py)
| date | Short | defect | cause | fix / rule |
|---|---|---|---|---|
| 2026-12-13 | Shadow Home | 4 shots (voice from a dark doorway) rendered as pure black frames | the speaker stood in an unlit hall lined with near-black materials; nothing lit him | never let a shot's mean brightness fall under ~15/255: a speaker hidden in the dark gets a dim cold point light (distance <= 1.6 m) and a back wall a step lighter than him, so he reads as a silhouette or a face |
| 2026-12-13 | Shadow Home | a face close-up came out black | Fit() azimuth put the lens behind the house wall (inside the set) | after Fit, check the lens is not inside a set piece; for close-ups reuse an azimuth that already worked in the same scene |
| 2026-12-13 | Shadow Home | lamp posts in front of the lens and shadows reading as blobs | the key light came from in front of the walker | put the story light behind the walker so his shadow falls ahead of him and toward the lens; lift projected shadows eps 0.02 above additive light pools |
| 2026-12-13 | Shadow Home | close shots on a 9:16 frame cut off heads and hands | hand-placed cameras were too close: the vertical frame is narrow | use Fit(az, el, fov, points) auto-framing (src/library/fit.ts) and sample to shot end - 0.04 s so it never solves on the next shot's frame |
| 2026-12-13 | Shadow Home | music inaudible (-41 LUFS) under the voice | music gain too low in mix.py | check stems: voice ~-17, music ~-31, sfx ~-33, bed ~-32 LUFS; master -14 LUFS / -1 dBTP |
| 2026-12-13 | Shadow Home | a 138 s Short on a 4-CPU machine with no GPU: half-size draft 59 min, full size ~1-1.5 h, motion blur x4 ~5 h | software GL | plan renders: half-size draft first, full-size sharp final; motion blur only overnight |
| 2026-12-14 | Seat 13 | 25 of 72 bus shots had the lens inside a seat, a kid or a wall | hand-placed lenses and Fit distances in a 2.3 m wide bus full of seated kids | tools/lens_check.ts (box model of seats, walls, people; lens-inside + line-of-sight) before any render; Auto lens A() tries the asked angle, then turns/raises/widens, and clamps the lens inside the bus |
| 2026-12-14 | Seat 13 | close shots in a crowded set were cluttered with foreground heads and seatbacks | real geometry between lens and actor | wild walls: per shot, hide extras and seats (never principals or seat 13) that hold the lens, block the line to the subject, or sit within 0.55 m of the lens (clear.ts cullFor) |
| 2026-12-14 | Seat 13 | a bent-over character's face was hidden from every eye-level angle | head pitched down toward what he touches | put the lens where his eyes look (low, from the seat he wipes) instead of eye level |
| 2026-12-14 | Seat 13 | kids phased into each other and their knees went into the seatbacks in front | bus built to real proportions (0.85 m rows, 0.43 m aisle) but blocky kids are wider and their legs stick straight out | build bus/classroom sets about 1.3x real width; row pitch >= hip-to-knee + seatback (0.98 m at kid scale); lens_check.ts now reports people overlapping people |
| 2026-12-14 | Tree Town | A half-size draft surprised the user (Seat 13: not what I expected) | the first thing the user saw was a finished-looking video | Before any draft send a storyboard of real 3D stills: Mids (one frozen mid-frame per shot) at 0.25 scale, contact sheets with shot ids; get a yes first |
| 2026-12-14 | Tree Town | Gag-style shorts were slow to block with continuous walkers | every shot shared one timeline of walker keys | For gag/rule shorts stage each shot on its own: stage(ctx) gives actors+props, lens(ctx,stage) gives a placed lens or a Fit around stage points (examples/treetown/Film.tsx) |
| 2026-12-14 | Tree Town | A kid sitting on a branch read as a red block | rigid legs straight forward point at a frontal lens | Seated on a ledge: legs ~0.45 rad (down-forward) and a lens 30-40 deg off the front |
| 2026-12-16 | Not Today, Mother | An uploaded ElevenLabs voice ran 183 wpm and felt sleepy | TTS takes are paced for reading | Speed it with rubberband tempo 1.3 + pitch 0.917 + formant preserved, cut chest/presence EQ and compress hard (examples/cat/bored_voice.sh): faster AND more deadpan; then re-run prep_voice on the result |
| 2026-12-16 | Not Today, Mother | Seated adult's legs sank into the couch seat and the dog clipped her arm | Standing-pose hip height used for sitting; no animal/people overlap check | Sitting: legs pi/2 straight out, hip y = seat + shoe depth/2 + 8 mm; run examples/cat/cat_check.ts (every frame, OBBs for people/cat/dog + set boxes) until 0 shots flagged: it went 25 -> 0 in 5 rounds |
| 2026-12-16 | Not Today, Mother | Reverse angles showed black void; ceiling rendered black; bedside clock blew out | Sets built open on the lens side; unlit ceiling; emissive 1.6 | Build every room with a front wall (cast=false) and a ceiling with emissive ~0.35; keep emissive props <= 0.3 |
| 2026-12-16 | Not Today, Mother | Lenses ended up behind the subject or outside the room after layout changes | Fit azimuths re-solved against new geometry | After any set change, re-render the Mids storyboard and look at every shot, not just the checker numbers; flag closeUp shots so the checker allows body cut-offs |
| 2026-12-16 | Not Today, Mother | Full motion-blur render estimated 4-5 h for 48 s on 4 CPUs | 4 sub-frames at full size = 16x the half-size draft (21 min) | On a CPU-only machine render the final sharp at full size (tools/render_fast.sh): 48 s took 23 min. Motion blur only when there is time to spare |
| 2026-12-16 | The Bath | The user asked for a better version of the first script draft | draft 1 retold the premise with few jokes and a soft ending | Pack a joke or turn into almost every line; give the narrator a cruel choice right before its fall (I could. I licked my paw instead.); cut away from the fall (The sink was slippery. That's all I'll say about that.); end on a callback that flips the hook (nine lives -> best day of HIS life) and a lie that contradicts the whole story |
| 2026-12-16 | The Bath | The user picked the slower voice (1.3x, 215 wpm) over 1.45x (236 wpm) | the 240-260 wpm target is not what this user wants for the cat narrator | Offer two speeds of the bored treatment (1.3x and 1.45x) as mp3s and let the user choose; default this user's cat monologues to 1.3x |
| 2026-12-16 | The Bath | ElevenLabs added an unscripted Ow! after It's me. | TTS ad-libs on emotional lines | prep_voice/transcribe lists script vs whisper differences: report every extra word to the user and ask keep or cut (this one was kept as the cat's yelp) |
| 2026-12-16 | The Bath | Whisper model download failed (cas-server.xethub.hf.co blocked) | huggingface_hub uses the Xet backend by default; this sandbox only allows the classic LFS CDN | Run transcribe/prep_voice with HF_HUB_DISABLE_XET=1 |
| 2026-12-16 | The Bath | The user wanted the cat in the water to look much wetter or bubbly | a darker fur colour alone did not read as wet at phone size | A state change must read in silhouette: soaked = slimmer body and tail, glossy fur (rough 0.22), spiky wet clumps on head and back, flat ears, drips; bubbles = a foam hat, foam on back/chest/tail, one on the nose (examples/bath kitty.tsx wet + soap) |
| 2026-12-16 | The Bath | Storyboard stills came out torn (the top half of one frame over another) | remotion render --concurrency=2 with --gl=angle on this CPU-only container | Render storyboard/look-dev stills with --concurrency=1 (46 stills at 0.4 scale ~1 min); the full-size final at concurrency 4 was clean |
| 2026-12-16 | The Bath | Plan anchors landed on the wrong word (a 0.24 s flash shot) | anchors match case-insensitively: The also matches the earlier the | Count the nth occurrence of the lower-cased word in the line (The edge -> (4, The, 3)); print the line's word times before choosing anchors |
| 2026-12-16 | The Bath | In a small bathroom Fit() lenses ended up outside the walls, inside the dog, or behind Mother | Fit solves distance only; a 5 m room leaves no room behind wide azimuths | In rooms under ~5 m use placed lenses for wides and two-shots and Fit only for close-ups at azimuths facing the open side (+z); for a character facing the back wall put the lens above the tub/back corner and turn her head to it with lookAt (MCAM in examples/bath/Film.tsx) |
| 2026-12-16 | The Bath | A dog carried under Mother's arm read as a dog floating in front of her | the dog is placed at the hand point, upright, no tuck | For a carried animal: rotate it horizontal (roll ~pi/2), hug it to the hip side away from the lens, and frame from the free side; not yet solved in the engine |
| 2026-12-16 | The Bath | Semi-transparent water and glass rendered opaque | Bx op set opacity without transparent: true | Bx/plastic: any opacity < 1 must also set transparent: true (fixed in examples/bath/sets.tsx) |
