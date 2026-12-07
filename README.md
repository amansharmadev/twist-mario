# Running From Responsibilities

An endless runner built with plain HTML and JavaScript. You play a mustachioed, Mario-style plumber fleeing a storm cloud of chores, emails and bills. How long can you avoid adulthood?

## Demo

[Click here to play](https://amansharmadev.github.io/twist-mario/)


## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Jump (press again mid-air to double jump) | `Space`, `↑` or `W` | Tap the top half of the screen |
| Duck (drops you faster in mid-air) | `↓` or `S` | Hold the bottom half of the screen |
| Pause | `P` | none |
| Start or restart | `Space` | Tap |

## Rules

- **Responsibilities** is a dark cloud that slowly creeps in from the left. If it catches you, the game is over.
- **Ground obstacles**: jump over 🧾 Taxes, 🧺 Laundry, 🍽️ Dishes, 📚 Homework, 🦷 Dentist, 🏋️ Gym and 💳 Bills.
- **Flying obstacles**: duck under 📧 Email, 📞 Mom Calling, ⏰ Alarm, 📅 Meeting and 📈 Q3 Report.
- **Getting hit** doesn't end the game, but it knocks you back toward the cloud.
- **Power-ups:**
  - ☕ **Coffee**: a caffeine sprint that pushes the cloud back
  - 🎮 **Game**: +5 procrastination points
  - 📝 **Doctor's Note**: 5 seconds of immunity to obstacles
- The **Freedom** bar shows how far ahead of your responsibilities you are.
- The game speeds up over time, and bigger obstacles start to appear.

## Scoring

**Score = days avoided + procrastination points**

- You earn **days avoided** for distance travelled.
- You earn **procrastination points** for each obstacle you dodge and for each 🎮 you collect.

Your best score is saved in the browser's `localStorage`.

## Files

```
index.html   page layout, styles and the canvas
game.js      game loop, physics, pixel-art sprites, spawning, collisions and rendering
README.md    this file
```

## Tech notes

- Everything is drawn on a single 960×420 `<canvas>`. The hero is defined as pixel-art strings in `FRAMES` and drawn by `drawSprite()`.
- The game logic runs at a fixed 60 updates per second, so speed doesn't depend on your monitor's refresh rate.
- There are no dependencies or external assets. Obstacles and power-ups are drawn with emoji.

## Customizing

Open `game.js` to change any of these:

- **Obstacles**: edit the `GROUND_OBS` and `AIR_OBS` arrays.
- **Pop-up messages**: edit `HIT_QUIPS` (shown when you're hit) and `DODGE_QUIPS` (shown when you dodge).
- **Hero colors**: edit the `PAL` palette.
- **Difficulty**: change `s.speed` and the `s.chaserX` creep rate in `update()`.

## Disclaimer

This is a fan-made hobby project. The hero is an original pixel drawing in a style inspired by Mario. Mario is a trademark of Nintendo, and this project is not affiliated with or endorsed by Nintendo.
