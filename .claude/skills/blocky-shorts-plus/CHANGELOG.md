# Changelog

## 2.1 · lessons from the first long story (Shadow Home, 138 s, 108 shots)

- **Auto-framing lens** (`src/library/fit.ts`): `Fit(az, el, fov, pts, {pad, face, push, follow})`. Say what must be in
  frame and where the lens looks from; it solves the distance at which everything fits the 9:16 frame for the whole
  shot, then pushes in. Hand-placed lenses were too close in most shots: a vertical frame is only 56 % as wide as it
  is tall. Sample to the shot end minus a frame (sampling the end itself picks up the next shot's blocking).
- **Walk blocking** (`src/library/walker.ts`): `walker(keys, t)` with keys `[t, x, z, yaw?]`; legs from distance
  travelled (no foot skate), turns over 0.3 s, pinned yaws while standing.
- **Story shadows** (`src/library/shadow.tsx`): a Blocky drawn flat along a light direction onto any plane (ground,
  a door). A shadow can detach, walk on its own, knock on a door. Cast it from BEHIND the walker (light along the walk)
  for a readable person silhouette; lift it 2 cm so additive light pools do not tint it brown.
- Music level: `MUSIC_DB` -20 -> -10 (at -20 a score sat 24 LU under the voice and could not be heard).
- New ambience bed `hollow` (low drone, cold wind, far creaks). `capBack` cap option. `places.tsx`: `Pool` exported,
  `NightStreet` takes per-lamp / per-porch arrays, `skip`, `road`. `mood.ts` exports `build`, `Opts`, `NIGHT_SKY`.
- Pitfalls found: lamp posts and signs in front of the lens (keep lenses 0.6 m from posts); night scenes at exposure
  0.4 read pure black on a phone (0.5+ with a stronger hemi light); a figure placed behind a window inside a solid
  house is invisible (paint a silhouette on the glass instead).

## 2.0 · plus: five upgrades, tested on the template (blocky-shorts-plus, a copy; the original skill is untouched)
- **Voice** (`template/vo/prep_voice.py`): every pause over 0.2 s cut to 0.2 s (in the quiet, 8 ms fades), the take
  normalised to −16 LUFS, the pace checked against ~260 wpm (OK 240–280, WARN 220–300, else FAIL), then every word timed
  with faster-whisper (`transcribe.py`) for `plan/plan_src.py`. Tested on three synthetic takes (203 wpm FAIL, 223 WARN,
  249 OK; 42/42 words timed) and on a real 2:26 ElevenLabs read (79 pauses cut, −8.6 s, 433/433 words timed).
- **Plan** (`plan/plan_src.py`): the old "4–7 s per shot" rule is gone: WARN outside 1.0–1.8 s, FAIL under 0.6 s;
  every shot names its PLACE; ACTIONS (sound cues) and REACTS anchored to words; writes `plan/cues.json` and
  `plan/SHOTS.md`; anchors match without punctuation.
- **Sound, all made in code** (`template/sound/`): `sfx.py` synthesises 19 SFX and 8 place beds with numpy (no samples,
  no downloads, deterministic, a variation per cue so repeats never sound looped); `mix.py` puts a whoosh on every cut and
  a sound on every action, one continuous bed per place, ducks under the voice and masters to −14 LUFS / −1 dBTP
  (two-pass loudnorm, measured again; test: −14.0 LUFS, −1.1 dBTP). A silent composition lists its actions in
  `src/sound.ts` (`tools/cues.ts` exports them; the template: 49 cues, 8/8 cuts with a whoosh).
- **Acting** (`template/src/library/acting.ts`): `alivePose` (idle layer, now shared with `alive()`), `autoBlink`
  (every 2.2–4.8 s + a blink into every reaction), `react` / `emotionAt` (face on the word, head snaps 2 frames early,
  body takes with wind-up + overshoot), `bigMove`, `hop` (crouch and squash in the upper body). Applied to the template
  kids (`blocky/motion.ts`: poseA / poseB are now the acted poses, so contacts, the scoop flight and every check follow
  them). New `tools/check_still.ts` (reads `src/actors.ts`): FAIL if anyone is completely still > 1 s, WARN under 3
  moving channels for > 2 s, blink rate. Template before → after: B's statue stretch 5.3 s → 1.2 s, B's moving channels
  3.8 → 6.7, blinks 2/2 → 5/4 per 10 s. Motion, framing and stillness checks all pass (S7b lens 54° → 55°: the acting
  widened A by 0.3 % past the 30 % rule).
- **Library:** ten new characters (`CAST`: NOVA headphones, MOSS scarf, RUBY cape, SUNNY cap, PLUM crown, TIDE goggles,
  COCO bow tie, BLOSSOM flower, FLINT hard hat, ECHO hood; one main colour + one signature item each) with the ten new
  accessories and a `none` hair style in `Blocky.tsx`; three places in `library/places.tsx` (`Park` with a swing set
  whose swings take angles, a slide, bench, lamp; `NightStreet` with houses, lit windows, porch lights, street lamps
  with light pools, a car, the moon; `Hallway` with lockers, classroom doors, flickering ceiling panels, exit sign) and
  their moods (`library/mood.ts`: park, street, hall); `Showcase` composition for stills of all of it.
- **Critics:** `references/critics.md` (Critic 1 the viewer, Critic 2 the animator who answers Critic 1 by number; note
  format; at most 3 rounds), `tools/draft.sh` (half-size, no blur, with the full soundtrack), `tools/critic_pack.py`
  (timed sheet, shot sheet, every number, the note sheet), `tools/log_lesson.py` (lessons → `pitfalls.md` after every
  Short). `pitfalls.md`: new Acting section and voice / process rows from these tests.
- **Machines without a GPU / without Remotion's Chrome download:** `BLOCKY_BROWSER=/path/to/chrome-headless-shell`
  (`remotion.config.ts`); `HF_HUB_DISABLE_XET=1` when the Whisper download hangs.

## 1.1.2 · original examples
- `references/scripts.md`: one sample hook and one sample title were too close to a title in the study; replaced
  with original ones. Nothing else changed.

## 1.1.1 · release fixes
- Python: `render.sh` and `tools/stills.sh` find a working Python 3 with numpy themselves (new `tools/pick_python.sh`:
  python3, python, `py -3`), so the Windows Store `python3` stub is skipped without setting `PYTHON`.
- Safety: the scripts call `npx --no-install` (a missing `npm ci` fails instead of fetching packages); `render.sh` and
  `stills.sh` check their arguments (version, name, frame range, tag) before using them.
- Docs: first-run downloads (Chrome Headless Shell, the Whisper model), the pip line, Remotion's own license (not MIT;
  a company license above 3 employees), `LICENSE` and `THIRD_PARTY_NOTICES.md` also inside `template/`.
