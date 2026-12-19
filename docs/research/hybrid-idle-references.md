# Hybrid idle references: parallel tracks, missions, automation, production chains

## Takeaways for our design

- **Navigation:** a persistent sidebar listing every track with its level, plus one page per track. Melvor 2 re-enabled this by default to "see all of your Skill levels at a glance" ([patch notes](https://news.melvoridle.com/early-access-patch-notes/)). Add one "what needs me" hub; IdleOn had to bolt a Quick Ref onto its Codex ([Quick Ref](https://idleon.wiki/wiki/Quick_Ref)).
- **Keeping tracks alive:** cross-feed outputs and give each track a global passive. Melvor's Firemaking, Herblore, Agility and Astrology buff other skills ([Skills](https://wiki.melvoridle.com/w/Skills)); shapez upgrade shapes equal level shapes from level 19/20 ([Upgrading](https://shapezio.fandom.com/wiki/Upgrading)).
- **Missions:** cross-track requests that pull players off the spine: Melvor Township tasks ([Township](https://wiki.melvoridle.com/w/Township)), Mr. Mine quests ([Quests](https://mrmine.fandom.com/wiki/Quests)), Kittens space missions priced in several chains ([Space](https://wiki.kittensgame.com/en/game-tabs/space)).
- **Automation:** a milestone reward that removes one named chore: shapez blueprints at level 12 ([Levels](https://shapezio.fandom.com/wiki/Levels)), Mr. Mine Chest Collector at 100 km ([Milestones](https://mrmine.fandom.com/wiki/Milestones)), Kittens SETI ([AutoClickers](https://wiki.kittensgame.com/en/general-information/third-party-scripts/autoclickers)). Chores left manual get scripted (Kittens); paid automation is resented (IdleOn Auto Loot, [Reddit](https://www.reddit.com/r/incremental_games/comments/1q90mb9/kept_seeing_the_idleon_ad_on_reddit_so_i_tried_it)).
- **Background tracks:** run at least one track beside the active one, but cap the count. Melvor's single action is "idle but not really autonomous" ([Reddit](https://www.reddit.com/r/MelvorIdle/comments/inqly2/new_player_only_one_thing_at_a_time)); IdleOn's 8–10 characters became "a chore" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1q90mb9/kept_seeing_the_idleon_ad_on_reddit_so_i_tried_it)).
- **Unlock pacing:** one system per milestone, as in shapez levels ([Levels](https://shapezio.fandom.com/wiki/Levels)) and Kittens tabs ([Game Tabs](https://wiki.kittensgame.com/en/game-tabs)). IdleOn's front-loading is the onboarding failure players cite ([Steam](https://steamcommunity.com/app/1476970/discussions/0/686363730790084913)).
- **Endgame:** plan for after automation is complete. shapez freeplay leaves nothing to do once a machine is fully automated ([Steam](https://steamcommunity.com/app/1318690/discussions/0/2519149567496656154)); Mr. Mine and Kittens late games are called too slow ([Mr. Mine](https://steamcommunity.com/app/1397920/discussions/0/6660355377992912783), [Kittens](https://www.reddit.com/r/incremental_games/comments/1gtvzk9/kittens_game)).

## Comparison table

How the games were chosen:
- **shapez over Factory Idle:** Factory Idle documents an achievement-gated research tree ([wiki](https://factoryidle.fandom.com/wiki/Research)); shapez has complete level/upgrade tables ([Levels](https://shapezio.fandom.com/wiki/Levels), [Upgrading](https://shapezio.fandom.com/wiki/Upgrading)), open-source code ([GitHub](https://github.com/tobspr-games/shapez.io)) and a large review base ([Steam](https://store.steampowered.com/app/1318690/shapez/)).
- **Mr. Mine:** mining theme, depth milestones that unlock side systems, a quest list and timed excavation missions ([Milestones](https://mrmine.fandom.com/wiki/Milestones), [Excavations](https://mrmine.fandom.com/wiki/Excavations)).
- **Kittens Game:** resource chains across ~9 tabs that unlock one by one, space missions, upgrade-gated automation, and the clearest case of too little automation ([Game Tabs](https://wiki.kittensgame.com/en/game-tabs), [AutoClickers](https://wiki.kittensgame.com/en/general-information/third-party-scripts/autoclickers)).
- **Not picked: Unnamed Space Idle.** Strong automation-as-reward (AI Points from achievements, daily backup or purchase, [Automation](https://spaceidle.game-vault.net/wiki/Automation)), but a space-combat theme.

| Game | Platform/tech | Business model | Parallel tracks | Missions/quests | Automation (how earned) | Production chains | Prestige layers | Navigation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Melvor Idle | Browser, Steam, Epic, iOS, Android, shared cloud save ([Full Version](https://wiki.melvoridle.com/w/Full_Version)) | Free demo (11 skills), one-time full unlock, 3 paid expansions ([Full Version](https://wiki.melvoridle.com/w/Full_Version)) | 9 combat + 20 non-combat skills ([Skills](https://wiki.melvoridle.com/w/Skills)) | Slayer tasks; Township tasks; Casual tasks every 5 h, max 5 stored ([Skills](https://wiki.melvoridle.com/w/Skills), [V1.1.2](https://wiki.melvoridle.com/w/V1.1.2)) | Selected action repeats; offline up to 24 h; one action at a time ([Offline](https://wiki.melvoridle.com/w/Offline_Progression)) | Mining→Smithing, Fishing→Cooking, Farming→Herblore ([Skills](https://wiki.melvoridle.com/w/Skills)) | No reset loop [unverified]; game modes; Ancient Relics needs a new save ([Full Version](https://wiki.melvoridle.com/w/Full_Version)) | Left sidebar with a button per skill ([Beginners Guide](https://wiki.melvoridle.com/w/Beginners_Guide)) |
| IdleOn | Steam (cross-platform), Android, iOS ([Steam](https://store.steampowered.com/app/1476970/IdleOn_The_Incremental_MMO/), [Quick Ref](https://idleon.wiki/wiki/Quick_Ref)) | F2P plus optional boosts and pets ([Steam](https://store.steampowered.com/app/1476970/IdleOn_The_Incremental_MMO/)) | 11 characters × 20 skills; 7 worlds ([Steam](https://store.steampowered.com/app/1476970/IdleOn_The_Incremental_MMO/), [Worlds](https://idleon.wiki/wiki/Worlds)) | NPC quests, some mandatory, most optional ([Quests](https://idleon.wiki/wiki/Quests)) | Every character keeps working while offline ("AFK gains") ([Steam](https://store.steampowered.com/app/1476970/IdleOn_The_Incremental_MMO/)); Auto Loot reported as paid ([Reddit](https://www.reddit.com/r/incremental_games/comments/1q90mb9/kept_seeing_the_idleon_ad_on_reddit_so_i_tried_it)) | Skill outputs feed other skills; Refinery salts → Construction, Crafting, Alchemy ([Skills](https://idleon.wiki/wiki/Skills), [Construction](https://idleon.wiki/wiki/Construction)) | [unverified] | Walk characters across world maps; Codex/Quick Ref menu ([Codex](https://idleon.wiki/wiki/Codex)) |
| shapez | Steam; open-source JS ([Steam](https://store.steampowered.com/app/1318690/shapez/), [GitHub](https://github.com/tobspr-games/shapez.io)) | Paid (€9.99), free demo, Puzzle DLC ([Steam](https://store.steampowered.com/app/1318690/shapez/)) | Level track + 4 upgrade branches ([Upgrading](https://shapezio.fandom.com/wiki/Upgrading)) | Hub delivery goals: 26 fixed levels, then random freeplay ([Levels](https://shapezio.fandom.com/wiki/Levels)) | Whole game is placed machines; blueprints at level 12 ([Levels](https://shapezio.fandom.com/wiki/Levels)) | Extract → cut/rotate/stack/paint/mix → hub ([Levels](https://shapezio.fandom.com/wiki/Levels)) | None; endless freeplay ([Levels](https://shapezio.fandom.com/wiki/Levels)) | One infinite canvas; upgrades window (F) ([Upgrading](https://shapezio.fandom.com/wiki/Upgrading)) |
| Kittens Game | Browser (free), Android, iOS, Steam ([site](https://kittensgame.com/ui/)) | Free web; Steam paid ($7.99, Feb 2026) ([Steam](https://store.steampowered.com/app/1097410/Kittens_Game/)); mobile monetization [unverified] | ~9 functional tabs (Bonfire, Outpost/Village, Science, Workshop, Trade, Religion, Space, Time, Challenges) ([Game Tabs](https://wiki.kittensgame.com/en/game-tabs)) | Space missions chain Orbital launch → … → Furthest Ring ([Space](https://wiki.kittensgame.com/en/game-tabs/space)) | Kitten jobs; Workshop Automation upgrades for Steamworks; SETI ([Bonfire](https://wiki.kittensgame.com/en/game-tabs/bonfire), [AutoClickers](https://wiki.kittensgame.com/en/general-information/third-party-scripts/autoclickers)) | Furs→parchment→manuscript→compendium→blueprint, capped by culture/science ([AutoClickers](https://wiki.kittensgame.com/en/general-information/third-party-scripts/autoclickers)) | Reset → karma, paragon; challenges; chronospheres ([Mechanics](https://wiki.kittensgame.com/en/general-information/game-mechanics)) | Tabs revealed on unlock; number/Shift+letter hotkeys ([Hotkeys](https://wiki.kittensgame.com/en/general-information/hotkeys)) |
| Mr. Mine | Browser, Steam ([mrmine.com](https://mrmine.com/)); 2012 game, remastered ([Steam](https://store.steampowered.com/app/1397920/MrMine/)) | F2P; "tickets" premium currency ([Tickets](https://mrmine.fandom.com/wiki/Tickets)) | Depth plus ~10 systems unlocked by depth ([Milestones](https://mrmine.fandom.com/wiki/Milestones)) | ~112 quests, any order; scientist excavations ([Quests](https://mrmine.fandom.com/wiki/Quests), [Excavations](https://mrmine.fandom.com/wiki/Excavations)) | Hired miners; cave drones; Chest Collector at 100 km ([Milestones](https://mrmine.fandom.com/wiki/Milestones)) | Craft Center drill parts; gem forge; reactor isotopes ([Milestones](https://mrmine.fandom.com/wiki/Milestones)) | No reset documented [unverified]; Earth → Moon → Titan ([Milestones](https://mrmine.fandom.com/wiki/Milestones)) | Vertical mineshaft with buildings at depths; Q opens quests ([Quests](https://mrmine.fandom.com/wiki/Quests)) |

## Melvor Idle

**How tracks interlock:** skills feed each other. Firemaking gives global XP modifiers, Herblore potions "provide benefits to all Skills", Agility gives global passives, Astrology gives bonuses "in almost every Skill", and Township progresses passively while unlocking pets and gear for other skills ([Skills](https://wiki.melvoridle.com/w/Skills)).

**UI:** a left menu with a button per skill, bank and info pages; one page per skill ([Beginners Guide](https://wiki.melvoridle.com/w/Beginners_Guide)). Melvor Idle 2 re-implemented it, on by default, collapsible, with active skills highlighted ([patch notes](https://news.melvoridle.com/early-access-patch-notes/)).

**Most copyable:** Township tasks asking for item donations, monster bounties, buildings or skill XP ([Township](https://wiki.melvoridle.com/w/Township)).

**Clearest mistake:** one action at a time. Offline progress records "which skill was being trained" ([Offline](https://wiki.melvoridle.com/w/Offline_Progression)); a new player: "idle but not really autonomous" ([Reddit](https://www.reddit.com/r/MelvorIdle/comments/inqly2/new_player_only_one_thing_at_a_time)).

## IdleOn

**How tracks interlock:** 11 characters, one per class ([Steam](https://store.steampowered.com/app/1476970/IdleOn_The_Incremental_MMO/)); "Each Class specializes in a different skill" and skill resources "can be used in other skills" ([Skills](https://idleon.wiki/wiki/Skills)).

**UI:** spatial; players dislike having "to slowly walk the character between places" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1q90mb9/kept_seeing_the_idleon_ad_on_reddit_so_i_tried_it)). The Codex, "the in-game reference", adds a Quick Ref to Anvil, Stamps, Alchemy and more ([Codex](https://idleon.wiki/wiki/Codex), [Quick Ref](https://idleon.wiki/wiki/Quick_Ref)).

**Most copyable:** spare characters as inputs to account-wide meta systems (Lab, Divinity; [Steam thread](https://steamcommunity.com/app/1476970/discussions/0/686363730790084913)), so the roster adds breadth without a separate spine.

**Clearest mistake:** too much at once. "You get so much input at first" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1q90mb9/kept_seeing_the_idleon_ad_on_reddit_so_i_tried_it)); "too much content … lost interest after world 3 … I need more guidance" ([Steam](https://steamcommunity.com/app/1476970/discussions/0/686363730790084913)).

## shapez (chosen over Factory Idle)

**How tracks interlock:** one factory feeds both tracks. Levels require shapes without consuming them; the four upgrade branches consume them; from levels 19/20 the shapes coincide, so "make sure your upgrade tier matches your level" ([Levels](https://shapezio.fandom.com/wiki/Levels), [Upgrading](https://shapezio.fandom.com/wiki/Upgrading)).

**UI:** everything sits on one canvas plus one upgrades window ([Upgrading](https://shapezio.fandom.com/wiki/Upgrading)).

**Most copyable:** delivery-quota missions whose deliveries can be reused for upgrades. Mission progress never competes with power progress ([Levels](https://shapezio.fandom.com/wiki/Levels)).

**Clearest mistake:** after 26 scripted levels, freeplay only raises throughput. A player calls it "formally ... endless" but says there is nothing left to do once a fully automated machine is built ([Steam](https://steamcommunity.com/app/1318690/discussions/0/2519149567496656154)).

## Kittens Game

**How tracks interlock:** each tab opens from a tech or building ([Game Tabs](https://wiki.kittensgame.com/en/game-tabs)). Crafting chains are throttled by caps owned by other tracks: culture caps manuscripts and science caps compendiums ([AutoClickers](https://wiki.kittensgame.com/en/general-information/third-party-scripts/autoclickers)). Space missions cost starcharts, titanium, science and oil/kerosene, and each unlocks planet buildings plus the next mission ([Space](https://wiki.kittensgame.com/en/game-tabs/space)).

**UI:** tabs appear only when relevant and are reachable by hotkeys ([Hotkeys](https://wiki.kittensgame.com/en/general-information/hotkeys)).

**Most copyable:** progressive tab reveal ([Game Tabs](https://wiki.kittensgame.com/en/game-tabs)) combined with cross-track caps ([AutoClickers](https://wiki.kittensgame.com/en/general-information/third-party-scripts/autoclickers)).

**Clearest mistake:** too little automation. Workshop Automation triggers Steamworks production in spring, Advanced Automation adds fall ([Bonfire](https://wiki.kittensgame.com/en/game-tabs/bonfire)); the wiki lists seven autoplay scripts ([AutoClickers](https://wiki.kittensgame.com/en/general-information/third-party-scripts/autoclickers)); a player "installed a script … because the frequency and amount of manual interaction was a bit too much" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1gtvzk9/kittens_game)).

## Mr. Mine

**How tracks interlock:** depth is the spine, but milestones attach side systems along the way. Caves arrive at 45 km, scientists and relics at 50 km, the Underground City (weapons, gem forge) at 300 km, and the reactor on the Moon ([Milestones](https://mrmine.fandom.com/wiki/Milestones)).

**UI:** the game is one vertical shaft. Quests used to be spread over 3 tabs and were merged into one tab in Dec 2021 ([Quests](https://mrmine.fandom.com/wiki/Quests)).

**Most copyable:** risk-tiered timed excavations: pick one of two, Easy to Nightmare, 0.5–6 h, up to 50–99% death risk ([Excavations](https://mrmine.fandom.com/wiki/Excavations)); quests naming subsystems (trades, cave drones, reactor), doable in any order ([Quests](https://mrmine.fandom.com/wiki/Quests)).

**Clearest mistake:** babysitting. "Log in, chests full, micro manage everything between chest openings … Many clicks" ([Steam](https://steamcommunity.com/app/1397920/discussions/0/6660355377992912783)).

## Patterns

- **(a) Keeping several tracks relevant at once**
  - Cross-feeding outputs: Melvor ([Skills](https://wiki.melvoridle.com/w/Skills)), IdleOn ([Skills](https://idleon.wiki/wiki/Skills)), Kittens ([AutoClickers](https://wiki.kittensgame.com/en/general-information/third-party-scripts/autoclickers)), shapez ([Upgrading](https://shapezio.fandom.com/wiki/Upgrading)).
  - Side tracks with global passives: Melvor (Agility, Astrology); Mr. Mine (Buff Lab, [Milestones](https://mrmine.fandom.com/wiki/Milestones)).
  - Caps owned by another track: Kittens.
- **(b) Introducing automation as a reward**
  - Milestone unlocks: shapez blueprints ([Levels](https://shapezio.fandom.com/wiki/Levels)); Mr. Mine Chest Collector ([Milestones](https://mrmine.fandom.com/wiki/Milestones)); Kittens Workshop Automation, SETI ([Bonfire](https://wiki.kittensgame.com/en/game-tabs/bonfire)).
  - Built into the core loop instead: Melvor looping action ([Offline](https://wiki.melvoridle.com/w/Offline_Progression)), IdleOn AFK characters ([Steam](https://store.steampowered.com/app/1476970/IdleOn_The_Incremental_MMO/)).
- **(c) Missions that steer players across tracks**
  - Request boards: Melvor Township/Casual tasks ([V1.1.2](https://wiki.melvoridle.com/w/V1.1.2)); Mr. Mine quests ([Quests](https://mrmine.fandom.com/wiki/Quests)).
  - Unlock-gating missions: shapez levels, Kittens space missions ([Space](https://wiki.kittensgame.com/en/game-tabs/space)), IdleOn mandatory quests ([Quests](https://idleon.wiki/wiki/Quests)).
  - Timed expeditions: Mr. Mine excavations ([Excavations](https://mrmine.fandom.com/wiki/Excavations)).
- **(d) UI for many systems**
  - Sidebar plus a page per skill: Melvor ([Beginners Guide](https://wiki.melvoridle.com/w/Beginners_Guide)).
  - Tabs revealed on unlock, with hotkeys: Kittens ([Hotkeys](https://wiki.kittensgame.com/en/general-information/hotkeys)).
  - Spatial world plus a reference hub: IdleOn Codex ([Codex](https://idleon.wiki/wiki/Codex)); Mr. Mine shaft plus Q hotkey ([Quests](https://mrmine.fandom.com/wiki/Quests)).
  - Single canvas plus a modal: shapez ([Upgrading](https://shapezio.fandom.com/wiki/Upgrading)).
- **(e) Pacing of unlocks**
  - Threshold reveals: Mr. Mine depth, Kittens techs, shapez levels, IdleOn worlds unlocked by bosses ([Worlds](https://idleon.wiki/wiki/Worlds)).
  - Expansions gated behind level 99 or the final dungeon: Melvor ([Full Version](https://wiki.melvoridle.com/w/Full_Version)).

## Anti-patterns

- **Onboarding overload:** IdleOn ("so much input at first"; "lost interest after world 3") ([Reddit](https://www.reddit.com/r/incremental_games/comments/1q90mb9/kept_seeing_the_idleon_ad_on_reddit_so_i_tried_it), [Steam](https://steamcommunity.com/app/1476970/discussions/0/686363730790084913)).
- **Manual chores the game will not automate:**
  - Mr. Mine chest micromanagement ([Steam](https://steamcommunity.com/app/1397920/discussions/0/6660355377992912783)).
  - Kittens crafting and hunting, which drives players to scripts ([Reddit](https://www.reddit.com/r/incremental_games/comments/1gtvzk9/kittens_game)).
  - IdleOn's "chore to keep up with 8-10 characters" and walking between places ([Reddit](https://www.reddit.com/r/incremental_games/comments/1q90mb9/kept_seeing_the_idleon_ad_on_reddit_so_i_tried_it)).
- **Paywalled QoL and shortcuts:**
  - IdleOn Auto Loot "sorta required" for $5 ([Reddit](https://www.reddit.com/r/incremental_games/comments/1q90mb9/kept_seeing_the_idleon_ad_on_reddit_so_i_tried_it)).
  - Mr. Mine tickets reroll excavations and resurrect scientists ([Tickets](https://mrmine.fandom.com/wiki/Tickets)).
- **Long stretches without new decisions:**
  - Kittens: "extreme stretches without any particularly interesting decisions" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1gtvzk9/kittens_game)).
  - Mr. Mine: "I could skip more of the game, like a huge section of it and I'd still unlock nothing new" ([Steam](https://steamcommunity.com/app/1397920/discussions/0/6660355377992912783)).
- **Endgame collapses once automation is complete:** shapez freeplay ([Steam](https://steamcommunity.com/app/1318690/discussions/0/2519149567496656154)).
- **Only one active track:** Melvor ([Reddit](https://www.reddit.com/r/MelvorIdle/comments/inqly2/new_player_only_one_thing_at_a_time)).
- **Abrupt UI restyle:** Mr. Mine's new UI called a "sci-fi wannabe excel sheet" ([Steam](https://steamcommunity.com/app/1397920/discussions/0/4638239688793075255/)).

## Sources

- https://wiki.melvoridle.com/w/Skills
- https://wiki.melvoridle.com/w/Full_Version
- https://wiki.melvoridle.com/w/Offline_Progression
- https://wiki.melvoridle.com/w/Township
- https://wiki.melvoridle.com/w/V1.1.2
- https://wiki.melvoridle.com/w/Beginners_Guide
- https://news.melvoridle.com/early-access-patch-notes/
- https://www.reddit.com/r/MelvorIdle/comments/inqly2/new_player_only_one_thing_at_a_time
- https://store.steampowered.com/app/1476970/IdleOn_The_Incremental_MMO/
- https://idleon.wiki/wiki/Skills
- https://idleon.wiki/wiki/Quests
- https://idleon.wiki/wiki/Worlds
- https://idleon.wiki/wiki/Construction
- https://idleon.wiki/wiki/Codex
- https://idleon.wiki/wiki/Quick_Ref
- https://steamcommunity.com/app/1476970/discussions/0/686363730790084913
- https://www.reddit.com/r/incremental_games/comments/1q90mb9/kept_seeing_the_idleon_ad_on_reddit_so_i_tried_it
- https://store.steampowered.com/app/1318690/shapez/
- https://shapezio.fandom.com/wiki/Levels
- https://shapezio.fandom.com/wiki/Upgrading
- https://github.com/tobspr-games/shapez.io
- https://steamcommunity.com/app/1318690/discussions/0/2519149567496656154
- https://factoryidle.fandom.com/wiki/Research
- https://kittensgame.com/ui/
- https://store.steampowered.com/app/1097410/Kittens_Game/
- https://wiki.kittensgame.com/en/game-tabs
- https://wiki.kittensgame.com/en/game-tabs/space
- https://wiki.kittensgame.com/en/game-tabs/bonfire
- https://wiki.kittensgame.com/en/general-information/third-party-scripts/autoclickers
- https://wiki.kittensgame.com/en/general-information/game-mechanics
- https://wiki.kittensgame.com/en/general-information/hotkeys
- https://www.reddit.com/r/incremental_games/comments/1gtvzk9/kittens_game
- https://mrmine.com/
- https://store.steampowered.com/app/1397920/MrMine/
- https://mrmine.fandom.com/wiki/Milestones
- https://mrmine.fandom.com/wiki/Quests
- https://mrmine.fandom.com/wiki/Excavations
- https://mrmine.fandom.com/wiki/Tickets
- https://steamcommunity.com/app/1397920/discussions/0/6660355377992912783
- https://steamcommunity.com/app/1397920/discussions/0/4638239688793075255/
- https://spaceidle.game-vault.net/wiki/Automation
