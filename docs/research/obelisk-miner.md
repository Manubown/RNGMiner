# Idle Obelisk Miner: progression and systems teardown

Researched 2026-12-19 against game build v2.2.64 ([patch notes](https://idleobeliskminer.com/patchnotes)). Most mechanics come from the player-run wiki. Many of its pages carry a "last updated for v2.2.23" banner ([example](https://shminer.miraheze.org/wiki/Obelisk)), so exact numbers may be out of date.

## Takeaways for our design

- **What makes it narrow:** every unlock is gated on one thing, the Obelisk boss level. The Obelisk can only be damaged when **base pickaxe damage exceeds its armor**. Bombs deal 0 damage and drones are switched off during the fight ([Obelisk](https://shminer.miraheze.org/wiki/Obelisk)). Every other system eventually turns into pickaxe-damage multipliers, so the game has many inputs but one output. Give our game several gates, each fed by different tracks.
- **What to copy:** new systems open up one by one at boss milestones, and each runs in its own menu with its own currency. Players credit this for keeping the game fresh ([Play review](https://play.google.com/store/apps/details?id=com.checkbox.minershminer), [App Store review](https://apps.apple.com/us/app/idle-obelisk-miner/id6448125670)).
- **What to fix in that copy:** the unlock order is fixed, with no player choice ([unlock table](https://shminer.miraheze.org/wiki/Obelisk)). The side tracks also feed each other's caps. For example, star level caps come from archaeology, statues, pets and fishing ([Stargazing](https://shminer.miraheze.org/wiki/Stargazing)). The result is a set of interlocked spokes around one hub, not independent tracks.
- **Background systems are the best breadth model.** Fishing and archaeology run on ticks in the background. Fishing's offline progress equals online ([Fishing](https://shminer.miraheze.org/wiki/Fishing)), and archaeology banks one attack per second while you are away ([Archaeology](https://shminer.miraheze.org/wiki/Archaeology)). Our parallel tracks should work the same way.
- **Automation arrives late and only through skill-tree nodes:** Auto-Bomber, and Auto-Prestige at Obelisk 30 ([Skill-Tree](https://shminer.miraheze.org/wiki/Skill-Tree)). Players complain about babysitting and manual bomb combos before World 2 ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1tnx929/early_game_pre_world_2_grind_too_handson_does_it)). Production-chain automation should come earlier and be part of progression.
- **"Missions" are only task lists that pay currency:** Challenges, pet quests, fishing Notices and Contracts. There is no quest board or narrative. That leaves room for a real mission layer.
- **UI lesson:** about 20 menus sit behind one hub button, and only 3 can be pinned to the hotbar ([Pins](https://shminer.miraheze.org/wiki/Pins)). In the developers' own playtests, players dismissed popups and went a long time without visiting newly unlocked menus ([dev comment](https://www.reddit.com/r/IdleObeliskMiner/comments/1x6442n/new_player_experience_improvements_menu_unlock)).
- **Monetisation that works:** no ads of any kind, and the premium currency becomes plentiful for free players. It is well received ([Reddit](https://www.reddit.com/r/incremental_games/comments/1tb7g5f/putting_down_idle_obelisk_miner_again/)).

## Identity

| Field | Value |
| --- | --- |
| Title | Idle Obelisk Miner ([official site](https://idleobeliskminer.com/)) |
| Developer | Checkbox Entertainment LTD, Craigavon, UK ([Google Play](https://play.google.com/store/apps/details?id=com.checkbox.minershminer)). Made by Alex, with art by Celio ([team dev log](https://frozenara.com/idle-obelisk-miner)). An industry podcast calls it a solo-developer game ([podcast](https://podscan.fm/podcasts/two-ampamp-a-half-gamers/episodes/one-guy-no-ads-no-tutorial-100kday-the-idle-obelisk-miner-story)). |
| Platforms | Android, plus Windows through Google Play Games on PC ([Play PC](https://play.google.com/pc-store/games/details?id=com.checkbox.minershminer)). iPhone, iPad, Apple-silicon Mac and Apple Vision ([App Store](https://apps.apple.com/us/app/idle-obelisk-miner/id6448125670)). **Not on Steam:** no listing in a [Steam search](https://store.steampowered.com/search/?term=idle+obelisk+miner). |
| Release | Android was live by 2023-03-13 ([Reddit](https://www.reddit.com/r/incremental_games/comments/11qcr8t/obelisk_miner/)); the exact launch date is `[unverified]`. iOS came in May 2023: a team member posted "we just released it on iOS" on 2023-05-19 ([same thread](https://www.reddit.com/r/incremental_games/comments/11qcr8t/obelisk_miner/)), and the aggregator IdleDB gives 2023-05-01 ([IdleDB](https://idledb.com/ios/game/com.checkbox.idleobeliskminer/idle-obelisk-miner)). |
| Business model | Free with in-app purchases ([App Store](https://apps.apple.com/us/app/idle-obelisk-miner/id6448125670)). "No Ads: None, not even opt-in ones" ([Play](https://play.google.com/store/apps/details?id=com.checkbox.minershminer)). IAPs range from $0.99 to $24.99; the Founders Bundle costs $24.99, and the App Store flags "Loot Boxes" ([App Store](https://apps.apple.com/us/app/idle-obelisk-miner/id6448125670)). The Founder bundle only appears after buying the Perk bundles; 88,898 owners as of 15 Dec ([Founder](https://shminer.miraheze.org/wiki/Founder)). The podcast's third-party estimate is about $100K/day in IAP revenue ([podcast](https://podscan.fm/podcasts/two-ampamp-a-half-gamers/episodes/one-guy-no-ads-no-tutorial-100kday-the-idle-obelisk-miner-story)). |
| Engine | GameMaker Studio 2 (GML) ([dev log](https://frozenara.com/idle-obelisk-miner)) |
| Reach | Google Play: 1M+ downloads, 4.9 stars from 41.3K reviews ([Play](https://play.google.com/store/apps/details?id=com.checkbox.minershminer)). App Store: 4.9 from 5.2K ratings ([App Store](https://apps.apple.com/us/app/idle-obelisk-miner/id6448125670)). |

## Core loop

- **Active play:** you hold a finger on the screen to mine ore rocks on the current floor ([Play](https://play.google.com/store/apps/details?id=com.checkbox.minershminer)). A floor must be cleared a set number of times before you can advance: Floor × 5 clears in World 1, × 15 in World 2, × 35 in World 3 and × 105 in World 4 ([Floors](https://shminer.miraheze.org/wiki/Floors)).
- **What ore is for:** ores are crafted into bars or sold for gold ([Ores](https://shminer.miraheze.org/wiki/Ores)). Bars and gold buy Upgrades, which unlock as your player level rises and are lost on prestige ([Upgrades](https://shminer.miraheze.org/wiki/Upgrades)). Destroying ores also gives XP. The level cap starts at 30 and rises by 5 per Obelisk defeated ([Prestige](https://shminer.miraheze.org/wiki/Prestige)).
- **The boss gate:** the Obelisk can be fought for a 30 s window every 20 minutes. Damage carries over between attempts ([Obelisk](https://shminer.miraheze.org/wiki/Obelisk)).
- **Idle play:** drones mine ores and veins, including while offline ([Drones](https://shminer.miraheze.org/wiki/Drones)), and the Auto-Bomber skill fires bombs automatically ([Bombs](https://shminer.miraheze.org/wiki/Bombs)). Fishing, archaeology and Arcanist all tick in the background ([Fishing](https://shminer.miraheze.org/wiki/Fishing), [Archaeology](https://shminer.miraheze.org/wiki/Archaeology)).
- **Check-in rewards:** a Freebie pack every 10 minutes, with 2 bankable by default ([Store](https://shminer.miraheze.org/wiki/Store)). Lootbugs spawn every 20 game-minutes ([Lootbugs](https://shminer.miraheze.org/wiki/Lootbugs)).
- **Offline rules:** offline time is a simulation of normal play, capped at 12 h (24 h for Founders). Ore and bar income run at ×0.92, and stars and veins at ×0.85. Chest meters stop filling; instead you get 0.3 Item Chests and 0.1 Relic Chests per hour. The MEGABOMB's damage multiplier does not work offline ([Offline](https://shminer.miraheze.org/wiki/Offline)). A player reports that claiming offline progress needs an internet connection ([App Store review](https://apps.apple.com/us/app/idle-obelisk-miner/id6448125670)).
- **Active beats idle:** the best bar income comes from pausing drones on Golden or Rainbow floors and firing bombs by hand. Players also use a "spoon strat", leaving a spoon on the screen to hold buttons down ([FAQ](https://shminer.miraheze.org/wiki/Obelisk:FAQ)).

## Systems inventory

"OB" means Obelisk level, the number of Obelisks defeated.

| System | What it does | Unlocks | Consumes → produces | Feeds |
| --- | --- | --- | --- | --- |
| Floors / depth | 132 floors across 4 worlds. Special floors multiply ore: Golden ×5, Rainbow ×50 ([Floors](https://shminer.miraheze.org/wiki/Floors)) | Start | Damage → ores, XP, veins | Craft, Sell, level, Construct |
| Craft | Turns ores into bars, with free/×2…×100 craft-chance rolls ([Craft](https://shminer.miraheze.org/wiki/Craft)) | Start | Ores → bars | Upgrades, Workshop, Contracts, Construct |
| Sell | Turns ores into gold; gold resets on prestige ([Sell](https://shminer.miraheze.org/wiki/Sell)) | Start | Ores → gold | Upgrades, drone points, card gilding |
| Upgrades | Stat upgrades unlocked by player level ([Upgrades](https://shminer.miraheze.org/wiki/Upgrades)) | Start | Bars + gold → stats | Mining and bomb power |
| Obelisk | Boss: base pickaxe damage vs armor ([Obelisk](https://shminer.miraheze.org/wiki/Obelisk)) | Start | Pickaxe damage → OB level, gems, rewards | Unlocks everything |
| Prestige / Artifacts | Reset for Prestige Points (PP); 4 artifact tiers unlock at the tutorial, OB 8, 14 and 19 ([Prestige](https://shminer.miraheze.org/wiki/Prestige)) | Level 20 | Run progress → PP → artifacts | Damage, XP, crafting, cooldowns |
| Workshop | Permanent bomb unlocks and upgrades ([Workshop](https://shminer.miraheze.org/wiki/Workshop)) | OB 1 | Bars ([costs](https://shminer.miraheze.org/wiki/Workshop/Costs)) → bombs and stats | Bombs, damage |
| Drones + Fuel | Up to 5 auto-miners with suits. A Generator makes coal; 1 fuel = 50 coal + 5 gems ([Drones](https://shminer.miraheze.org/wiki/Drones)) | Menu at OB 2; fuel at OB 18 | Gold → drone points; coal + gems → fuel | Ores and veins, idle income |
| Bombs | Area damage with side effects: ore ×2, XP ×2, bars, gems. No damage to the Obelisk ([Bombs](https://shminer.miraheze.org/wiki/Bombs)) | Via Workshop | Charges → ores, bars, gems | Mining, Pets |
| Skill Tree | Permanent nodes that cannot be reset; points come from 10 Skill Bits or 125 gems ([Skill-Tree](https://shminer.miraheze.org/wiki/Skill-Tree)) | OB 4 | Skill points → nodes, automation | All |
| Challenges | Three tiers of tasks paying coins: Regular, Extreme, Divine ([Challenges](https://shminer.miraheze.org/wiki/Challenges)) | OB 10 | Task completion → coins → upgrades | All |
| Contracts | Bar hand-ins for points; resets on prestige ([Contracts](https://shminer.miraheze.org/wiki/Contracts)) | OB 12 | Bars → contract points → upgrades | Floors, damage |
| Cards | Rare drops: one per ore, bar, bomb, pet, star, fish… Tiers: gild, polychrome, infernal ([Cards](https://shminer.miraheze.org/wiki/Cards)) | OB 15 | Actions → cards; gold + PP + gems → gild | All (permanent bonuses) |
| Pets | 16 pets bought with gems that level up by chance from specific actions. Skins and quests unlock at levels 5 and 10 ([Pets](https://shminer.miraheze.org/wiki/Pets)) | OB 17 | Gems + actions → levels | Varied stats |
| Construct + Veins | Vein research, 27 statues (build → gild → platinize), and world monuments ([Construct](https://shminer.miraheze.org/wiki/Construct)). Veins survive prestige ([Veins](https://shminer.miraheze.org/wiki/Veins)) | OB 19 | Bars + veins + gems → statues, new worlds | Damage, new worlds |
| Stargazing | 23 stars appear on specific floors and must be tapped or auto-caught. Includes Super Stars and a Black Hole ([Stargazing](https://shminer.miraheze.org/wiki/Stargazing)) | OB 23 | Star currency → star levels | Everything except Archaeology; fish tributes |
| Archaeology | Stamina-based block mining → fragments → Idols. Ascension (a hard reset) at OB 66 ([Archaeology](https://shminer.miraheze.org/wiki/Archaeology)) | OB 30 | Banked seconds → fragments, XP | Item buffs, star caps |
| Fishing | 11 docks on ticks; fish buy upgrades or fill Notices for tokens; legendary-fish tributes ([Fishing](https://shminer.miraheze.org/wiki/Fishing)) | OB 37 | Dock power → fish → tokens | Drones, golden bombs, caps |
| Arcanist | Essence → runes → spells; trade currencies with wizards for orbs ([Arcanist](https://shminer.miraheze.org/wiki/Arcanist)) | OB 70 | Essence, currencies → spells, orbs | Main game |
| Items / Relics | Item chests hold 13 timed buffs. Relics are permanent stats ([Chests](https://shminer.miraheze.org/wiki/Chests)); a Divine relic drops at 1/25,000 ([FAQ](https://shminer.miraheze.org/wiki/Obelisk:FAQ)) | Start | Chest meter, freebies → buffs | Obelisk pushes |
| Store / Lootbugs | Freebies, gem upgrades, IAP ([Store](https://shminer.miraheze.org/wiki/Store)); lootbugs give free or gem-paid buffs ([Lootbugs](https://shminer.miraheze.org/wiki/Lootbugs)) | Start | Time, gems → gems, chests, buffs | All |
| Events | Every other month. Self-playing wave fights, an event-ore refinery, a skill tree, buddies and its own prestige ([Events](https://shminer.miraheze.org/wiki/Events)) | Any level | Event ores → event bars | Rewards scale with world reached |
| Completion % | 10,117 completion points, earned from most permanent unlocks ([Completion](https://shminer.miraheze.org/wiki/Stats/Completion)) | Start | — | Meta goal |

## Progression shape

**Reset layers**

1. **Prestige** (from level 20). It resets level, gold, ores, bars, Contracts and Upgrades. Relics, artifacts, veins, drone points, bomb charges, Challenge progress and items all persist ([Prestige](https://shminer.miraheze.org/wiki/Prestige)), and so do the Workshop and Skill Tree ([Workshop](https://shminer.miraheze.org/wiki/Workshop), [Skill-Tree](https://shminer.miraheze.org/wiki/Skill-Tree)). Auto-Prestige becomes available at OB 30 ([Prestige](https://shminer.miraheze.org/wiki/Prestige)).
2. **Archaeology.** It restarts at Stage 1 whenever stamina runs out, and has an Ascension hard reset at OB 66 ([Archaeology](https://shminer.miraheze.org/wiki/Archaeology)).
3. **Event prestige,** which stays inside the event ([Events](https://shminer.miraheze.org/wiki/Events)).

No reset layer sits above Prestige. Late-game players say progress becomes "much less about prestige" and more about "archaeology, stars, fishing and statues" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1tb7g5f/putting_down_idle_obelisk_miner_again/)).

**Evidence that it is narrow — what exactly is narrow:**

- **One bottleneck stat.** Every menu, world monument, artifact tier and skill node unlocks at a set Obelisk level. Each Obelisk kill also raises the level cap, which gates the Upgrades ([Obelisk](https://shminer.miraheze.org/wiki/Obelisk), [Prestige](https://shminer.miraheze.org/wiki/Prestige)). The fight is decided by base pickaxe damage against armor alone: crits do not help when base damage is below armor ([Obelisk](https://shminer.miraheze.org/wiki/Obelisk)). A player describes every Obelisk after the first few the same way: "Grind enough Pickage [sic] Damage multipliers and base damage to finally get above the Armor amount" ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1vgbne6/obelisk_armor_is_poorly_designed)). A stuck player lists maxing pickaxe damage in every menu and still being "lost" ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1ybqbfh)).
- **Everything converges on pickaxe damage.** Statues give ×3 or ×4 pickaxe damage ([Construct](https://shminer.miraheze.org/wiki/Construct)). Some Upgrades scale with "Pickaxe Damage Per Card Owned" or "Per Statue Owned" ([Upgrades](https://shminer.miraheze.org/wiki/Upgrades)), and some Challenge rewards with "per Challenge Complete" or "per Skill-Tree Node" ([Challenges](https://shminer.miraheze.org/wiki/Challenges)).
- **Linear unlock order.** The menus open in a fixed sequence: Workshop, Drones, Skill Tree, Challenges, Contracts, Cards, Pets, Fuel, Construct, Stargazing, Archaeology, Fishing, Arcanist ([Obelisk](https://shminer.miraheze.org/wiki/Obelisk)). Worlds 1→4 also open in a fixed order, through monuments ([Construct](https://shminer.miraheze.org/wiki/Construct)).
- **Floor choice collapses.** Late in the game one floor dominates, which makes "90% of floors" pointless to farm ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1yinve4)).

**Evidence of breadth:**

- **Between gates, players spread effort across many menus.** At OB 19 the guide says to focus "less on beating obelisks and more on filling out progress in all the menus" ([Progression Guide](https://shminer.miraheze.org/wiki/Guides/Progression_Guide)). A player calls it "nowhere near linear" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1tb7g5f/putting_down_idle_obelisk_miner_again/)).
- **The breadth is interdependent, not parallel.** Star caps come from the Black Hole, statues, skill nodes, pet quest skins, idols and fish tributes ([Stargazing](https://shminer.miraheze.org/wiki/Stargazing)). Pet level caps come from Challenges, Stargazing, statues, skins and Archaeology ([Pets](https://shminer.miraheze.org/wiki/Pets)).

**Verdict:** the play field is not a single screen and progression is not a single currency. The narrowness lies in one gating stat, one fixed unlock order, and side tracks that never pay off as goals of their own: they are all multipliers back into the Obelisk race. The only alternative long-term goal is the Completion % ([Completion](https://shminer.miraheze.org/wiki/Stats/Completion)).

## Missions, automation, factory elements

- **Missions and quests:**
  - Intro tasks act as the tutorial ([patch notes](https://idleobeliskminer.com/patchnotes/newplayerexperience)).
  - Challenges are fixed lists such as "Craft 10000 Tin Bars" and "Toggle 5 Options", paying coins. The next three challenges are visible in advance ([Challenges](https://shminer.miraheze.org/wiki/Challenges), [patch notes](https://idleobeliskminer.com/patchnotes/newplayerexperience)).
  - Pet quests raise the bonus of a pet's quest skin ([Pets](https://shminer.miraheze.org/wiki/Pets)).
  - Fishing Notices take fish in exchange for tokens ([Fishing](https://shminer.miraheze.org/wiki/Fishing)).
  - Contracts take bars; their difficulty rises with each one completed ([Contracts](https://shminer.miraheze.org/wiki/Contracts)).
  - Each Idol needs a task completed before its bonus turns on ([Archaeology](https://shminer.miraheze.org/wiki/Archaeology)).
  - No standalone achievement screen was found `[unverified]`.
- **Automation unlocks:**
  - Drones ([Drones](https://shminer.miraheze.org/wiki/Drones)) and the Auto-Bomber skill ([Bombs](https://shminer.miraheze.org/wiki/Bombs)).
  - Auto-Prestige at OB 30, which does not run offline ([Skill-Tree](https://shminer.miraheze.org/wiki/Skill-Tree)).
  - Spell auto-cast, auto-repeat for Notice hand-ins ([patch notes](https://idleobeliskminer.com/patchnotes/newplayerexperience)) and bulk Contract auto-complete ([Options](https://shminer.miraheze.org/wiki/Options)).
  - Star auto-catch ([Stargazing](https://shminer.miraheze.org/wiki/Stargazing)) and an event auto-refinery ([wiki main page](https://shminer.miraheze.org/wiki/Main_Page)).
  - A player calls it a "huge lack of automation in upgrade and progression" ([Reddit](https://www.reddit.com/r/incremental_games/comments/19bu2rb/does_obelisk_miner_ever_hit_another_level)).
- **Production chains:** these exist as conversions you trigger from menus, not as a building layout.
  - Ore → bar → upgrades, contracts and statues ([Craft](https://shminer.miraheze.org/wiki/Craft)).
  - Bars from the previous zone plus its veins → research for the next vein type ([Construct](https://shminer.miraheze.org/wiki/Construct)).
  - Coal → fuel → fuelled drone suits ([Drones](https://shminer.miraheze.org/wiki/Drones)).
  - Essence → runes → spells ([Arcanist](https://shminer.miraheze.org/wiki/Arcanist)).
  - Event ores → refinery → event bars ([Events](https://shminer.miraheze.org/wiki/Events)).

## UI structure

- **Navigation:** menus open from a "4 dots" Hub button ([Progression Guide](https://shminer.miraheze.org/wiki/Guides/Progression_Guide), [patch notes](https://idleobeliskminer.com/patchnotes/newplayerexperience)). The wiki's menu index lists 15 permanent menus, 4 per-prestige menus and 4 miscellaneous ones ([wiki main page](https://shminer.miraheze.org/wiki/Main_Page)).
- **Pins:** you can choose 3 menus to stay on the main hotbar ([Pins](https://shminer.miraheze.org/wiki/Pins)). From that page I infer that an unpinned menu takes 2 taps (Hub, then menu) and a pinned one takes 1 `[unverified]`.
- **Main screen:**
  - Elements named in the patch notes: a stat/ore display, a minecart display, a gift button, floor select, and the miner's name at the top ([patch notes](https://idleobeliskminer.com/patchnotes/newplayerexperience)).
  - Store screenshots show two vertical chest meters on the left; floor up/down, Auto and Event buttons on the right; and bomb slots along the bottom. A separate Floor Select screen groups floors by zone, with tabs per world ([Play screenshots](https://play.google.com/store/apps/details?id=com.checkbox.minershminer)).
- **Common actions:**
  - Changing to a star's floor means going to the base screen, opening floor select, finding the star and switching floor ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1yn0u8a/qol_suggestion_click_the_star_in_a_wizard)).
  - Players report that the developer will not add UI elements that jump you to other menus; this comes from the Discord and is `[unverified]` against a primary source ([same thread](https://www.reddit.com/r/IdleObeliskMiner/comments/1yn0u8a/qol_suggestion_click_the_star_in_a_wizard)).
  - The Options menu has 6 tabs and many "hide maxed" toggles ([Options](https://shminer.miraheze.org/wiki/Options)).
- **Fixes in v2.2.50:**
  - Unlocking a menu now plays a fanfare.
  - Yellow dots appear on the Hub and Challenges buttons when a challenge is ready.
  - An Obelisk Unlocks tab was added ([patch notes](https://idleobeliskminer.com/patchnotes/newplayerexperience)).

## What players praise / criticise

**Praise**

- **No ads, fair free-to-play:** "this game has zero ads, and no required purchases" ([Play review, Max Taylor](https://play.google.com/store/apps/details?id=com.checkbox.minershminer)). "You eventually get more gems a day for free than you get by spending 100 dollars" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1tb7g5f/putting_down_idle_obelisk_miner_again/)).
- **Systems that unfold over time:** "slowly introduces more mechanics… variety in the goals" ([Play review](https://play.google.com/store/apps/details?id=com.checkbox.minershminer)). "When they stop it's because you need to switch to making other numbers go up first" ([App Store review, ThatOldMeta](https://apps.apple.com/us/app/idle-obelisk-miner/id6448125670)).
- **Real choices about focus:** "what should I focus first… Lots of unlocked 'menus' provides whole new systems" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1tb7g5f/putting_down_idle_obelisk_miner_again/)). "The implementation of progression is second to none" ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1t6zjzj/is_idle_obelisk_miner_the_pinnacle_of_mobile/)).
- **Instant offline catch-up,** compared with CIFI ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1t6zjzj/is_idle_obelisk_miner_the_pinnacle_of_mobile/)).
- **Constant updates and quality-of-life work** ([Play review](https://play.google.com/store/apps/details?id=com.checkbox.minershminer)). The settings are "very in depth" ([App Store review](https://apps.apple.com/us/app/idle-obelisk-miner/id6448125670)). The reward colour hierarchy is good ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1w3cp7u/uiux_praise_obelisk_miner_mcdonalds)).

**Criticism**

- **Prestige feels flat:** "Prestige feels lackluster… re-grind for all my upgrades" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1tb7g5f/putting_down_idle_obelisk_miner_again/)). "Nothing has felt like a substantial paradigm shift" ([Reddit](https://www.reddit.com/r/incremental_games/comments/19bu2rb/does_obelisk_miner_ever_hit_another_level)).
- **Babysitting:** "the floor system means that I have to babysit the game and jump around floors" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1tb7g5f/putting_down_idle_obelisk_miner_again/)). Bomb combos "only seems doable manually" ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1tnx929/early_game_pre_world_2_grind_too_handson_does_it)).
- **The Obelisk gate:** the armor check is all-or-nothing ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1vgbne6/obelisk_armor_is_poorly_designed)). The 20-minute cooldown "essentially guarantees that I'm gonna put the game down" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1tb7g5f/putting_down_idle_obelisk_miner_again/)).
- **Walls and being lost:** "you hit world 3… a snail on a trail of snails" ([Reddit](https://www.reddit.com/r/incremental_games/comments/1tb7g5f/putting_down_idle_obelisk_miner_again/)). The guide itself calls OB 19 "the first major wall" ([Progression Guide](https://shminer.miraheze.org/wiki/Guides/Progression_Guide)).
- **Discoverability:** there is no tutorial; podcast hosts were confused after 20 minutes ([podcast](https://podscan.fm/podcasts/two-ampamp-a-half-gamers/episodes/one-guy-no-ads-no-tutorial-100kday-the-idle-obelisk-miner-story)). Players don't notice cap increases ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1x6442n/new_player_experience_improvements_menu_unlock)). Late-game screen clutter "looks like vomit" ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1ucqjb2/the_biggest_screen_vomit)).
- **Late-game side menus go quiet:** fishing becomes "a dead menu" and archaeology "a complete afk… snoozefest" ([Reddit](https://www.reddit.com/r/IdleObeliskMiner/comments/1yinve4)). A card tied to a paid bomb blocks free players from reaching 100% ([App Store review](https://apps.apple.com/us/app/idle-obelisk-miner/id6448125670)).

## Sources

- https://idleobeliskminer.com/
- https://idleobeliskminer.com/patchnotes
- https://idleobeliskminer.com/patchnotes/newplayerexperience
- https://play.google.com/store/apps/details?id=com.checkbox.minershminer
- https://play.google.com/pc-store/games/details?id=com.checkbox.minershminer
- https://apps.apple.com/us/app/idle-obelisk-miner/id6448125670
- https://store.steampowered.com/search/?term=idle+obelisk+miner
- https://frozenara.com/idle-obelisk-miner
- https://idledb.com/ios/game/com.checkbox.idleobeliskminer/idle-obelisk-miner
- https://podscan.fm/podcasts/two-ampamp-a-half-gamers/episodes/one-guy-no-ads-no-tutorial-100kday-the-idle-obelisk-miner-story
- https://shminer.miraheze.org/wiki/Main_Page
- https://shminer.miraheze.org/wiki/Obelisk
- https://shminer.miraheze.org/wiki/Prestige
- https://shminer.miraheze.org/wiki/Upgrades
- https://shminer.miraheze.org/wiki/Workshop
- https://shminer.miraheze.org/wiki/Workshop/Costs
- https://shminer.miraheze.org/wiki/Craft
- https://shminer.miraheze.org/wiki/Sell
- https://shminer.miraheze.org/wiki/Ores
- https://shminer.miraheze.org/wiki/Floors
- https://shminer.miraheze.org/wiki/Skill-Tree
- https://shminer.miraheze.org/wiki/Cards
- https://shminer.miraheze.org/wiki/Pets
- https://shminer.miraheze.org/wiki/Drones
- https://shminer.miraheze.org/wiki/Bombs
- https://shminer.miraheze.org/wiki/Offline
- https://shminer.miraheze.org/wiki/Challenges
- https://shminer.miraheze.org/wiki/Contracts
- https://shminer.miraheze.org/wiki/Construct
- https://shminer.miraheze.org/wiki/Veins
- https://shminer.miraheze.org/wiki/Stargazing
- https://shminer.miraheze.org/wiki/Archaeology
- https://shminer.miraheze.org/wiki/Fishing
- https://shminer.miraheze.org/wiki/Arcanist
- https://shminer.miraheze.org/wiki/Events
- https://shminer.miraheze.org/wiki/Store
- https://shminer.miraheze.org/wiki/Founder
- https://shminer.miraheze.org/wiki/Chests
- https://shminer.miraheze.org/wiki/Lootbugs
- https://shminer.miraheze.org/wiki/Stats/Completion
- https://shminer.miraheze.org/wiki/Pins
- https://shminer.miraheze.org/wiki/Options
- https://shminer.miraheze.org/wiki/Obelisk:FAQ
- https://shminer.miraheze.org/wiki/Guides/Progression_Guide
- https://www.reddit.com/r/incremental_games/comments/11qcr8t/obelisk_miner/
- https://www.reddit.com/r/incremental_games/comments/1tb7g5f/putting_down_idle_obelisk_miner_again/
- https://www.reddit.com/r/incremental_games/comments/19bu2rb/does_obelisk_miner_ever_hit_another_level
- https://www.reddit.com/r/IdleObeliskMiner/comments/1tnx929/early_game_pre_world_2_grind_too_handson_does_it
- https://www.reddit.com/r/IdleObeliskMiner/comments/1yinve4
- https://www.reddit.com/r/IdleObeliskMiner/comments/1x6442n/new_player_experience_improvements_menu_unlock
- https://www.reddit.com/r/IdleObeliskMiner/comments/1w3cp7u/uiux_praise_obelisk_miner_mcdonalds
- https://www.reddit.com/r/IdleObeliskMiner/comments/1ucqjb2/the_biggest_screen_vomit
- https://www.reddit.com/r/IdleObeliskMiner/comments/1ybqbfh
- https://www.reddit.com/r/IdleObeliskMiner/comments/1t6zjzj/is_idle_obelisk_miner_the_pinnacle_of_mobile/
- https://www.reddit.com/r/IdleObeliskMiner/comments/1vgbne6/obelisk_armor_is_poorly_designed
- https://www.reddit.com/r/IdleObeliskMiner/comments/1yn0u8a/qol_suggestion_click_the_star_in_a_wizard
