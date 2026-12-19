# Farm RPG: systems, progression and UI research

## Takeaways for our design

- **Farm RPG feels broad because it has many linked progress bars, not many skills.** There are only six skills. Around them sit mastery for each item, friendship for each NPC, a Tower of 350+ floors, uncapped pet levels, building output rates, mining depth and inventory size. All of them feed each other ([Item Mastery](https://farmrpg.com/library.php?id=94), [Tower](https://farmrpg.com/library.php?id=673), [Pet Mechanics](https://farmrpg.com/library.php?id=104), [Locked Locations](https://farmrpg.com/library.php?id=443)). Worth copying: a zone that needs a skill level *and* quest items from other systems.
- **Timers on many schedules mean any session length pays off.** Crops take 1 min to 240 h. The quarry produces every 10 min, the sawmill and pets every hour, the orchard and storehouse once a day, and there are weekly and monthly shops ([Farming](https://farmrpg.com/library.php?id=2), [Quarry](https://farmrpg.com/library.php?id=101), [Orchard](https://farmrpg.com/library.php?id=36), [Reset Checklist](https://farmrpg.com/library.php?id=458)). Copy the timers but limit upkeep: the official checklist already has 22 daily stops.
- **Automation is earned one piece at a time, which suits our factory track.** Players get it through buildings bought with silver and upgraded one output unit at a time, through Craftworks slots bought with gold, through mining Auto-Excavation (AEX) at floor 100, and through Roomba's Nest, which runs on crafted fuel ([Building Upgrades](https://farmrpg.com/library.php?id=29), [Craftworks](https://farmrpg.com/library.php?id=768), [Mining](https://farmrpg.com/library.php?id=1175), [Roomba's Nest](https://farmrpg.com/library.php?id=1216)). Do *not* sell "pet all", "sell all" or "quick craft" buttons as premium perks; players read that as paying around the design ([Steam reviews](https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english)).
- **The per-item inventory cap is the hidden gate on everything.** It grows by only +2 per day, and only if the player clicks "Do some Work" every day ([Inventory Growth](https://farmrpg.com/library.php?id=397)). It is the complaint free players raise most ([Steam reviews](https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english)).
- **UI problems to avoid:** a long scrolling home list, one page per action, confirmation dialogs, a single shared tracker, and help pushed into a 494-article in-game wiki and the fan site buddy.farm. Players wrote userscripts to get navigation and timers ([Library](https://farmrpg.com/library.php), [Farmhand](https://www.reddit.com/r/FarmRPG/comments/1dfcvqm/introducing_farmhand_greasemonkey_script_with/)). Our hub should show what is ready and when, make bulk actions the default, support hotkeys, and show item sources in the game.
- **Help Requests carry the story and hold the game together.** There are 2,600+ written requests from named townsfolk ([buddy.farm](https://buddy.farm/quests/)), and players praise the writing ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/13ewojg/a_brief_reflection_at_2_years/)). Late requests ask for thousands of items and for super-rares with no pity protection ([Steam reviews](https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english)). Add scaling and bad-luck protection.
- **Keep the monetisation goodwill.** The game has no ads, and the premium currency can be earned in play ([Gold Currency](https://farmrpg.com/library.php?id=10)).
- **The late game narrows to one loop:** rope/twine → nets → fish → mastery → Tower ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/13ewojg/a_brief_reflection_at_2_years/)). Plan breadth into our endgame.

## Identity

| Field | Detail |
|---|---|
| Title | Farm RPG ([Steam](https://store.steampowered.com/app/2287550)). The Play listing is titled "Farm RPG: Cozy Farming Game" ([Google Play](https://play.google.com/store/apps/details?id=com.firestream.farmrpg)) |
| Developer | Magic & Wires LLC, developer and publisher ([Steam](https://store.steampowered.com/app/2287550)), based in Huntsville, AL ([Google Play](https://play.google.com/store/apps/details?id=com.firestream.farmrpg)). The developer, "Firestream", also made Titan Conquest ([FAQ](https://farmrpg.com/library.php?id=107)) |
| Platforms | Web, iOS, Android and Steam, with synced progress ([official site](https://farmrpg.com/)). Also runs on Apple-silicon Macs and Vision Pro ([App Store](https://apps.apple.com/us/app/farm-rpg/id1564601242)) and on Windows via Google Play ([Google Play](https://play.google.com/store/apps/details?id=com.firestream.farmrpg)) |
| Release | 12 May 2021 per the official site ([official site](https://farmrpg.com/)); MobyGames says 28 Apr 2021 ([MobyGames](https://www.mobygames.com/game/227378/farm-rpg)). Steam release: 3 Jun 2026 ([Steam](https://store.steampowered.com/app/2287550)) |
| Monetisation | Free to play, no ads ([official site](https://farmrpg.com/)). Gold is sold through iOS, Android and PayPal ([Get Gold](https://farmrpg.com/gold.php)) and also earned from achievements, mastery, quests and the Tower. A $5 Starter Pack is sold monthly ([Gold Currency](https://farmrpg.com/library.php?id=10)). Patreon gives beta/alpha access, gold, free perk resets and a bigger mailbox ([Get Gold](https://farmrpg.com/gold.php)): ×2–×5 mailbox size ([Mailbox](https://farmrpg.com/library.php?id=438)) and +1–4 Craftworks slots ([Craftworks](https://farmrpg.com/library.php?id=768)). The developer on pay-to-win: "Somewhat, but since the game isn't competitive…" ([Gold Currency](https://farmrpg.com/library.php?id=10)) |
| Tech | "Mostly menu-based for fast performance; Low data usage" ([Google Play](https://play.google.com/store/apps/details?id=com.firestream.farmrpg)). The iOS app is 16.1 MB and supports VoiceOver ([App Store](https://apps.apple.com/us/app/farm-rpg/id1564601242)). The tech stack is not stated; the apps probably wrap the web client `[unverified]` |
| Ratings | Steam: 90% of 592 positive ([Steam](https://store.steampowered.com/app/2287550)). iOS: 4.9 from 13K ([App Store](https://apps.apple.com/us/app/farm-rpg/id1564601242)). Play: 4.8 from 24.4K, 500K+ installs ([Google Play](https://play.google.com/store/apps/details?id=com.firestream.farmrpg)) |

## Core loop

The official [Overview](https://farmrpg.com/library.php?id=141) describes the loop:
1. Keep crops planted.
2. Spend all your stamina exploring, then let it regenerate.
3. Fish and craft in between.
4. Complete every Help Request.
5. Sell, and put the silver into buildings.

| Mode | What | Limits |
|---|---|---|
| Active | Manual fishing: tap the shadow, then time a tap on a moving dot ([Fishing](https://farmrpg.com/library.php?id=3)). Exploring: one "Continue" per stamina spend ([Exploring](https://farmrpg.com/library.php?id=6)). Mining: a Battleship-style grid ([Mining](https://farmrpg.com/library.php?id=1175)). Cooking: stir, taste and season windows ([Cooking](https://farmrpg.com/library.php?id=849)) | Bait per cast; one pickaxe per tile |
| Timered | Crops take 1 min to 240 h and never die ([Farming](https://farmrpg.com/library.php?id=2)). Meals take 10 min to 24 h. Buildings produce every 10 min, hourly or daily ([Building Upgrades](https://farmrpg.com/library.php?id=29)) | Crops must be harvested by hand ([Farming](https://farmrpg.com/library.php?id=2)) |
| Idle / offline | Craftworks runs offline ([Craftworks](https://farmrpg.com/library.php?id=768)). AEX runs every 10 min. Pets bring items hourly ([Pet Mechanics](https://farmrpg.com/library.php?id=104)). Expeditions cost 1 gold per hour per zone ([Exploring](https://farmrpg.com/library.php?id=6)) | Pets stop after 48 h offline and cap at your inventory limit. Craftworks pauses at the cap |
| Stamina | Only exploring uses stamina. It regenerates 20 per 10 min (40 with a perk). Apples give +15, orange juice +100, Farm Pond fish +5 each ([Exploring](https://farmrpg.com/library.php?id=6)) | Steam advertises "No energy system limiting your playtime" ([Steam](https://store.steampowered.com/app/2287550)) |
| Daily reset | 9 basic and 13 advanced daily tasks, plus 12 monthly ones ([Reset Checklist](https://farmrpg.com/library.php?id=458)) | – |

## Systems inventory

AK (Ascension Knowledge) is the currency for climbing the Tower. PHR are Personal Help Requests.

| System | What it does | Unlock | Consumes → produces | Feeds |
|---|---|---|---|---|
| Farming ([lib](https://farmrpg.com/library.php?id=2)) | 24 crops. Buildings and crop rows give 1 XP per silver spent | Start | seeds, silver → crops, XP | quests, mills, cooking |
| Fishing ([lib](https://farmrpg.com/library.php?id=3)) | Timing mini-game. Nets catch 10–15 at once; Large Nets catch in bulk. 12 zones | Start; later zones need a level and a quest item ([Unlocks](https://farmrpg.com/library.php?id=524)) | bait/nets → fish, rare items, stamina | quests, silver, exploring |
| Exploring ([lib](https://farmrpg.com/library.php?id=6)) | Spends stamina per action; drinks multiply it. 13 zones | Start | stamina, juices → materials, Runestones, Super Rares | crafting, quests |
| Crafting / Workshop ([Craftworks](https://farmrpg.com/library.php?id=768)) | Recipes. Craftworks auto-crafts; it counts toward mastery but gives no XP | Workshop 1,500 silver ([upgrades](https://farmrpg.com/library.php?id=29)). Craftworks: Crafting 30 + 100 gold | materials → goods | quests, nets, drinks |
| Cooking ([lib](https://farmrpg.com/library.php?id=849)) | Ovens make meals that give timed buffs | Farming 75 + Crafting 75; Kitchen 500M silver; each oven 1B | crops, coal, pots → meals | all skills |
| Mining ([lib](https://farmrpg.com/library.php?id=1175)) | Grids with no floor limit, in 6 zones. Out of beta Aug 2026 ([changelog](https://farmrpg.com/changelog.php?id=666)) | Farming 40 + quest | pickaxes → ores, fossils | ~40 crafts, quests |
| Skills & perk points ([lib](https://farmrpg.com/library.php?id=347)) | 6 skills to level 99. +1 point per level. Rewards every 10 levels ([Skill Rewards](https://farmrpg.com/library.php?id=813)) | – | XP → points, bundles, 100 AK at 99 | perks, Tower |
| Help Requests ([buddy.farm](https://buddy.farm/quests/)) | Written, skill-gated, chained requests. PHR: 3 random per day ([PHR](https://farmrpg.com/library.php?id=740)) | Skill levels; PHR at Farming 60 | items/silver → silver, gold, zone keys | everything |
| Friendship ([lib](https://farmrpg.com/library.php?id=829)) | Gift items to each NPC, levels 1–99. Rewards every 10 levels | Start | gifts → recipes, quests | cooking, zones |
| Pets ([shop](https://farmrpg.com/library.php?id=840)) | Cost 10K–10B silver. Fetch items hourly. Each level costs ×10 the last ([mechanics](https://farmrpg.com/library.php?id=104)) | Silver | silver → zone items | crafting, quests |
| Livestock ([FAQ](https://farmrpg.com/library.php?id=107)) | Pet or feed daily to level up. Up to 250 of each kind | Coop at Farming 5, Pasture at 15, Pig Pen at 70 ([upgrades](https://farmrpg.com/library.php?id=29)) | care → eggs, milk, bacon | quests, cooking |
| Passive buildings ([upgrades](https://farmrpg.com/library.php?id=29)) | Sawmill hourly ([Sawmill](https://farmrpg.com/library.php?id=38)). Quarry every 10 min plus coal hourly. Steelworks hourly ([Steelworks](https://farmrpg.com/library.php?id=728)). Orchard daily. Also Ironworks, Hay Field and Wine Cellar. Feed, Flour and Sugar mills convert inputs | Skill level + 1K–500M silver | silver per output unit → raw materials | crafting, cooking |
| Storehouse ([lib](https://farmrpg.com/library.php?id=397)) | Cap per item. +2/day by clicking; +50 per gold upgrade | Farming 20 + 3M silver | silver/gold → capacity | every stockpile |
| Perks ([lib](https://farmrpg.com/library.php?id=96)) | Skill perks (can be reset) and gold-only Farm Supply perks, including QoL buttons | points / gold | – | all |
| Item Mastery ([lib](https://farmrpg.com/library.php?id=94)) | Count of each item, in tiers from 10 to 1M | Automatic | counts → silver, gold, points, AK | Tower |
| Tower ([lib](https://farmrpg.com/library.php?id=673)) | Each floor costs silver + 100 AK. 350+ floors. An artifact every 10 floors. +5M silver/day per floor | All four core skills at 90, the "A Towering Investment" (ATI) questline, and one skill at 99 | silver, AK, masteries → perks | economy |
| Trading ([Town](https://farmrpg.com/library.php?id=4)) | Market, mailbox, trade chat, Flea Market (gold), steak market, Exchange Center | Mail at Farming 10 ([FAQ](https://farmrpg.com/library.php?id=107)) | items ↔ silver | shortcuts |
| Community ([Community Center](https://farmrpg.com/library.php?id=333)) | Chat channels. A shared daily donation goal; every donor gets the full reward | Chat at Farming 5; Community Center at 10 ([Unlocks](https://farmrpg.com/library.php?id=524)) | items → shared rewards | – |
| Dailies ([Chores](https://farmrpg.com/library.php?id=500)) | 5 chores → Ancient Coins, monthly rewards, AK. Also Wishing Well, Vault, Wheel, Temple | Farming 20–50 | actions → coins | shops, Tower |
| Events ([changelog](https://farmrpg.com/changelog.php)) | Monthly content. Seasonal XP, friendship and mastery boosts | – | – | collections |
| Roomba's Nest ([lib](https://farmrpg.com/library.php?id=1216)) | Does daily petting, feeding and storehouse work for you | Farming 90 + friendship 40 + 250M silver | engines, batteries, corn oil → chores | livestock |

## Progression shape

| Track | Range | Mandatory? |
|---|---|---|
| Farming, Fishing, Crafting, Exploring | 1–99 each | Yes: all four at 90 unlock the Tower ([Tower](https://farmrpg.com/library.php?id=673)) |
| Cooking, Mining | 1–99 | Optional (buffs, crafts, quests) |
| Help Requests | 2,618 listed ([buddy.farm](https://buddy.farm/quests/)) | Main and event quests cannot be hidden; others can ([Tips](https://farmrpg.com/library.php?id=797)) |
| PHR count | Milestones up to 2,000 ([PHR](https://farmrpg.com/library.php?id=740)) | Optional |
| Item Mastery | Per item, 5 tiers | Tower floors 100+ need Mega Masteries, the 1M tier ([Tower](https://farmrpg.com/library.php?id=673)) |
| Tower | 350+ floors | Endgame spine |
| Friendship | Per NPC, 1–99; 2B XP to reach 99 ([Friendship](https://farmrpg.com/library.php?id=829)) | Partly: gates recipes, Roomba and one zone ([Locked Locations](https://farmrpg.com/library.php?id=443)) |
| Pets | No known level cap | Partly: Pirate's Cove needs level-6 pets ([Locked Locations](https://farmrpg.com/library.php?id=443)) |
| Building rates, orchard, livestock levels | Per building | Economy |
| Inventory cap | +2 to +24 per day ([Inventory Growth](https://farmrpg.com/library.php?id=397)) | Effectively yes |
| Mining depth | Per zone, unbounded ([Mining](https://farmrpg.com/library.php?id=1175)) | Optional |
| Collections, merit badges | Each badge is worth 300 AK ([AK](https://farmrpg.com/library.php?id=657)) | Optional; they feed AK |

**How the tracks lock together:**
- AK comes from chores, mastery, merit badges and skills at 99 ([AK](https://farmrpg.com/library.php?id=657)).
- Perk points come from skill levels and from mastery ([Perk Points](https://farmrpg.com/library.php?id=347)).
- Zones need a skill level plus items from other systems. Pirate's Cove, for example, needs pets and Exchange Center items ([Locked Locations](https://farmrpg.com/library.php?id=443)).
- Cooking needs two skills, a zone that supplies pots, and recipes earned through friendship ([Cooking](https://farmrpg.com/library.php?id=849)).

**Why it feels broad:**
- Every item has a bar to fill, and so does every NPC.
- There are four currencies: silver, gold, AK and Ancient Coins.
- Something is always ready to collect.
- When one track stalls, the others keep moving.

One player: "at any moment where you think you are reaching a boring part of skill grinding, a new quest is added" ([App Store](https://apps.apple.com/us/app/farm-rpg/id1564601242)).

## Missions, automation, factory elements

**Help Requests**
- Each request comes from a named townsperson and has a skill gate, flavour text and a "Next" link. For example, A Towering Investment I asks for 2,147,483,647 silver ([buddy.farm](https://buddy.farm/q/a-towering-investment-i/)).
- Rewards are silver, gold, rare items and new areas. Finishing a request unlocks more ([Overview](https://farmrpg.com/library.php?id=141)).
- PHR scale to the player and are limited to 3 at a time. Each can ask for up to 250 of an item. They can be skipped with Peach Juice, or a new set can be bought for 5 gold ([PHR](https://farmrpg.com/library.php?id=740)).
- The Library repeatedly tells players to "read the quest", because the hints are in the quest text ([Read The Quest](https://farmrpg.com/library.php?id=152)).

**Automation**
- Earned with silver: buildings and their rate upgrades.
- Earned with gold: Craftworks slots (100 gold, then +50 more for each further slot), expeditions, and bulk-action perks.
- Earned through progress: AEX and Roomba.
- Still manual by rule: community scripts must keep "one human action = one game action" ([Farmhand](https://www.reddit.com/r/FarmRPG/comments/1dfcvqm/introducing_farmhand_greasemonkey_script_with/)).
- Short crops still need a check-in every 1–3 min ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/13ewojg/a_brief_reflection_at_2_years/)).

**Production chains**

| Chain | Source |
|---|---|
| Orchard fruit → Workshop drinks → exploring stamina and items | [Orchard](https://farmrpg.com/library.php?id=36), [Exploring](https://farmrpg.com/library.php?id=6) |
| Forest → Sawmill wood and boards; pine trees → pine boards at 1 per min | [Sawmill](https://farmrpg.com/library.php?id=38) |
| 25 Fishing Nets → 1 Large Net → bulk fish → silver and mastery | [Fishing](https://farmrpg.com/library.php?id=3) |
| Crops → Feed Mill → pigs → bacon and truffles | [FAQ](https://farmrpg.com/library.php?id=107), [Gold Perk Suggestions](https://farmrpg.com/library.php?id=203) |
| Quarry coal + crops + flour → meals | [Quarry](https://farmrpg.com/library.php?id=101), [Cooking](https://farmrpg.com/library.php?id=849) |
| Corn oil, potato batteries, engines → Roomba energy | [Roomba's Nest](https://farmrpg.com/library.php?id=1216) |

## UI structure

**Navigation model**
- Every action has its own page, reached from the Home menu: "Explore the Area", "Go Fishing", "Go Mining" ([Exploring](https://farmrpg.com/library.php?id=6), [Fishing](https://farmrpg.com/library.php?id=3), [Mining](https://farmrpg.com/library.php?id=1175)). Home is a long scrolling list: players mention "years of going home and scrolling" ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/1lelt4e/i_love_this_menu/)).
- Home holds skills, with mastery progress, perks and chores beneath them ([Daily Chores](https://farmrpg.com/library.php?id=500)). It also holds the open help requests ([Gold Currency](https://farmrpg.com/library.php?id=10)), the latest update and community links. Sections became collapsible in Nov 2026 ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/1xuvvqt/november_12th_2026_update/)).
- A bottom bar holds Home, Meals and Chat. A side menu is available on most pages. Long-pressing Home opens a quick menu, on mobile only ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/1lelt4e/i_love_this_menu/)).
- The Town has 6 districts and about 25 venues ([The Town](https://farmrpg.com/library.php?id=4)).

**Common loops.** Tap counts are inferred from the Library's path descriptions, not measured in the game `[unverified]`.

| Loop | Path | Friction |
|---|---|---|
| Explore | Home → Explore the Area → zone → "Continue" | 1 tap per explore. Cider reduces taps, and so does holding the button ([Tips](https://farmrpg.com/library.php?id=797)) |
| Fish | Home → Go Fishing → zone → tap shadow → tap dot | At least 2 taps per fish ([Fishing](https://farmrpg.com/library.php?id=3)) |
| Inventory growth | My Farm → Storehouse → "Do some Work" | Every day ([Inventory Growth](https://farmrpg.com/library.php?id=397)) |
| Livestock | Pet each animal one by one | The "all" buttons are gold perks ([Gold Perk Suggestions](https://farmrpg.com/library.php?id=203)) |
| Cooking | Stir, taste and season each oven, on 15/20/30-min timers | The "all ovens" buttons cost 50–100 gold ([Cooking](https://farmrpg.com/library.php?id=849)) |

**Weak spots**

| Weakness | Evidence |
|---|---|
| Confirmation dialogs, no keyboard support | "everything has a confirmation window… you can't just press Y or enter" ([Steam](https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english)). The perk that removes them, "Yes I'm Sure", is "now free" ([Gold Perk Suggestions](https://farmrpg.com/library.php?id=203)) |
| Bulk and QoL actions behind gold | Quick Craft and Quick Sell cost 125 gold each, Quick Meals 250. A player guide in the Library: "Petting each livestock individually is how you lose your mind" ([Gold Perk Suggestions](https://farmrpg.com/library.php?id=203)) |
| Information scattered and outsourced | "READ THE LIBRARY" ([Overview](https://farmrpg.com/library.php?id=141)), which has 494 articles ([Library](https://farmrpg.com/library.php)). Item locations are handed off to buddy.farm ([FAQ](https://farmrpg.com/library.php?id=107)) |
| Tracking | One tracker is shared by quests and masteries. The Track button sat where Complete & Collect sits, so a misclick wiped the tracker; a confirmation was added in Oct 2026 ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/1x8q0jg/could_we_please_make_it_so_that_buttons_for_track/)). The quest overlay "eats up so much space" ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/1n66pe6/tips_for_managing_large_quests/)) |
| Quick menu not customisable | "Half of these options are useless for most players" ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/1lelt4e/i_love_this_menu/)) |
| Timers not surfaced | Players built custom navigation, meal timers and crop alerts ([Farmhand](https://www.reddit.com/r/FarmRPG/comments/1dfcvqm/introducing_farmhand_greasemonkey_script_with/)). A PC player built an always-on-top browser for crops ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/1s92s47/i_built_a_lightweight_browser_for_farmrpg/)). Harvest notifications only reached beta in Dec 2026 ([changelog](https://farmrpg.com/changelog.php?id=683)) |

**What works:**
- It is fast and works with screen readers ([App Store](https://apps.apple.com/us/app/farm-rpg/id1564601242)).
- One veteran called the UI "terrific" ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/13ewojg/a_brief_reflection_at_2_years/)).
- The developer has said: "We are working on more and more ways to streamline certain things, reduce clicks and check ins" ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/13ewojg/a_brief_reflection_at_2_years/)).
- Recent changes added progress bars on locked zones and arrows to move between a quest's items ([changelog](https://farmrpg.com/changelog.php?id=683)).

## What players praise / criticise

**Praise**
- "this game gives you a ridiculous amount of the in-game currency (gold) just by doing quests" ([App Store](https://apps.apple.com/us/app/farm-rpg/id1564601242))
- "easier to connect with other players than other games of this type" ([Google Play](https://play.google.com/store/apps/details?id=com.firestream.farmrpg))
- "I really love the storytelling in the help requests" ([r/FarmRPG](https://www.reddit.com/r/FarmRPG/comments/13ewojg/a_brief_reflection_at_2_years/))
- "spend 5 minutes doing daily tasks or grind for hours" ([Steam](https://steamcommunity.com/app/2287550/positivereviews/?browsefilter=toprated&filterLanguage=english))
- "developer updates, which happen 1 to 2 times per week" ([App Store](https://apps.apple.com/us/app/farm-rpg/id1564601242))

**Criticism**
- "needing to constantly click can quickly become (literally) painful" ([Steam](https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english))
- "you only start with 200 inventory slots… [the storehouse] only gives +2 a day" ([Steam](https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english))
- One player took 226,000 explorations to find their first model ship, against a stated average of 57,103, and asked for "a mercy system" ([Steam](https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english))
- "quests start requesting ridiculous numbers of items, many rare" ([Steam](https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english))
- "you have to pay to circumvent dated design choices"; the same review mentions a tiny mailbox and lag ([Steam](https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english))
- Several negative Steam reviews describe heavy-handed chat moderation ([Steam](https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english))

## Sources

- https://farmrpg.com/
- https://farmrpg.com/gold.php
- https://farmrpg.com/changelog.php
- https://farmrpg.com/changelog.php?id=666
- https://farmrpg.com/changelog.php?id=683
- https://farmrpg.com/library.php
- Library articles: [2](https://farmrpg.com/library.php?id=2), [3](https://farmrpg.com/library.php?id=3), [4](https://farmrpg.com/library.php?id=4), [6](https://farmrpg.com/library.php?id=6), [10](https://farmrpg.com/library.php?id=10), [29](https://farmrpg.com/library.php?id=29), [36](https://farmrpg.com/library.php?id=36), [38](https://farmrpg.com/library.php?id=38), [94](https://farmrpg.com/library.php?id=94), [96](https://farmrpg.com/library.php?id=96), [101](https://farmrpg.com/library.php?id=101), [104](https://farmrpg.com/library.php?id=104), [107](https://farmrpg.com/library.php?id=107), [141](https://farmrpg.com/library.php?id=141), [152](https://farmrpg.com/library.php?id=152), [203](https://farmrpg.com/library.php?id=203), [333](https://farmrpg.com/library.php?id=333), [347](https://farmrpg.com/library.php?id=347), [397](https://farmrpg.com/library.php?id=397), [438](https://farmrpg.com/library.php?id=438), [443](https://farmrpg.com/library.php?id=443), [458](https://farmrpg.com/library.php?id=458), [500](https://farmrpg.com/library.php?id=500), [524](https://farmrpg.com/library.php?id=524), [657](https://farmrpg.com/library.php?id=657), [673](https://farmrpg.com/library.php?id=673), [728](https://farmrpg.com/library.php?id=728), [740](https://farmrpg.com/library.php?id=740), [768](https://farmrpg.com/library.php?id=768), [797](https://farmrpg.com/library.php?id=797), [813](https://farmrpg.com/library.php?id=813), [829](https://farmrpg.com/library.php?id=829), [840](https://farmrpg.com/library.php?id=840), [849](https://farmrpg.com/library.php?id=849), [1175](https://farmrpg.com/library.php?id=1175), [1216](https://farmrpg.com/library.php?id=1216)
- https://store.steampowered.com/app/2287550
- https://steamcommunity.com/app/2287550/negativereviews/?browsefilter=toprated&filterLanguage=english
- https://steamcommunity.com/app/2287550/positivereviews/?browsefilter=toprated&filterLanguage=english
- https://play.google.com/store/apps/details?id=com.firestream.farmrpg
- https://apps.apple.com/us/app/farm-rpg/id1564601242
- https://www.mobygames.com/game/227378/farm-rpg
- https://buddy.farm/quests/
- https://buddy.farm/q/a-towering-investment-i/
- https://www.reddit.com/r/FarmRPG/comments/1lelt4e/i_love_this_menu/
- https://www.reddit.com/r/FarmRPG/comments/1x8q0jg/could_we_please_make_it_so_that_buttons_for_track/
- https://www.reddit.com/r/FarmRPG/comments/1dfcvqm/introducing_farmhand_greasemonkey_script_with/
- https://www.reddit.com/r/FarmRPG/comments/1s92s47/i_built_a_lightweight_browser_for_farmrpg/
- https://www.reddit.com/r/FarmRPG/comments/1xuvvqt/november_12th_2026_update/
- https://www.reddit.com/r/FarmRPG/comments/1n66pe6/tips_for_managing_large_quests/
- https://www.reddit.com/r/FarmRPG/comments/13ewojg/a_brief_reflection_at_2_years/
