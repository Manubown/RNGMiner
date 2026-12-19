# 02: Save, resume, export and import

**What to build:** The game saves itself in the browser and picks up where it left off when reopened. The player can export the save as text and import it on another device.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] The game saves without the player asking, and reopening it restores what they held
- [ ] After a reload, the next Finds are the same as if the game had never been closed (test: serialise, deserialise, compare the following Digs)
- [ ] A save survives serialise and deserialise unchanged (test)
- [ ] Export gives a text string; importing that string on a fresh game restores the same state
- [ ] The save carries a version number
- [ ] Importing damaged text or an unknown version is refused with a short message and leaves the current game untouched (test)
- [ ] From the first change to the save format onward, a save from every older version still loads (standing rule for later tickets)
