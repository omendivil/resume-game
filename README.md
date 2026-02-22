# Arcade Resume (Next.js + TypeScript + Tailwind)

Arcade-style resume game inspired by the campy action vibe of *Zombies Ate My Neighbors*.

## Run locally

```bash
npm install
npm run dev
```

Open:

- [http://localhost:3000/game](http://localhost:3000/game)

## Gameplay

- Move with `WASD` or arrow keys.
- Step on entity tiles to open encounter modals:
  - `PRJ`: project portal
  - `SKL`: skill pickup
  - `BOS`: boss portal
- HUD tracks HP, XP, level, and collected skills.
- Gate progression: collect at least 2 skills to unlock the locked gate tile.

## Content editing

All editable game content lives in `/content`:

- `/content/map.json`
- `/content/projects.json`
- `/content/skills.json`
- `/content/bosses.json`

### Map format (`/content/map.json`)

- `tiles`: 2D grid using tile codes:
  - `W` = wall
  - `.` = walkable floor
  - `S` = start tile
  - `G` = gated tile
- `entities`: each entry contains `type`, `x`, `y`, and `contentId`.
- `gate.requiredSkills`: number of collected skills needed to open the gate.

## Project structure

- `/app/game/page.tsx`: game route entry
- `/components/game/Grid.tsx`: DOM tile grid renderer
- `/components/game/Player.tsx`: player sprite
- `/components/game/HUD.tsx`: health/xp/level/inventory UI
- `/components/game/GameModal.tsx`: project/skill/boss modal renderer
- `/components/game/GameClient.tsx`: movement, progression, encounters
- `/lib/content-loader.ts`: JSON content loader
- `/types/game.ts`: shared game types
