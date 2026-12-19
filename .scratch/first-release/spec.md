# Spec: RNGMiner first release

**Status:** ready-for-agent

Vocabulary follows `GLOSSARY.md`. Decisions recorded as ADRs are in `docs/adr/`. The research behind the design is in `docs/research/`.

## Problem Statement

I like two games and neither is the game I want.

Idle Obelisk Miner is a good idle mining game, but it is too narrow. Every unlock waits on one gate, the Obelisk boss level, and only one stat can move that gate. Its many side systems all end up as multipliers on that stat, and they unlock in a fixed order. When the main line stalls, there is nothing else worth doing except wait.

Farm RPG has the breadth I want: several disciplines to advance, and long chains of requests that send me from one to another. But it is text, not pictures. It is lists and menus with one page per action, and a new player is shown everything at once and has to read a wiki to understand it. It also leans on daily clicks, and its late game narrows to one loop.

I want a game in between: an incremental game with missions, automation and a factory, where I have several separate things to advance in, where I can see what is happening, and where a stranger can start playing without reading anything.

## Solution

RNGMiner is a free, single-player browser game, idle-first, laid out for a phone first.

The player Digs. Each Dig rolls a Find from rarity tiers whose odds are always shown. Common Finds are Ore; rare Finds are Relics that fill a Collection Log. A rare Find gets a reveal moment, and bad-luck protection puts a ceiling on how long a dry streak can last.

Around Mining sit four more Tracks, unlocked in this order: Factory, Expedition, Museum, Trade. Each Track has its own level, its own Gate, its own Missions and its own Scene, a picture where the player watches that Track work. Panels around the Scene are only for decisions. A Hub shows everything that is ready, running or blocked across all Tracks.

No unlock rests on one Track alone: each needs something from at least two. Each Track also gives a passive bonus to all the others. So a stall in one Track sends the player to another.

The game starts as one Scene with one button. Story Missions unlock every other system, one at a time, and each makes the player use the new system once. Contracts are repeatable Missions that give a reason to switch Tracks.

Play begins active and becomes idle. Each Automation removes one named chore; a milestone unlocks it and the player builds it from Factory Parts. An automated Track runs in the background and while the game is closed. There are no resets, no daily chores, no login streaks and nothing to buy.

## User Stories

### Starting out

1. As a new player, I want the game to open on one Scene with one action, so that I know what to do without reading anything.
2. As a new player, I want every other system hidden until I unlock it, so that I am not shown a menu of things I do not understand.
3. As a new player, I want each new system to arrive through a Story Mission that has me use it once, so that I learn it by doing it.
4. As a new player, I want any instruction to be one or two lines, so that I am never facing a wall of text.
5. As a new player, I want my first Automation within the first ten minutes, so that I see early what the game is about.
6. As a new player, I want to play without creating an account, so that I can start immediately.

### Digging and luck

7. As a player, I want to Dig with one tap, so that the core action is effortless.
8. As a player, I want to see the miner Dig and the Find appear in the Scene, so that I can watch what is happening.
9. As a player, I want every Dig to roll a Find from rarity tiers, so that each Dig might be the lucky one.
10. As a player, I want the odds of every rarity tier shown at all times, so that I know what I am rolling for.
11. As a player, I want a rare Find to get a reveal moment, so that luck feels like an event.
12. As a player, I want bad-luck protection that guarantees a tier after a stated number of Digs without it, so that a dry streak has a ceiling.
13. As a player, I want to see how close I am to that guarantee, so that I can tell the protection is real.
14. As a player, I want to grow my odds through play, so that luck is something I build.
15. As a player, I want only Finds to be rolled, so that machines, Missions and upgrades never fail by chance.
16. As a player, I want common Finds to be Ore that stacks, so that I have a bulk material to spend.
17. As a player, I want rare Finds to be distinct, named Relics, so that each one is worth finding.
18. As a player, I want to Dig deeper into new layers with different Finds, so that Mining keeps changing.
19. As a player, I want Mining to have its own level that rises as I Dig, so that I can see myself advancing in it.

### Collection Log and Museum

