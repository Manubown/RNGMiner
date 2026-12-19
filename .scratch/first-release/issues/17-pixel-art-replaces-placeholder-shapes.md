# 17: Pixel art replaces placeholder shapes

**What to build:** All five Scenes get real art: low-resolution pixel sprites in one small fixed palette, from a free-licence pack or generated sprites. Rules do not change.

**Blocked by:** 13, 14, 15

**Status:** ready-for-agent

- [ ] One fixed palette is chosen and every sprite uses it
- [ ] Each of the five Scenes shows its activity with sprites: Digs and Finds, machines running, crews leaving and returning, exhibits, orders
- [ ] The reveal moment for a rare Find has its own art
- [ ] Sprites are drawn at whole-number scales with no smoothing, and stay readable on a small phone held upright
- [ ] The source and licence of every asset is recorded in the repo, and every licence allows use in a free public game
- [ ] No rule changes and no test changes: `npm run check` passes untouched
- [ ] The game stays smooth on a mid-range phone with every Scene's activity running
