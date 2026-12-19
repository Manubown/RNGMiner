# 18: Public build

**What to build:** The game is live at a public URL, served by GitHub Pages from the public repo, and republished automatically when `main` changes.

**Blocked by:** 16

**Status:** ready-for-agent

- [ ] Pushing to `main` builds the game and publishes it to GitHub Pages
- [ ] Nothing is published unless `npm run check` passes
- [ ] The public URL loads and plays on a phone and on a desktop browser
- [ ] The game works from the Pages sub-path, not only from a site root
- [ ] A save made before a new publish still loads after it
- [ ] The public URL is in the repo's description and in `AGENTS.md`
