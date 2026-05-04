"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GameModal, type ModalState } from "@/components/game/GameModal";
import { Grid } from "@/components/game/Grid";
import { HUD } from "@/components/game/HUD";
import type { PlayerDirection } from "@/components/game/Player";
import type { GameContent, MapEntity, Position, RoomZone } from "@/types/game";

interface GameClientProps {
  content: GameContent;
}

const TILE_SIZE = 56;
const FALLBACK_VIEWPORT = { width: TILE_SIZE * 10, height: TILE_SIZE * 7 };

const KEY_TO_DELTA: Record<string, Position> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  a: { x: -1, y: 0 },
  s: { x: 0, y: 1 },
  d: { x: 1, y: 0 }
};

const positionKey = (x: number, y: number) => `${x},${y}`;

function clamp(value: number, minValue: number, maxValue: number): number {
  return Math.min(maxValue, Math.max(minValue, value));
}

function getDirectionFromDelta(delta: Position): PlayerDirection {
  if (delta.x > 0) {
    return "right";
  }
  if (delta.x < 0) {
    return "left";
  }
  if (delta.y < 0) {
    return "up";
  }
  return "down";
}

function getRoomAtPosition(
  rooms: RoomZone[],
  position: Position
): RoomZone | undefined {
  return rooms.find(
    (room) =>
      position.x >= room.x &&
      position.x < room.x + room.width &&
      position.y >= room.y &&
      position.y < room.y + room.height
  );
}

