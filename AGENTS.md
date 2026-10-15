# AGENTS

## Scope

- This workspace is split across two active codebases:
  - [frontend](frontend): React app served by Vite.
  - [game_module](game_module): Phaser client plus the online match server.
- Do not assume root-level npm or composer commands exist for the active task. Run commands in the owning package.
- [README.md](README.md) is the main project overview. Link to it instead of duplicating setup steps.

## Working Areas

- Frontend UI, auth flow, translations, and page routing live under [frontend/src](frontend/src).
- Game runtime, Phaser scenes, shared simulation code, and the match server live under [game_module/src](game_module/src).
- When a file mostly forwards or wires behavior, step to the code that computes or mutates state before editing.

## Commands

- Frontend:
  - `cd frontend && npm ci`
  - `cd frontend && npm run dev`
  - `cd frontend && npm run build`
  - `cd frontend && npm run lint`
- Game module:
  - `cd game_module && npm ci`
  - `cd game_module && npm run dev`
  - `cd game_module && npm run build`
  - `cd game_module && npm run server`
- Prefer the narrowest package-local validation after each edit.

## Validation

- Frontend changes: start with `cd frontend && npm run build`; use `npm run lint` when the touched files are covered by ESLint.
- Game module changes: start with `cd game_module && npm run build`.
- When changing the online server code in [game_module/src/game_server](game_module/src/game_server), also verify `cd game_module && npm run server` still starts cleanly if the change touches startup or networking.

## Project Pitfalls

- The frontend and Phaser client are separate Vite apps. Keep their commands and dependencies isolated.
- The Play page depends on the game client port. If `game_module` moves from `8080` to `8081`, update `VITE_GAME_PORT` in the frontend env and restart the frontend dev server. See [README.md](README.md).
- Prior session history for this repo is limited in the indexed store. Do not claim continuity you cannot verify from code, docs, or session history.
- Common frontend breakages in past chats were local, not architectural: missing router imports, route mismatches, missing translation keys, and malformed JSX return blocks. When a page fails, check those before widening scope.
- The root README references a broader Laravel-backed stack, but the checked-in workspace currently exposed here is centered on [frontend](frontend) and [game_module](game_module). Verify the relevant files exist before assuming backend paths or commands.

## Editing Conventions

- Keep changes minimal and package-local.
- Preserve existing indentation and style in the touched area.
- For frontend page issues, inspect the local dependency chain in this order when relevant: page component, router usage, route definitions, translation keys, API call site.
- Prefer linking to existing docs over copying them into responses or instructions.
