# 04: Depth layers and Mining level

**What to build:** Mining gets its own line of growth. Digging raises the Mining level. The player can go deeper into new layers, each with its own table of Finds and its own look in the Scene, and can return to any layer they have reached.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] Each Dig adds Mining experience, and the Mining level and progress to the next level are shown
- [x] Going deeper is a player action with a stated requirement, shown before it is met
- [x] A deeper layer has a different table of Finds, and the shown odds change with the layer
- [x] The player can Dig in any layer they have reached
- [x] The Scene shows which layer the miner is in
- [x] A layer that is not yet reached reveals that it exists but not its Finds
- [x] Layers and their tables are content data: adding a layer needs no change to rules (test with a layer added in the test)

Until ticket 11, a layer's requirement may come from Mining alone.
