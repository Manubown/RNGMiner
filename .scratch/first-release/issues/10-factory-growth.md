# 10: Factory growth

**What to build:** The Factory becomes a Track in its own right: more machine slots, recipes that build on each other, machine tiers that make matching tiers of Parts, a Factory level, and the Factory's own Automation so it runs in the background.

**Blocked by:** 08

**Status:** ready-for-agent

- [x] Making Parts adds Factory experience, and the Factory level is shown
- [x] More machine slots can be unlocked, each running its own recipe
- [x] Some recipes take Parts as input, so recipes form chains (test: a two-step chain produces its final Part)
- [x] A machine of tier k makes Tier k Parts; raising a machine's tier is a player action with a stated cost
- [x] The Factory's Automation is unlocked by a milestone and built from Parts; once built, the Factory advances whichever Scene is in view and while the game is closed (test)
- [x] Parts have storage caps, and an upgrade raises a cap (test)
- [x] The Scene shows every machine and its state: running, idle, starved or full
- [x] Recipes, tiers and slots are content data
