# 15: Trade Track

**What to build:** The fifth Track. A Story Mission unlocks Trade and has the player fill one order. Orders ask for surplus Ore, Parts and Salvage and pay Coins, the game's only money. Coins have a use in every Track. Trade has its own level, its own Gate (standing with buyers), its own Automation (auto-sell), its own Contracts and character, and a passive bonus that raises Contract rewards everywhere.

**Blocked by:** 11, 12

**Status:** ready-for-agent

- [ ] Trade does not exist for the player until its Story Mission unlocks it, and that Mission is completed by filling one order
- [ ] No Coins exist and nothing costs Coins before Trade is unlocked (test)
- [ ] Orders ask only for things from Tracks the player has unlocked (test)
- [ ] Filling an order removes the goods and pays the stated Coins (test); orders are not rolled
- [ ] Every unlocked Track has at least one thing to spend Coins on (test over the content data)
- [ ] Filling orders adds Trade experience, and the Trade level is shown
- [ ] Better buyers are behind Trade's Gate, and each needs something from at least two Tracks
- [ ] Auto-sell fills the kinds of order the player has marked; it is unlocked by a milestone and built from Parts
- [ ] Until auto-sell is built, orders advance only while the Trade Scene is in view; after it, always and while the game is closed (test)
- [ ] Auto-sell never sells below a reserve the player sets for each resource (test)
- [ ] Trade's passive bonus raises Contract rewards in the other Tracks (test)
- [ ] The Scene shows orders arriving and leaving; Trade has Contracts and a named character
