# Scenes are drawn on plain Canvas 2D, without a game engine

Each Scene is low-resolution pixel art with a few dozen sprites, drawn with the browser's Canvas 2D API; panels are React with zustand. We considered Phaser (used in the sibling project IdleFarm) and PixiJS, and rejected both: an engine brings its own loop, scene graph and asset pipeline, which would compete with the deterministic core for ownership of time and state, and the Scenes are too small to need it.

## Consequences

- Scenes only read core state and draw it; they hold no game state of their own.
- If a Scene ever needs thousands of animated sprites, this decision should be reopened for that Scene alone.
