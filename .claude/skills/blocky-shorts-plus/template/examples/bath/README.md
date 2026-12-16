# Example: "The Bath" (cat monologue, 66 s, 46 shots)

The grey tabby from "Not Today, Mother" watches the dog's bath from the sink, gloats, leans in, falls in, and ends up
a wet rat on the bed next to a fluffy, winning dog. Same format: the cat narrates deadpan, Mother never speaks.
Built on examples/cat: copy these over the cat files in `src/cat/` (they are supersets: the cat and dog gained looks,
`sets.tsx` gained the bathroom), `plan_src.py` + `script.txt` -> `plan/`, the tools -> `tools/`. Register `Bath`,
`BathSub`, `BathMids`, `BathLook` in `src/Root.tsx` (Film, Mids, BathLook).

| file | what |
|---|---|
| `sets.tsx` | + `Bathroom` at x = 40 (hollow tub with water surface, foam, running tap, splash drops; teal vanity whose counter corner hangs over the tub = the cat's seat; mirror; DOG towel on a rail; bath mat; duck; frosted window), `Towel`, `Duck`, `bathBoxes()`; `Bedroom day` (daylight window + lit ceiling); `Bx op` is now really transparent |
| `kitty.tsx` | + face `scream`; `wet` (slimmer, glossy dark fur, spiky clumps, flat ears, thin tail, drips, chin drip); `soap` 0..1 (foam hat, back, chest, tail tip, nose) |
| `dog.tsx` | `DogLook`: `sad` (brows, ears down, tail still), `soap`, `wet`, `fluffy` (puffed + tufts), `lie`, `sleep`, `wag`, `shake` |
| `moods.ts` | + `bath` (bright cool white) and `bedday` |
| `Film.tsx` | 46 per-shot stages; marks `onSink`, `dogTub`, `CAT_TUB`, `leaning` Mother; `MCAM` (lens over the tub's back corner + lookAt head turn for Mother's close-ups); `Spray` and `Sparkle` effects; the cat defaults to wet + soapy from the fall shot on |
| `BathLook.tsx` | 12 look-dev stills (set, cast, wet/bubbly cat) with a `faceCam` helper |
| `plan_src.py`, `script.txt` | the shot list anchored to words, sound ACTIONS (tap, licks, shake, slip, splash hit, bloop, boing, towel, sparkle, ding) |
| `bath_board.py` | labelled storyboard sheet from the Mids frames (8 per row, shot id + start + note) |
| `bathlook.sh` | render look-dev frames at 0.4 and tile them |
| `render_fast.sh` | full-size sharp render + mix (66 s took 28 min on 4 CPUs) |

Voice: an ElevenLabs Jerry B. take (157 wpm) through `bored_voice.sh` at tempo 1.3 (the user's pick over 1.45), then
`prep_voice.py --wpm 240` with `HF_HUB_DISABLE_XET=1`: 65.5 s, 215 wpm.
Known weak spots: the carried dog (S07-S08) dangles in front of Mother instead of under her arm; the flat dog on the
rug (S04) reads as a log from above; S07 opens on an empty wall for a few frames.