export function GameClient({ content }: GameClientProps) {
  const { map, projects, skills, bosses } = content;
  const mapRooms = map.rooms ?? [];

  const [playerPosition, setPlayerPosition] = useState<Position>(map.start);
  const [playerDirection, setPlayerDirection] = useState<PlayerDirection>("down");
  const [playerWalkFrame, setPlayerWalkFrame] = useState<0 | 1>(0);
  const [playerIsWalking, setPlayerIsWalking] = useState<boolean>(false);
  const [hp, setHp] = useState<number>(100);
  const [xp, setXp] = useState<number>(0);
  const [collectedSkillIds, setCollectedSkillIds] = useState<string[]>([]);
  const [clearedBossIds, setClearedBossIds] = useState<string[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [viewportSize, setViewportSize] = useState(FALLBACK_VIEWPORT);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Neighborhood briefing: enter houses, collect 2 skills, unlock the gate, then clear the boss portals."
  );

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const walkingTimeoutRef = useRef<number | null>(null);

  const projectById = useMemo(
    () => new Map(projects.map((project) => [project.id, project] as const)),
    [projects]
  );
  const skillById = useMemo(
    () => new Map(skills.map((skill) => [skill.id, skill] as const)),
    [skills]
  );
  const bossById = useMemo(
    () => new Map(bosses.map((boss) => [boss.id, boss] as const)),
    [bosses]
  );

  const entityByPosition = useMemo(
    () =>
      new Map(
        map.entities.map((entity) => [positionKey(entity.x, entity.y), entity] as const)
      ),
    [map.entities]
  );

  const collectedSkills = useMemo(
    () => skills.filter((skill) => collectedSkillIds.includes(skill.id)),
    [collectedSkillIds, skills]
  );

  const gateUnlocked = collectedSkillIds.length >= map.gate.requiredSkills;
  const level = Math.floor(xp / 120) + 1;

  const mapPixelWidth = (map.tiles[0]?.length ?? 0) * TILE_SIZE;
  const mapPixelHeight = map.tiles.length * TILE_SIZE;

  const cameraOffset = useMemo(() => {
    const viewportWidth = viewportSize.width || FALLBACK_VIEWPORT.width;
    const viewportHeight = viewportSize.height || FALLBACK_VIEWPORT.height;

    const desiredX =
      playerPosition.x * TILE_SIZE - viewportWidth / 2 + TILE_SIZE / 2;
    const desiredY =
      playerPosition.y * TILE_SIZE - viewportHeight / 2 + TILE_SIZE / 2;

    return {
      x: clamp(desiredX, 0, Math.max(0, mapPixelWidth - viewportWidth)),
      y: clamp(desiredY, 0, Math.max(0, mapPixelHeight - viewportHeight))
    };
  }, [
    mapPixelHeight,
    mapPixelWidth,
    playerPosition.x,
    playerPosition.y,
    viewportSize.height,
    viewportSize.width
  ]);

  const pulseWalkAnimation = useCallback(() => {
    setPlayerWalkFrame((currentFrame) => (currentFrame === 0 ? 1 : 0));
    setPlayerIsWalking(true);

    if (walkingTimeoutRef.current !== null) {
      window.clearTimeout(walkingTimeoutRef.current);
    }
    walkingTimeoutRef.current = window.setTimeout(() => {
      setPlayerIsWalking(false);
    }, 140);
  }, []);

  const interactWithEntity = useCallback(
    (entity: MapEntity) => {
      if (entity.type === "project") {
        const project = projectById.get(entity.contentId);
        if (!project) {
          setStatusMessage("Project data missing for this portal.");
          return;
        }
        setModal({ type: "project", project });
        setStatusMessage(`Project portal opened: ${project.title}`);
        return;
      }

      if (entity.type === "skill") {
        const skill = skillById.get(entity.contentId);
        if (!skill) {
          setStatusMessage("Skill pickup failed: missing content entry.");
          return;
        }

        const alreadyCollected = collectedSkillIds.includes(skill.id);
        if (!alreadyCollected) {
          setCollectedSkillIds((current) => [...current, skill.id]);
          setStatusMessage(`Collected skill: ${skill.name}`);
        } else {
          setStatusMessage(`${skill.name} is already in your inventory.`);
        }

        setModal({
          type: "skill",
          skill,
          newlyCollected: !alreadyCollected
        });
        return;
      }

      const boss = bossById.get(entity.contentId);
      if (!boss) {
        setStatusMessage("Boss portal failed: missing content entry.");
        return;
      }

      const alreadyCleared = clearedBossIds.includes(boss.id);
      if (!alreadyCleared) {
        setClearedBossIds((current) => [...current, boss.id]);
        setXp((current) => current + boss.xpReward);
        setStatusMessage(`Boss challenged: +${boss.xpReward} XP`);
      } else {
        setStatusMessage(`Boss revisited: ${boss.name}`);
      }

      setModal({
        type: "boss",
        boss,
        revealed: false,
        newlyAwardedXp: !alreadyCleared
      });
    },
    [bossById, clearedBossIds, collectedSkillIds, projectById, skillById]
  );

  const movePlayer = useCallback(
    (delta: Position) => {
      if (modal) {
        return;
      }

      setPlayerDirection(getDirectionFromDelta(delta));

      const nextX = playerPosition.x + delta.x;
      const nextY = playerPosition.y + delta.y;

      const row = map.tiles[nextY];
      if (!row || nextX < 0 || nextX >= row.length) {
        setStatusMessage("Map boundary reached.");
        return;
      }

      const targetTile = row[nextX];
      if (targetTile === "W") {
        setHp((current) => Math.max(0, current - 2));
        setStatusMessage("Blocked by hedges. -2 HP");
        return;
      }

      if (targetTile === "B") {
        setStatusMessage("You hit a building wall. Find a door.");
        return;
      }

      if (targetTile === "G" && !gateUnlocked) {
        setStatusMessage(map.gate.lockedMessage);
        return;
      }

      const previousRoom = getRoomAtPosition(mapRooms, playerPosition);
      const nextRoom = getRoomAtPosition(mapRooms, { x: nextX, y: nextY });

      setPlayerPosition({ x: nextX, y: nextY });
      pulseWalkAnimation();

      let nextStatus = "Patrolling...";
      if (targetTile === "G") {
        nextStatus = map.gate.unlockedMessage;
      }
      if (nextRoom && (!previousRoom || previousRoom.id !== nextRoom.id)) {
        nextStatus = `Entered ${nextRoom.name}.`;
      }
      if (!nextRoom && previousRoom) {
        nextStatus = `Exited ${previousRoom.name}.`;
      }
      setStatusMessage(nextStatus);

      const entity = entityByPosition.get(positionKey(nextX, nextY));
      if (entity) {
        interactWithEntity(entity);
      }
    },
    [
      entityByPosition,
      gateUnlocked,
      interactWithEntity,
      map.gate.lockedMessage,
      map.gate.unlockedMessage,
      map.tiles,
      mapRooms,
      modal,
      playerPosition,
      pulseWalkAnimation
    ]
  );

  const revealBossAnswer = useCallback(() => {
    setModal((currentModal) => {
      if (!currentModal || currentModal.type !== "boss") {
        return currentModal;
      }
      return { ...currentModal, revealed: true };
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const delta = KEY_TO_DELTA[key];
      if (!delta) {
        return;
      }
      event.preventDefault();
      movePlayer(delta);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [movePlayer]);

  useEffect(() => {
    if (gateUnlocked) {
      setStatusMessage(map.gate.unlockedMessage);
    }
  }, [gateUnlocked, map.gate.unlockedMessage]);

  useEffect(
    () => () => {
      if (walkingTimeoutRef.current !== null) {
        window.clearTimeout(walkingTimeoutRef.current);
      }
    },
    []
  );

  useEffect(() => {
    const viewportElement = viewportRef.current;
    if (!viewportElement) {
      return;
    }

    const updateViewportSize = () => {
      setViewportSize({
        width: viewportElement.clientWidth,
        height: viewportElement.clientHeight
      });
    };

    updateViewportSize();
    const observer = new ResizeObserver(() => updateViewportSize());
    observer.observe(viewportElement);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-3 p-3 md:p-5">
      <header className="world-banner">
        <p className="font-arcade text-[0.55rem] uppercase tracking-wide text-slime-300">
          Arcade Resume
        </p>
        <h1 className="mt-2 font-arcade text-sm text-slime-100 md:text-base">
          {map.title}
        </h1>
        <p className="mt-2 text-xl leading-tight text-slate-200">{map.subtitle}</p>
      </header>

      <section className="world-stage">
        <div ref={viewportRef} className="world-viewport">
          <Grid
            tiles={map.tiles}
            entities={map.entities}
            rooms={mapRooms}
            tileSize={TILE_SIZE}
            cameraOffset={cameraOffset}
            playerPosition={playerPosition}
            playerDirection={playerDirection}
            playerWalkFrame={playerWalkFrame}
            playerIsWalking={playerIsWalking}
            gateUnlocked={gateUnlocked}
            collectedSkillIds={collectedSkillIds}
            clearedBossIds={clearedBossIds}
          />
          <div className="world-vignette" aria-hidden="true" />
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
        <HUD
          hp={hp}
          xp={xp}
          level={level}
          skills={collectedSkills}
          gateRequiredSkills={map.gate.requiredSkills}
          gateUnlocked={gateUnlocked}
          compact
        />

        <aside className="retro-panel p-3">
          <h2 className="font-arcade text-[0.6rem] uppercase tracking-wide text-amber-200">
            Mission Feed
          </h2>
          <p className="mt-2 rounded border border-amber-300/35 bg-black/35 p-3 text-xl leading-tight text-slate-100">
            {statusMessage}
          </p>

          <div className="mt-3 grid grid-cols-[1fr_auto] items-end gap-3">
            <div>
              <p className="font-arcade text-[0.52rem] uppercase tracking-wide text-slate-100">
                Controls
              </p>
              <p className="mt-1 text-lg leading-none text-slate-200">
                WASD / Arrow keys
              </p>
              <p className="mt-2 font-arcade text-[0.5rem] uppercase tracking-wide text-slate-300">
                Position {playerPosition.x}, {playerPosition.y}
              </p>
            </div>

            <div className="grid w-28 grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => movePlayer({ x: 0, y: -1 })}
                className="col-start-2 rounded border border-white/35 bg-white/10 py-1 text-lg leading-none hover:bg-white/20"
                aria-label="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => movePlayer({ x: -1, y: 0 })}
                className="rounded border border-white/35 bg-white/10 py-1 text-lg leading-none hover:bg-white/20"
                aria-label="Move left"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => movePlayer({ x: 0, y: 1 })}
                className="rounded border border-white/35 bg-white/10 py-1 text-lg leading-none hover:bg-white/20"
                aria-label="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => movePlayer({ x: 1, y: 0 })}
                className="rounded border border-white/35 bg-white/10 py-1 text-lg leading-none hover:bg-white/20"
                aria-label="Move right"
              >
                →
              </button>
            </div>
          </div>
        </aside>
      </div>

      <GameModal
        modal={modal}
        onClose={() => setModal(null)}
        onRevealBossAnswer={revealBossAnswer}
      />
    </div>
  );
}
