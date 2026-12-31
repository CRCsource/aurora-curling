# aurora-curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/CRCsource/aurora-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/CRCsource/aurora-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Aurora Curling — Aurora Cup** is a complete top-down curling game in a floodlit arena under the northern lights: a bouncing crowd in the stands, aurora curtains over the boards, and a broadcast scoreboard that never lets go of the end, the hammer or the score. Four ends, six stones per team per end, real curl that breaks late as the stone dies, sweeping that visibly bends the line and leaves a glowing brush trail on the pebbled ice, and an AI skip that reads the house and simulates the same physics you throw on before calling its shot.

## Screenshots

![Championship semi-final live over the sheet — arena, crowd, house, both teams, brush trail](screenshots/1-cover.jpg)
![The final: calling a draw with predicted line, power and curl meters](screenshots/2-aim.jpg)
![Follow-cam zoom sweeping a stone into a crowded house, slow-mo impact](screenshots/3-house.jpg)
![Skill Challenge settled — three stars, measurement arcs, confetti](screenshots/4-score.jpg)

## Game modes

- **🏆 Championship** — a three-round Aurora Cup ladder: Frost Club (quarter-final), Ember Pros (semi-final), Aurora Masters (the final). Win to advance; progress, trophies and challenge stars persist in `localStorage`.
- **🎯 Skill Challenges** — four one-stone tests with preset houses and ★★★ ratings: Draw to the Button, Takeout Artist, Guard the House, Freeze Frame.
- **📅 Daily Challenge** — a date-seeded preset house (same sheet for everyone that day): three stones and the hammer to outscore Ember.
- **▶ Play vs Ember AI** at CLUB / PRO / MASTER difficulty, **2 Players** hotseat on one keyboard, and a five-step **🎓 Tutorial** overlay you can skip at any point.

## Highlights

- **Real curling rules**: hog-line removal, back-line and side-line outs, closest-stone scoring, blank ends, hammer to the team that did not score, extra end on a tie — plus the **4-stone free guard zone**: remove a protected guard early and the sheet is restored, shooter off.
- **Called shots**: press `1`–`4` to call draw / guard / takeout / freeze. A target ring marks the call, the aim is preset from a physics search, and making the call earns a medal.
- **Honest physics**: ice friction, spin curl that grows as the stone slows, elastic granite collisions — the dotted aim preview simulates exactly that physics, and a dashed line shows where hard sweeping would carry the same stone.
- **Sweeping that matters**: scrub the mouse or finger in front of the stone (or hold `S` / the SWEEP button) to cut friction and straighten the curl; the broom leaves a glowing brush trail and ice spray.
- **Broadcast presentation**: follow-cam that zooms into the house as the stone arrives, a live house-cam loupe, slow-motion impact rings on hard collisions, crowd surges and confetti on big ends, end-of-end measurement arcs in metres, and a compact title screen that never covers the sheet.
- **An AI skip with a plan**: opponents evaluate draws, guards, freezes and takeouts by simulating deliveries on the real ice, respect the free guard zone, and sweep their own stones.
- **Medals, stars, replay**: six medals (pin drop, clean hit, called it, big end, night steal, aurora crown), 1–3 star ratings, and `P` for an instant replay of the last delivery.
- **Touch and mouse**: drag to aim and set power, tap DELIVER, scrub to sweep — plus synthesised WebAudio (stone rumble, granite clacks, broom swishes, crowd cheers, score chimes). Zero audio files, zero network requests.

## Run it

Double-click `game/index.html` in any desktop browser (`file://` works directly), or run `node serve.ts` and open `http://localhost:8080`.

**Controls**: Mouse / touch-drag aim · wheel / `↑` `↓` / drag distance power · `A`/`D` curl · `1`–`4` call a shot · click / `Space` / DELIVER button to deliver · scrub or hold `S` to sweep · `P` replay · `C` follow-cam · `Z` house cam · `T` tutorial · `H` help · `M` mute · `R` restart · `Esc` title.

## Layout

- `game/` — offline static game (`index.html`, `style.css`, classic scripts in `src/`: config, physics, ai, render, input, audio, shots, main)
- `screenshots/` — four 1280×800 JPEG captures
- `main.ts` — competition packager (`vendor/makefun-game.ts`)
- `LICENSE` — MIT

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