20. As a player, I want a Collection Log of every distinct Find I have discovered, so that I have something to complete.
21. As a player, I want the Collection Log to show what is still undiscovered and how rare it is, so that I know what to hunt.
22. As a player, I want to exhibit Relics in the Museum, so that rare Finds have a use beyond being owned.
23. As a player, I want the Museum to grow my odds, so that studying Finds helps me find more.
24. As a player, I want the Museum to have its own level, Gate, Scene and Missions, so that it is a discipline in its own right.

### Factory

25. As a player, I want machines that turn Ore into Parts by recipe, so that what I Dig becomes something more useful.
26. As a player, I want to assign a recipe to a machine slot, so that I decide what gets made.
27. As a player, I want to see the machines running in the Factory Scene, so that production is visible.
28. As a player, I want higher machine tiers that make better Parts, so that the Factory has its own line of growth.
29. As a player, I want later recipes to need materials from other Tracks, so that the Factory connects the game together.
30. As a player, I want Parts to be needed by upgrades in every Track, so that the Factory always matters.
31. As a player, I want the Factory to work without placing machines on a grid or routing items, so that it stays simple on a phone.

### Automation

32. As a player, I want each Automation to take over one named chore, so that I know exactly what I gain.
33. As a player, I want a milestone to unlock an Automation and then to build it from Parts, so that automation is earned through play.
34. As a player, I want an automated Track to keep running while I am in another Scene, so that my Tracks advance together.
35. As a player, I want a Track that is not yet automated to move only while I am in its Scene, so that automating it is a real step forward.
36. As a player, I want automation never to be for sale, so that nobody pays to skip the game.

### Expedition

37. As a player, I want to send crews on timed trips, so that something advances on its own schedule.
38. As a player, I want crews to return with Salvage the mine does not hold, so that Expedition gives me something nothing else does.
39. As a player, I want to see crews leave and return in the Expedition Scene, so that I can watch trips happen.
40. As a player, I want Expedition to have its own level, Gate and Missions, so that it is a discipline in its own right.

### Trade

41. As a player, I want to fill orders with my surplus, so that excess materials turn into money.
42. As a player, I want Coins to be useful in every Track, so that Trade matters everywhere.
43. As a player, I want to see orders arrive and leave in the Trade Scene, so that trading is visible.
44. As a player, I want Trade to have its own level, Gate and Missions, so that it is a discipline in its own right.

### Breadth

45. As a player, I want several Tracks that each advance independently, so that I always have more than one thing to work on.
46. As a player, I want every unlock to need something from at least two Tracks, so that no single Track decides my progress.
47. As a player, I want each Track to have its own kind of Gate, so that getting past them takes different kinds of play.
48. As a player, I want each Track to give a passive bonus to all the others, so that advancing any Track helps everywhere.
49. As a player, I want to be told what is blocking an unlock and which Tracks can supply it, so that a stall points me somewhere.
50. As a player, I want breadth to continue into the late game, so that it does not narrow to one loop.

### Missions

51. As a player, I want a chain of Story Missions that unlocks every Track and system in order, so that I always know the next step.
52. As a player, I want Contracts I can repeat in each Track, so that I have a reason to switch Tracks.
53. As a player, I want Missions that ask for things from more than one Track, so that Missions pull me across the game.
54. As a player, I want one named character per Track to hand out its Missions, so that each Track has a face.
55. As a player, I want Mission goals to scale to my progress, so that I am never asked for an absurd amount.
56. As a player, I want a Mission that asks for a rare Find to be covered by bad-luck protection, so that a Mission cannot stall on luck forever.
57. As a player, I want to see my active Missions and their progress at a glance, so that I do not have to go looking for them.

### Seeing the game

58. As a player, I want every Track to have a Scene, so that the game is pictures, not lists.
59. As a player, I want panels to appear only when I have a decision to make, so that the Scene stays in view.
60. As a player, I want a Hub showing everything ready, running or blocked across all Tracks, so that I can see where I am needed.
61. As a player, I want to reach any Track from the Hub in one tap, so that switching is cheap.
62. As a player, I want to repeat any core action in one tap, so that I am not clicking through pages.
63. As a player, I want to see every Track's level at a glance, so that I can see my progress in each.
64. As a player, I want to see where an item comes from and what it is used for inside the game, so that I never need a wiki.
65. As a phone player, I want the layout to fit a small upright screen, so that I can play one-handed.
66. As a desktop player, I want the same game to use a wide screen well, so that I am not looking at a stretched phone layout.

