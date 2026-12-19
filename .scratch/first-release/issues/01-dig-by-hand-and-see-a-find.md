# 01: Dig by hand and see a Find

**What to build:** The game opens on the Mining Scene with one action. Tapping Dig rolls one Find from a small table of rarity tiers; the player watches the miner Dig and the Find appear, and sees how many of each Find they hold. The odds of every tier are on screen. This is the first path through every layer: the core's interface (new game from a seed, apply a command, read state through selectors), the store that holds the running game, and a Canvas 2D Scene drawn with placeholder shapes.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] A new game opens on the Mining Scene with Dig as the only action
- [ ] Each Dig yields exactly one Find, and the held count of that Find rises by one
- [ ] The Dig and the Find are shown in the Scene without the player opening a panel
- [ ] The odds shown for each rarity tier are the odds the core uses
- [ ] The same seed and the same Digs give the same Finds (test at the core seam)
- [ ] Over a long run, the frequency of each tier matches its shown odds (test)
- [ ] The Scene and the panel change the game only by sending commands to the core
