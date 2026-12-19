# 03: Rarity tiers, reveal and bad-luck protection

**What to build:** Luck becomes the centrepiece. Common tiers yield Ore that stacks; rare tiers yield distinct, named Relics. A rare Find gets a reveal moment in the Scene. Every tier shows a ceiling: after that many Digs without a Find of that tier or better, the next Dig yields it, and the player can see how close they are.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Finds from the common tiers are Ore and stack; Finds from the rare tiers are named Relics
- [ ] A rare Find plays a reveal moment in the Scene that a common Find does not
- [ ] Each tier shows its odds, its ceiling, and the Digs since the last Find of that tier or better
- [ ] At a tier's ceiling the next Dig yields that tier, and never later (test)
- [ ] A Find of a tier resets the counter of that tier and of every more common tier (test)
- [ ] Shown odds still match the frequency of Finds over a long run with protection active (test)
- [ ] Nothing except a Dig consumes randomness (test: other commands leave the next Find unchanged)
