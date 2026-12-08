# Zombie Game — Survival Arena

A browser-based arcade survival game built with HTML, CSS and vanilla JavaScript. Eliminate moving zombies before they escape, protect your remaining lives and compete against your personal high scores.

## Live Demo

[Play Zombie Game](https://saloni-1919.github.io/Zombie-Game/)

## Features

- Timed survival and endless survival modes.
- Three difficulty levels with configurable lives, enemy speed and spawn intervals.
- Progressive difficulty and multiple simultaneous enemies.
- Score tracking, combo multipliers and shooting accuracy.
- Dynamic health bar and remaining-life counter.
- Pause, resume and restart controls.
- Independent background music and sound effect toggles.
- Local high scores filtered by game mode and difficulty.
- Victory and game-over screens with performance summaries.
- Responsive mouse and touch gameplay.
- Local artwork and audio, with no external runtime dependencies.

## Game Modes

| Mode             | Objective                                            |
| ---------------- | ---------------------------------------------------- |
| Timed Survival   | Survive 60 seconds without losing all lives.         |
| Endless Survival | Survive as long as possible and maximize your score. |

## Difficulty Levels

| Difficulty | Starting Lives | Initial Spawn Interval | Base Travel Time* |
| ---------- | -------------: | ---------------------: | ----------------: |
| Easy       |              5 |            1.8 seconds |       5.3 seconds |
| Medium     |              3 |            1.4 seconds |       4.0 seconds |
| Hard       |              2 |            1.0 seconds |       3.0 seconds |

*Approximate travel times before randomized speed variation and progressive difficulty are applied.*

## Gameplay

1. Select a game mode and difficulty from the main menu.
2. Click **Start Game**, then **Start Survival** in the arena.
3. Click or tap moving zombies to eliminate them.
4. Prevent zombies from escaping through the top of the arena; each escaped zombie costs one life.
5. Use the pause button or Escape to pause gameplay.
6. Review your performance after the session and play again to improve your score.

### Scoring System

| Consecutive Hits | Multiplier | Points per Elimination |
| ---------------- | ---------: | ---------------------: |
| 1–5             |        1× |                    100 |
| 6–10            |        2× |                    200 |
| 11–15           |        3× |                    300 |
| 16–20           |        4× |                    400 |
| 21+              |        5× |                    500 |

A missed shot or escaped zombie resets the current combo. Shooting accuracy is calculated as successful hits divided by total shots, multiplied by 100.

## Project Structure

```text
Zombie-Game/
├── assets/          # Game artwork, backgrounds and audio
├── index.html       # Main menu and game configuration
├── game.html        # Gameplay arena and controls
├── game.js          # Game engine and state management
├── app.js           # Configuration, leaderboard and results
├── style.css        # Responsive interface and styling
├── win.html         # Victory screen
├── game-over.html   # Defeat screen
└── README.md
```

## Technology Stack

HTML5 · CSS3 · JavaScript (ES6+) · Web Audio Playback · Local Storage · DOM APIs

## Acknowledgments

Developed as an educational browser game project and subsequently enhanced with additional gameplay features. Original reference materials and assets remain the property of their respective owners.

## Author

**Saloni Nathani**

[GitHub](https://github.com/saloni-1919) · [LinkedIn](https://www.linkedin.com/in/saloninathani) · [Portfolio](https://saloni-1919.github.io/saloni-portfolio/)