### Time and saving

67. As a player, I want progress while the game is closed to equal progress while it is open, so that I am not punished for leaving.
68. As a returning player, I want to be shown what happened while I was away, so that I know what I gained.
69. As a player, I want storage caps to limit how much automated output piles up, so that coming back regularly has a point.
70. As a player, I want to raise storage caps through play, so that I can stay away longer as I advance.
71. As a player, I want no daily chores, login streaks or real-time waits, so that I play when I want to.
72. As a player, I want no stamina or energy limit, so that I can play as long as I like.
73. As a player, I want the game to save by itself, so that I never lose progress.
74. As a player, I want to export my save and import it elsewhere, so that I can move between devices.
75. As a player, I want an old save to keep working after an update, so that updates never cost me progress.
76. As a player, I want never to be reset, so that what I build stays built.
77. As a player, I want the game to be free with nothing to buy and no ads, so that it is the same game for everyone.

## Implementation Decisions

### Shape

- The game has three layers. The **core** holds every rule. The **Scenes** draw core state on a canvas. The **panels** are the React interface for decisions, including the Hub.
- The core is framework-free and deterministic (ADR 0001). It does not import React, zustand or the DOM, does not read the clock, and does not call the platform's random function.
- Scenes are drawn with plain Canvas 2D, with no game engine (ADR 0002). Scenes and panels hold no game state of their own.
- Panels are React with zustand. One store owns the running game and the loop that advances it.
- Stack: TypeScript, Vite, vitest, npm. `break_infinity.js` for big numbers and `lz-string` for saves, each added when first needed.

### The core's interface

- The core offers five things: create a new game from a seed; advance a game by elapsed milliseconds; apply a player command; read state through selectors; serialise and deserialise a save.
- The interface changes the game only through advance and apply. Every player action is a command.
- The same seed and the same sequence of advance and apply calls always give the same state.
- Randomness comes from a seeded generator whose state is part of the game state, so a save resumes the same sequence of rolls.
- Advance works in fixed internal steps and carries the remainder in the game state. Advancing by one long span gives the same state as advancing by the same span split into pieces.
- Offline progress is one advance call with the time since the last save. There is no separate offline formula.
- A long advance must finish quickly: twelve hours of elapsed time in under a second on a mid-range phone.
- Content (Find tables, recipes, Missions, Gates, Automations) is data, kept apart from the rules that interpret it, so it can be tuned without touching rules.

### Luck

- A Dig rolls once against the Find table of the current depth layer.
- Each rarity tier has published odds and a published ceiling. After that many Digs without a Find of that tier or better, the next Dig yields it.
- The odds shown to the player are the odds the core uses, including every bonus.
- Nothing except a Dig consumes randomness.

### Tracks, Gates and bonuses

- Every Track has a level raised by doing its activity, its own kind of Gate, a list of unlocks, a passive bonus to the other Tracks, and a Scene.
- Five resources cross between Tracks: Ore and Relics from Mining, Parts from the Factory (in tiers that match machine tiers), Salvage from Expedition, and Coins from Trade.
- There is no money before Trade unlocks. Until then costs are paid in Ore, Parts and Salvage.
- Every unlock lists requirements from at least two Tracks. This is checked by a test over the content data, not left to whoever writes the content. The unlock of the Factory itself is the one exception, because only Mining exists then.
- A blocked unlock can report what is missing and which Track supplies it.

### Automation and time

- An Automation is defined by the chore it removes, the milestone that unlocks it, and its build cost in Parts.
- A Track with its running Automation built advances on every advance call. A Track without it advances only while its Scene is the one in view; which Scene is in view is part of the game state and is changed by a command.
- Automated output stops at the storage cap of its resource. Caps are raised by upgrades.

### Missions

