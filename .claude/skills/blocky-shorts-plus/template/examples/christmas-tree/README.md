# Example: "The Christmas Tree" (cat monologue, 65 s, 52 shots)

Sequel to examples/cat. The deadpan cat: Mother brings in a tree ("I call it a ladder"), the cat swats baubles, gets
jealous of the star, climbs the tree at 3 a.m., becomes the star, the tree tips over, Mother takes a picture instead of
yelling, the cat ends up on the Christmas card and on top of the tree. Ending: "Next year, the turkey."

Build it on examples/cat (kitty, dog, cast, moods, Mids, board_sheet): copy those first, then these over them
(`*.tsx` -> `src/cat/`, `plan_src.py`, `script.txt`, `voice_script.txt` -> `plan/`, `estimate_timings.py` -> `vo/`,
`render_fast.sh` -> `tools/`).

| file | what |
|---|---|
| `xmas.tsx` | the Christmas kit: `ChristmasTree` (5 square tiers turned 45° in turn, red pot; props: dressed, baubles count, star, lit, tip + lift to fall over, wobble, paw-bauble swing), `treeW()` tree-space -> world (follows the tip), `treeR()` / `surfR()` / `onSurf()` place things on the tier faces, ~50 baubles, 13 candy canes, 10 bows, gold/silver garland on every tier, 96 blinking lights, `Gifts` under the tree, `Star`, `Stool`, kitchen `Clock`, falling `Glass`, `XmasCard` (canvas: the cat in lights, the dog a blur), `Turkey`, `LightWrap` (bulbs coiled round the cat), `FloorBaubles`, camera `Flash` |
| `sets.tsx` | the cat's house plus `night` (night windows, dark ceiling, lamp off); the plant is gone (the tree stands there) |
| `Film.tsx` | 52 shots: day decorating, 3 a.m. climb, the fall, the wreck, the photo, the card, next day, the turkey. Marks MT/MF/MS/MN for Mother, CB for the cat beside the paw baubles, `faceAz()` lenses, the tree's warm point light at night |
| `plan_src.py` | 52 shots anchored to the words, 24 sound ACTIONS (creak for the tree, click for the photo, thud for the fall) |
| `estimate_timings.py` | word timings from the script before a voice exists (~290 wpm speaking + short pauses): storyboard first, swap in the real voice later |
| `render_fast.sh` | full-size sharp render in the cloud (preinstalled headless shell, swangle) + mix |

Numbers: voice 94.4 s raw -> 64.5 s at 241 wpm after prep + bored_voice 1.3x; render 65 s in 34 min on 4 CPUs; mix
-14.0 LUFS, -1.4 dBTP; critic 50/51 cuts within 1 frame (the 51st is a camera-flash false peak).
