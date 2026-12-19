# Game rules live in a framework-free, deterministic core

All game rules sit in a core that knows nothing about React, the DOM, the clock or `Math.random`: it is given a seed, elapsed time and player commands, and the same inputs always produce the same state. We chose this over putting rules in UI state because the first release is single-player with a local save, and we want to keep the option of running the same rules on a server later without rewriting them. It also gives the whole game one test seam.

## Consequences

- Randomness comes from a seeded generator whose state is part of the game state, so a save resumes the same sequence of rolls.
- Offline progress is the same call as online progress, with the elapsed time since the last save.
- The UI may only change the game by sending commands to the core.
