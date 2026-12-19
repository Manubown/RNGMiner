# 07: Factory: first machine, first Part

**What to build:** A Story Mission unlocks the Factory and has the player make one Part. The Factory Scene shows a machine; the player gives its slot a recipe with one tap, and the machine turns Ore into Tier 1 Parts over time. This is the first thing in the game that moves with time, so it brings in advancing the game by elapsed time. The player can move between the Mining and Factory Scenes.

**Blocked by:** 06

**Status:** ready-for-agent

- [x] The Factory does not exist for the player until its Story Mission unlocks it, and that Mission is completed by making one Part
- [x] The player assigns a recipe to the machine slot in one tap
- [x] As time advances, the machine uses up Ore and makes Parts at the recipe's rate (test)
- [x] The machine stops when Ore runs out and resumes when there is Ore again (test)
- [x] Advancing by one span gives the same state as advancing by that span in pieces (test)
- [x] The Factory advances only while its Scene is the one in view (test)
- [x] The Factory Scene shows the machine running, idle or starved without opening a panel
- [x] The player can switch between the Mining and Factory Scenes in one tap
- [x] No grid, placement or routing: a machine is a slot with a recipe
