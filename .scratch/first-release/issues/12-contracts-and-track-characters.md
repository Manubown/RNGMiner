# 12: Contracts and Track characters

**What to build:** Each unlocked Track offers Contracts: repeatable Missions drawn from that Track's pool, with goals that scale to the player's progress. Some ask for things from another Track, which gives a reason to switch. One named character per Track hands out that Track's Missions, Story Missions and Contracts alike, in one or two lines.

**Blocked by:** 06, 07

**Status:** ready-for-agent

- [ ] Each unlocked Track offers Contracts from its own pool, and a completed Contract is replaced by a new one
- [ ] A Contract's goal scales with the player's progress in that Track (test: the same Contract asks for more at a higher level, within stated bounds)
- [ ] Completing a Contract pays its reward (test)
- [ ] At least some Contracts in each pool ask for something another Track supplies
- [ ] A Contract only asks for a rare Find that bad-luck protection can guarantee (test over the content data)
- [ ] Contracts have no timer, no daily limit and no expiry
- [ ] Each Track has one named character, shown with that Track's Missions; each line of theirs is at most two lines of text
- [ ] A Track's active Contracts and their progress are visible in its Scene
