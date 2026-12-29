# aurora-curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/CRCsource/aurora-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/CRCsource/aurora-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Aurora Curling — Night Sheet** is a complete top-down curling game under the northern lights. Four ends, six stones per team per end, real curl that breaks late as the stone dies, sweeping that visibly bends the line and leaves a polished brush trail on the pebbled ice, hammer passing to the team that did not score, and an Ember AI skip that reads the house and simulates the same physics you throw on before calling its shot.

## Screenshots

![Title over a live sheet — house, both teams, brush trail, scoreboard](screenshots/1-cover.jpg)
![Aiming a draw with predicted line, power and curl meters](screenshots/2-aim.jpg)
![Sweeping a stone into a crowded house](screenshots/3-house.jpg)
![End scoring — counting stones ringed, hammer announced](screenshots/4-score.jpg)

## Highlights

- **Real curling rules**: hog-line removal, back-line and side-line outs, closest-stone scoring, blank ends, hammer to the team that did not score, extra end on a tie.
- **Honest physics**: ice friction, spin curl that grows as the stone slows, elastic granite collisions — and the dotted aim preview simulates exactly that physics, collisions included.
- **Sweeping that matters**: scrub the mouse in front of the stone (or hold `S`) to cut friction and straighten the curl; the broom leaves a fading brush trail and ice spray.
- **An AI skip with a plan**: Ember evaluates draws, guards, freezes and takeouts by simulating hundreds of deliveries, sweeps its own stones, and tightens up with the last stone.
- **2-player hotseat** on the same keyboard, plus synthesised WebAudio — stone rumble, granite clacks, broom swishes, score chimes. Zero audio files, zero network requests.

## Run it

Double-click `game/index.html` in any desktop browser (`file://` works directly), or run `node serve.ts` and open `http://localhost:8080`.

**Controls**: Mouse aim · wheel / `↑` `↓` power · `A`/`D` curl · click / `Space` deliver · scrub mouse or hold `S` to sweep · `H` help · `M` mute · `R` restart · `Esc` title.

## Layout

- `game/` — offline static game (`index.html`, `style.css`, classic scripts in `src/`: config, physics, ai, render, input, audio, shots, main)
- `screenshots/` — four 1280×800 JPEG captures
- `main.ts` — competition packager (`vendor/makefun-game.ts`)
- `LICENSE` — MIT

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
