# RNGMiner
An idle-first incremental mining game for the browser. The plan lives in `.scratch/first-release/`.

## Commands

- `npm run dev`: run the game locally.
- `npm run check`: typecheck, then run the tests. Run this before calling work done.
- `npm run build`: production build.

## Layout

- `src/core`: every game rule. It must not import React, zustand or the DOM, read the clock, or call `Math.random` (see `docs/adr/0001-framework-free-deterministic-core.md`). `tsconfig.core.json` typechecks it without the DOM library.
- `src/ui`: React panels and the store.
- `src/scenes`: Canvas 2D drawing, one Scene per Track.

Tests live beside the code as `*.test.ts` and attach only to the core's public interface. A test that measures wall-clock time is named `*.timing.test.ts`; those run on their own after the rest, so nothing competes with them.

## Agent skills

### Issue tracker

Issues and specs live as local markdown under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage roles, recorded as a `Status:` line in each issue file. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` at the repo root, ADRs in `docs/adr/`. See `docs/agents/domain.md`.
