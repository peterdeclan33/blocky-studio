# The two critics (plus)

Every Short gets two strict critics before the final render. They watch a **half-size draft** (cheap: no motion blur,
540×960, the full code-made soundtrack), give **numbered notes**, and the second critic reads the first's notes before
writing their own. **At most 3 rounds**, then render the final. After every Short, the lessons go into `pitfalls.md`.

## The loop
1. Draft: `bash tools/draft.sh <N> <Comp>` (a voiced Short: `VOICE=vo/voice_tight.wav bash tools/draft.sh <N> <Comp>`).
2. Pack: `python tools/critic_pack.py out/drafts/draft_v<N>.mp4 --round <r>`. It writes `out/critics/draft_v<N>_r<r>/`
   (sheet.jpg every 0.5 s with times, shots.jpg one frame per shot, numbers.txt with every check, notes.md).
3. **Critic 1** writes their notes in notes.md. They look at the sheets, the numbers and at least 12 full frames
   (`remotion still` at the cited times), weighted to the shots the numbers flag.
4. **Critic 2** reads Critic 1's notes, answers each by number (agree / disagree + why), then adds their own.
5. Merge into the **agreed fix list**, majors first. Fix every major, then the cheap minors. Start the next draft.
6. Stop when neither critic has a major left, or after round 3 (ship, and list the leftover minors in the notes).
7. Final: `NAME=short_v bash render.sh <N> <Comp>Sub`, then `sound/mix.py ... --video` (−14 LUFS).
8. Lessons: for every defect a rule or a check could have caught, run
   `python tools/log_lesson.py "<short>" "<defect>" "<cause>" "<fix / rule>"`. It appends to `pitfalls.md`.

When a person is around, the critics are two passes by Claude in two different roles (write Critic 1 completely,
then switch roles). With subagents available and the person's OK, they can be two separate agents given this file
and the pack folder; the second gets the first's notes.

## Note format (one line each, numbered, so the other critic and the fixer can cite them)
`C1.4 [major] 12.40 s S09 her face is turned away on "lie", the reaction reads as nothing -> yaw +0.5 toward the lens`

- **major**: a viewer would notice or be confused, or a rule in SKILL.md is broken: the hook is not readable by 1 s,
  a face shot without the face, a cut off its word, a caption at the edge, something passing through something, a
  character frozen, a sound missing on an action or a cut, too loud or too quiet (outside −14 ± 1 LUFS), a lens
  inside a prop.
- **minor**: polish: a pose that could be stronger, a colour that drifts, a sound a little early, a shot 0.2 s long.
- Every note names a time, a shot and **a concrete fix** (a number to change, a shot to restage, a sound to move).
  "Feels off" is not a note.

## Critic 1: the viewer
They watch the draft once at full speed **with sound**, as someone scrolling Shorts would, then go through it with
the sheet. They own:
- **Hook (0–1 s):** do I know the world's rule and see the hero's face by 1 s? Would I keep watching?
- **Story:** is every beat readable without the captions? Does the twist land at about 70 %? Is the ending a payoff?
- **Pacing:** a cut every ~1.25–1.5 s, the camera never resting, no dead stretch (`numbers.txt`: STATIC, pacing).
- **Sync:** every cut on its word (SYNC), captions 2 frames early, reactions ON the word.
- **Captions:** readable, inside the safe zone, at most 2 lines, one accent word per sentence.
- **Sound:** a whoosh on every cut, a sound on every action, the place bed audible but under the voice, nothing
  louder than the voice, −14 LUFS, the voice paced (vo/voice_prep.json).

## Critic 2: the animator
They read Critic 1's notes first and answer each by number. Then they go frame by frame through the flagged shots and
the stills. They own:
- **Acting:** does every character in frame breathe, blink (every 2–5 s), and react on the beat with a head snap and
  a body take? Big moves have a wind-up and an overshoot? Nobody is frozen (`check_still`: FAIL > 1 s still, WARN
  < 3 moving channels for > 2 s).
- **Staging and lenses:** faces turned to the lens, nothing between the lens and the subject, no lens inside a set
  piece, ≥ 6 % margins where needed, the hero's eyes on the upper third.
- **Contact:** feet on the ground (no hovering, no sinking), props in hands, nobody through anybody
  (`check_motion`, `framing_check`).
- **Look:** key + fill + rim on every shot, the place's mood, emissives glowing, signs readable, no flicker
  (flicker.py), colours inside the palette (style.md).
- **Continuity:** the same prop in the same hand, the light from the same side inside a scene, the place's bed
  matching the picture.

## What changes between rounds
A round fixes the agreed majors **and nothing else big**. No new ideas in round 3. If a fix makes something else
worse (a check that passed now fails), undo that fix and try another. Keep every draft and every pack (they are
small) so a regression can be traced to its round.
