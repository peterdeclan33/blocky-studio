# blocky-studio
Blocky 3D vertical YouTube Shorts, made in code (Remotion + three.js). Start every video from the newest work:
the `blocky-shorts-plus` skill for the method, and `projects/stairwell` for the newest code (copy its `tools/` and
`src/stairs/{Film,live,staging,icons}.tsx` patterns). Read `.claude/skills/blocky-shorts-plus/references/pitfalls.md`
(lessons log at the end) before staging anything.

## How the owner works
- Order: story idea -> script -> storyboard of real 3D stills -> they record the voice -> half-size draft -> full size.
  Wait for a yes at each step. Their messages are short: a "yes" or a letter is an answer to the last question.
- Stories asked for: about 2 minutes, one simple rule or trap, told by a kid in the first person.
- The voice is theirs (an uploaded recording). Offer two speeds as short samples; for the stairwell video they picked
  the faster one (1.2x, about 237 words a minute).
- **No overlap.** Nothing may cut into anything else, and on-screen words may not cover faces, posters or each other.
  Run a strict check like `projects/stairwell/tools/overlap.sh` and reach 0 BEFORE the first draft, not after it.
- Explain in plain words, briefly. Say what was not checked: the sound cannot be heard here, so ask them to listen.

## Files
- Finished videos and wav files are git-ignored. Send them in chat, and say they must be downloaded.
- Each project's README says how to rebuild it.

| project | video | state |
|---|---|---|
| `projects/stairwell` | Don't Take The Back Stairs (2:18) | final delivered 2026-12-23 |