- A Mission has a goal the core can evaluate from state, and a reward.
- Story Missions form one ordered chain. Completing one may unlock a Track or system. Anything not yet unlocked is absent from selectors, so the interface cannot show it.
- Contracts belong to one Track, are drawn from that Track's pool, and scale their goal to the player's progress.
- A Mission may only ask for a rare Find that bad-luck protection can guarantee.

### Saves

- The save is the serialised game state with a version number, compressed, stored in the browser, and written automatically.
- Export produces a text string; import accepts one.
- Loading an older version runs migrations in order up to the current version.

### Interface

- Phone-first, upright layout: the Scene takes most of the screen; panels slide over part of it and are dismissed.
- The Hub lists each unlocked Track with its level and what is ready, running or blocked, and each entry opens that Track's Scene.
- Scenes are built with placeholder shapes first. Pixel art in a small fixed palette replaces them later without changes to rules.

### Publishing

- The repo is public and the game is served by GitHub Pages, republished when `main` changes and only when the checks pass.

## Testing Decisions

- A good test here describes what a player could observe: after these Digs I hold these Finds; after this much time the machine has made this many Parts. It does not assert on how the core arranges its internals.
- There is one test seam: the core's interface. Tests create a game from a seed, advance time, apply commands and read state through selectors.
- Scenes and panels are not unit-tested. They are verified by running the game.
- Behaviours that must have tests:
  - the same seed and inputs give the same state;
  - advancing one span equals advancing the same span in pieces;
  - closing and reopening equals staying open for the same time;
  - bad-luck protection yields the tier at its ceiling, and never later;
  - shown odds match the frequency of Finds over a long run;
  - automated output stops at the storage cap;
  - an unautomated Track does not advance when its Scene is not in view;
  - nothing locked appears in selectors;
  - every unlock in the content data needs at least two Tracks;
  - every Story Mission can be completed from the state the chain leaves it in;
  - a save survives serialise and deserialise unchanged, and an older save migrates.
- A simulated playthrough at the seam, driven by a scripted player, checks pacing: the first Automation is reachable within ten minutes, and every Track unlocks.
- Prior art: the seeded generator's tests in the project skeleton. The sibling projects `IncrementalGame` and `PixelFactory` test their rules with vitest in the same way.

## Out of Scope

- Multiplayer, accounts, a server, cloud saves, chat, and trading between players.
- Monetisation of any kind, and ads.
- A reset or prestige layer (ADR 0003).
- A spatial factory: placing machines on a grid, belts, routing.
- Daily chores, login streaks, stamina, energy and timed events.
- Native mobile apps and store releases.
- Languages other than English.
- Sound and music.

## Further Notes

### Decided after the interview

The design interview did not reach these. The owner accepted them afterwards.

- The five cross-Track resources are Ore, Relic, Part, Salvage and Coins, as defined in `GLOSSARY.md`.
- There is no money before Trade unlocks.
- Gate kinds for the last three Tracks: how far crews can travel (Expedition), wings opened (Museum), standing with buyers (Trade).
- Passive bonuses: Mining raises storage caps, Factory speeds up timed work, Expedition lowers material costs, Museum raises Track experience gained, Trade raises Contract rewards.
- The first Automation is auto-dig, built from the first Parts the Factory makes, so the opening ten minutes run Dig, then Factory, then Automation.
- Content target: about 15 to 20 hours of play to see everything in the first release.
- First playable milestone: Mining and Factory with the first Automation. The other three Tracks follow in unlock order.
- Sound and music are out of scope.
- Tests attach only to the core's interface; there are no browser tests.

### Tickets

The work is split into 18 tickets under `issues/` beside this file, each naming the tickets that block it. Tickets 01 to 08 make the first playable game.

### What the research says to avoid

- One gate fed by one stat (Idle Obelisk Miner).
- Showing every system at once (IdleOn), and help that lives in a wiki (Farm RPG).
- Chores left manual, which players then script (Kittens Game), and automation sold for money (IdleOn, Farm RPG).
- A storage cap that grows only by clicking every day (Farm RPG).
- A late game with nothing to do once automation is complete (shapez) or that narrows to one loop (Farm RPG).

Numbers in the research may be out of date: the Idle Obelisk Miner wiki is several versions behind the live game.
