# Don't Take The Back Stairs 🚪

About 2 minutes: ~546 words at ~260 words per minute.

**World rule:** the back stairwell keeps one person. It only lets you go when somebody else walks in.
**Twist 1:** nobody comes because Theo, the hall monitor, taught the whole school never to open that door.
**Twist 2:** one person does come, his best friend, and Theo stops him.
**Loop:** "And I tell them the only thing I know." / "In this school, you never take the back stairs."

| part | what we see |
|---|---|
| Hook | looking down an endless square stairwell, a green door on every landing, Theo tiny in the middle |
| The rule | crowded front stairs, the empty back door covered in posters |
| Captain Hallway | sash, whistle, posters, the song; Benji clapping alone |
| The knock | poster 201; one step in; a girl on roller skates shoots past him; click |
| The loop | green door, stairwell, green door, stairwell: same camera angle, cut faster each time |
| The whistle | it falls past him, falls past him again, he catches it |
| The marks | walls covered in tally marks; "Somebody will come." |
| Nobody comes | outside, kids run from the knock and sing his song; inside, he slides down the door |
| The handle | a crack of warm light; Benji's eye and a sandwich; his foot lifts |
| The choice | Theo blows the whistle; the foot goes back; click |
| Now | half a sandwich slides under the door, Benji's back against the other side |
| Loop | sneakers outside; Theo's mouth at the crack; pull up to the hook's endless view |

**Plants and pay-offs:** the song -> it keeps him trapped · Benji never listens -> he comes, then listens once ·
whistle -> saves Benji · tuna -> the smell of outside · only one step lets you out -> Benji's lifted foot.

**To build:** the stairwell (one landing, repeated up and down), green door, posters, tally wall, roller skates, looks for Theo, Benji and the girl.
**Can reuse:** the school hallway with lockers (`Hallway` in src/library/places.tsx).

## Storyboard (v1)
66 shots, about 2:07 at the estimated voice speed. `storyboard_v1.jpg` is the sheet, `board/` the viewer page, `src/stairs/shots.tsx` the shot list (words, picture, camera).
Rebuild: `npm ci`, `bash tools/board.sh b1 0-65`, `python3 tools/make_board.py out/b1` (it stops if the shots and `script.txt` differ).
Sets, cast and props are built in `src/stairs/`. The engine is copied from projects/reflection (branch claude/nifty-newton-oubeea).
