# 08: First Automation and offline progress

**What to build:** A milestone unlocks auto-dig, and the player builds it from Parts. From then on Mining Digs by itself, in any Scene and while the game is closed. Automated output piles up to a storage cap. When the player comes back, the game shows what happened while they were away. With this ticket the first playable game is complete.

**Blocked by:** 02, 07

**Status:** ready-for-agent

- [ ] A Story Mission unlocks auto-dig; it is then built with Parts
- [ ] Once built, Mining Digs on its own whichever Scene is in view (test)
- [ ] Automated Digs roll Finds, count toward bad-luck protection and give Mining experience exactly as hand Digs do (test)
- [ ] Closing the game and reopening it later gives the same state as leaving it open for that time (test)
- [ ] Automated output of a resource stops at its storage cap (test), and the cap is shown next to the amount
- [ ] On return, a short summary shows what was gained while away, including any rare Find
- [ ] Advancing by twelve hours finishes in well under a second (test)
- [ ] A scripted player starting a new game can build auto-dig within ten minutes of play (test)
- [ ] Automation cannot be obtained in any way except unlocking and building it
