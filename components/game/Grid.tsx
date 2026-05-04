import { useMemo } from "react";
import { Player, type PlayerDirection } from "@/components/game/Player";
import type { MapEntity, Position, RoomZone, TileCode } from "@/types/game";

interface GridProps {
  tiles: TileCode[][];
  entities: MapEntity[];
  rooms: RoomZone[];
  tileSize: number;
  cameraOffset: { x: number; y: number };
  playerPosition: Position;
  playerDirection: PlayerDirection;
  playerWalkFrame: 0 | 1;
  playerIsWalking: boolean;
  gateUnlocked: boolean;
  collectedSkillIds: string[];
  clearedBossIds: string[];
}

const MARKERS: Record<MapEntity["type"], string> = {
  project: "◉",
  skill: "✦",
  boss: "☠"
};

const positionKey = (x: number, y: number) => `${x},${y}`;

function isInRoom(room: RoomZone, x: number, y: number): boolean {
  return (
    x >= room.x &&
    x < room.x + room.width &&
    y >= room.y &&
    y < room.y + room.height
  );
}

function shouldRenderRoof(room: RoomZone, x: number, y: number): boolean {
  const revealRows = room.roofRevealRows ?? 1;
  const roofBottomY = room.y + room.height - revealRows;
  return y < roofBottomY;
}

function getTileClass(tile: TileCode, gateUnlocked: boolean): string {
  if (tile === "W") {
    return "tile-wall";
  }
  if (tile === "B") {
    return "tile-building-wall";
  }
  if (tile === "I") {
    return "tile-interior-floor";
  }
  if (tile === "D") {
    return "tile-door";
  }
  if (tile === "P") {
    return "tile-path";
  }
  if (tile === "G") {
    return gateUnlocked ? "tile-gate-open" : "tile-gate-locked";
  }
  return "tile-floor";
}

export function Grid({
  tiles,
  entities,
  rooms,
  tileSize,
  cameraOffset,
  playerPosition,
  playerDirection,
  playerWalkFrame,
  playerIsWalking,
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

  const activeRoomId = useMemo(() => {
    const activeRoom = rooms.find((room) =>
      isInRoom(room, playerPosition.x, playerPosition.y)
    );
    return activeRoom?.id ?? null;
  }, [playerPosition.x, playerPosition.y, rooms]);

  const width = tiles[0]?.length ?? 0;
  const height = tiles.length;
  const worldWidth = width * tileSize;
  const worldHeight = height * tileSize;

  return (
    <div
      className="world-layer"
      style={{
        width: worldWidth,
        height: worldHeight,
        transform: `translate3d(${-cameraOffset.x}px, ${-cameraOffset.y}px, 0)`
      }}
    >
      <div
      className="world-grid"
      style={{
        gridTemplateColumns: `repeat(${width}, ${tileSize}px)`,
        gridTemplateRows: `repeat(${height}, ${tileSize}px)`
      }}
      role="grid"
      aria-label="Arcade Resume map"
    >
      {tiles.map((row, y) =>
        row.map((tile, x) => {
          const isPlayerHere = playerPosition.x === x && playerPosition.y === y;
          const roomAtTile = rooms.find((room) => isInRoom(room, x, y));
          const roofVisible =
            Boolean(roomAtTile) &&
            roomAtTile.id !== activeRoomId &&
            shouldRenderRoof(roomAtTile, x, y) &&
            tile !== "D";

          const classes = ["tile", getTileClass(tile, gateUnlocked)];
          if (roofVisible) {
            classes.push("tile-room-roof");
          }

          let marker: string | undefined;

          if (!roofVisible) {
            const entity = entityLookup.get(positionKey(x, y));
            if (entity) {
              classes.push(`entity-${entity.type}`);

              const wasCleared =
                (entity.type === "skill" &&
                  collectedSkillIds.includes(entity.contentId)) ||
                (entity.type === "boss" &&
                  clearedBossIds.includes(entity.contentId));

              if (wasCleared) {
                classes.push("entity-cleared");
              }

              marker = wasCleared ? "CLR" : MARKERS[entity.type];
            }
          }

          return (
            <div
              key={`${x}-${y}`}
              className={classes.join(" ")}
              style={{ width: tileSize, height: tileSize }}
              data-marker={marker}
              role="gridcell"
            >
              {isPlayerHere ? (
                <Player
                  direction={playerDirection}
                  walkFrame={playerWalkFrame}
                  isWalking={playerIsWalking}
                />
              ) : null}
            </div>
          );
        })
      )}
    </div>
    </div>
  );
}