- `tools/shot_sheet.py` and `tools/critic.py` say what is missing when there is no `src/plan.gen.ts`.
- Line endings: every text file uses LF.

## 1.1 · lessons and library from a voiced Short
- **Rules:** `references/pitfalls.md` round 2 (voice timing, lenses and framing, passing through, motion, look,
  process); `references/style.md` §8 the premium pass + the proven caption variant; `references/render.md` versions,
  tools, sound, Windows; `SKILL.md` workflow steps 2, 5, 7, 9, 10, 11 and the rules.
- **Library** (`template/src/library/`): characters (aliens with accessories + the pose / idle / overshoot kit), planets,
  props, sets (store, room, space), scene moods, pop-in captions.
- **Template upgrades:** `Blocky.tsx` (eye scale, catch-lights, antennae with wobble, hat, bag, apron, glasses, rocket
  backpack, belts, cuffs, held and chest props, new emotions sly / love / curious), `motion.ts` (ant, antWob),
  `captions.tsx` (y position), `render.sh` (NAME prefix, keeps the sub-frame render, refuses any existing version),
  `tools/stills.sh` (refuses a used tag), new `tools/compare.sh`, `tools/shot_sheet.py`, `tools/critic.py`,
  `vo/transcribe.py`. The 10 s example still passes its checks.

