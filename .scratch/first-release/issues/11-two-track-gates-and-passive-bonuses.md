# 11: Two-Track Gates and passive bonuses

**What to build:** The rule that keeps the game from being narrow. Each Track has its own kind of Gate: depth for Mining, machine tier for the Factory. Every unlock needs something from at least two Tracks, so going deeper needs Parts and a higher machine tier needs Ore from a deeper layer. When an unlock is blocked, the game says what is missing and which Track supplies it. Each Track also gives a passive bonus to the others: Mining raises storage caps, the Factory speeds up timed work.

**Blocked by:** 04, 10

**Status:** ready-for-agent

- [ ] Every unlock in the content data lists requirements from at least two Tracks (test over the content data; the unlock of the Factory itself is the one exception)
- [ ] Going to a deeper layer needs Parts; raising a machine tier needs Ore from a deeper layer
- [ ] A blocked unlock shows each missing requirement and the Track that supplies it, with one tap to that Track's Scene
- [ ] Mining's passive bonus raises storage caps in the other Tracks as Mining advances (test)
- [ ] The Factory's passive bonus speeds up timed work in the other Tracks as the Factory advances (test)
- [ ] Each Track shows the bonus it gives and the bonuses it receives
- [ ] Every number shown to the player includes the bonuses that apply to it
- [ ] The framework accepts a new Track with its own Gate kind and bonus through content data alone
