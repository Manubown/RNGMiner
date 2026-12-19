# 06: Story Missions and hidden systems

**What to build:** A chain of Story Missions leads the player. One is active at a time; its goal and progress are always in view; completing it pays a reward and starts the next. Anything a Story Mission has not yet unlocked does not exist as far as the player can tell. The first Missions use only Digging.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Exactly one Story Mission is active, and they come in a fixed order
- [ ] The active Mission's goal and progress are visible without opening a panel
- [ ] Completing a Mission pays its reward and makes the next one active (test)
- [ ] A Mission's goal is evaluated by the core from game state (test)
- [ ] A system that a Mission unlocks is absent from the core's selectors until that Mission is complete (test)
- [ ] Mission text is at most two lines
- [ ] The chain is content data: adding a Mission needs no change to rules
