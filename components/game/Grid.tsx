import { useMemo } from "react";
import { Player } from "@/components/game/Player";
import type { MapEntity, Position, TileCode } from "@/types/game";

interface GridProps {
  tiles: TileCode[][];
  entities: MapEntity[];
  playerPosition: Position;
  gateUnlocked: boolean;
  collectedSkillIds: string[];
  clearedBossIds: string[];
}

const MARKERS: Record<MapEntity["type"], string> = {
  project: "PRJ",
  skill: "SKL",
  boss: "BOS"
};

const positionKey = (x: number, y: number) => `${x},${y}`;

function getTileClass(tile: TileCode, gateUnlocked: boolean): string {
  if (tile === "W") {
    return "tile-wall";
  }
  if (tile === "G") {
    return gateUnlocked ? "tile-gate-open" : "tile-gate-locked";
  }
  return "tile-floor";
}

export function Grid({
  tiles,
  entities,
  playerPosition,
  gateUnlocked,
  collectedSkillIds,
  clearedBossIds
}: GridProps) {
  const entityLookup = useMemo(
    () =>
      new Map(
        entities.map((entity) => [positionKey(entity.x, entity.y), entity] as const)
      ),
    [entities]
  );

  const width = tiles[0]?.length ?? 0;

  return (
    <div
      className="game-grid"
      style={{ gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))` }}
      role="grid"
      aria-label="Arcade Resume map"
    >
      {tiles.map((row, y) =>
        row.map((tile, x) => {
          const isPlayerHere = playerPosition.x === x && playerPosition.y === y;
          const entity = entityLookup.get(positionKey(x, y));
          const classes = ["tile", getTileClass(tile, gateUnlocked)];

          let marker: string | undefined;
          if (entity) {
            classes.push(`entity-${entity.type}`);

            const wasCleared =
              (entity.type === "skill" &&
                collectedSkillIds.includes(entity.contentId)) ||
              (entity.type === "boss" && clearedBossIds.includes(entity.contentId));

            if (wasCleared) {
              classes.push("entity-cleared");
            }

            marker = wasCleared ? "CLR" : MARKERS[entity.type];
          }

          return (
            <div
              key={`${x}-${y}`}
              className={classes.join(" ")}
              data-marker={marker}
              role="gridcell"
            >
              {isPlayerHere ? <Player /> : null}
            </div>
          );
        })
      )}
    </div>
  );
}