## 1.0 · the original skill
The 10 s template, its references and scripts (62 files).

## 2.2 (Seat 13)
- `tools/lens_check.ts` + `.sh`: per shot, is the lens inside a seat/wall/person, is the subject blocked, and do any
  two people overlap (body = 0.52·s half width with arms, 0.18·s deep, rotated by yaw). Bundled with esbuild, runs in 2 s.
- `examples/seat13/clear.ts`: shared obstacle model; the Auto lens `A()` in `examples/seat13/Film.tsx` picks the
  nearest clear angle (turn, raise, widen, clamp inside the set) and "wild walls" (hide extras/seats in the way).
- `Mids` composition (`examples/seat13/Mids.tsx`): one frame from the middle of every shot, ~90 s for a contact sheet.
- `tools/par_render.sh`: P parallel remotion processes over frame ranges (each its own GPU process), joined.
- Blocky kids are ~1.05 m wide with arms: interiors at ~2x real width (bus 4.4 m, benches 1.8 m for two).

## 2.3 (Tree Town)
- Storyboard first: real 3D stills of every shot (Mids, 0.25 scale, contact sheets) before any draft.
- Per-shot staging pattern for gag/rule shorts (examples/treetown/Film.tsx: stage + lens per shot, Fit or placed).
- Blocky: `acc.leaves: [colour, count]` (leaves sprouting from the head).
- examples/treetown: the town with giant family trees, pods with baby faces, photo frames on ribbons, a name-tag twig,
  dog, bird, nest, ladder, basket, watering can, hole, rain; a comedic marimba score (score_tree.py), cue list builder.
- Voice prep at --max-gap 0.3 for deadpan comedy (keeps the beat before punchlines).

## 2.5 (The Bath)
- examples/bath: a bathroom set (hollow tub, water, foam, tap stream, splash, vanity seat over the tub, towel rail,
  duck), a wet / soapy / screaming cat, a sad / soapy / wet / fluffy / sleeping dog, a daylight bedroom, `bath` and
  `bedday` moods, a 46-shot Film with lens recipes for a small room (placed wides, Fit close-ups, MCAM + lookAt for a
  character facing the back wall), look-dev and storyboard sheet tools.
- Script lesson: the user asked for a stronger draft; the approved one has a joke on almost every line, a cruel
  choice before the fall, an off-screen fall ("That's all I'll say about that."), and a hook-flipping callback ending.
- Voice: this user prefers the 1.3x bored treatment (215 wpm) to 1.45x (236 wpm); offer both. Use
  HF_HUB_DISABLE_XET=1 where the Xet CDN is blocked. Report TTS ad-libs (an extra "Ow!") and ask.
- Render: storyboard stills at --concurrency=1 (2 tore frames on CPU angle); 66 s full-size sharp final in 28 min.
- Pitfalls: anchors are case-insensitive (count the nth); Fit in small rooms; opacity needs transparent.

## 2.4 (Not Today, Mother)
- examples/cat: a blocky grey tabby (`kitty.tsx`, 10 decal faces, sit/loaf/walk/jump/swat, tail), a dog, a house
  (kitchen, fridge top, couch, table, phone) and a bedroom at night (bed, duvet, 3:00 clock); a seated and a lying adult.
- examples/cat/cat_check.ts: every-frame clash checker for people + animals + set boxes (overlap, sink/hover, paws on
  surfaces, lens inside geometry, subject facing/blocked/cut off). Run until 0 shots flagged before any render.
- examples/cat/bored_voice.sh: speed an uploaded TTS voice to ~240 wpm and make it deadpan (rubberband tempo + lower
  pitch, formants kept, EQ, compression).
- tools/render_fast.sh: full-size sharp final + mix; 48 s in 23 min on 4 CPUs (motion blur would be ~4-5 h).
- Cat-monologue format: the animal narrates, the human never speaks (the cat reports her lines); ending flips the
  hook back on the narrator ("Not today" -> "I've never respected her more").
