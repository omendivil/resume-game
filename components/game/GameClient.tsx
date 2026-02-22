"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { GameModal, type ModalState } from "@/components/game/GameModal";
import { Grid } from "@/components/game/Grid";
import { HUD } from "@/components/game/HUD";
import type { GameContent, MapEntity, Position } from "@/types/game";

interface GameClientProps {
  content: GameContent;
}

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

export function GameClient({ content }: GameClientProps) {
  const { map, projects, skills, bosses } = content;

  const [playerPosition, setPlayerPosition] = useState<Position>(map.start);
  const [hp, setHp] = useState<number>(100);
  const [xp, setXp] = useState<number>(0);
  const [collectedSkillIds, setCollectedSkillIds] = useState<string[]>([]);
  const [clearedBossIds, setClearedBossIds] = useState<string[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Neighborhood briefing: collect 2 skills, unlock the gate, then clear the boss portals."
  );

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

      if (targetTile === "G" && !gateUnlocked) {
        setStatusMessage(map.gate.lockedMessage);
        return;
      }

      setPlayerPosition({ x: nextX, y: nextY });

      if (targetTile === "G") {
        setStatusMessage(map.gate.unlockedMessage);
      } else {
        setStatusMessage("Patrolling...");
      }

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
      modal,
      playerPosition.x,
      playerPosition.y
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

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 md:p-8">
      <header className="retro-panel p-4">
        <p className="font-arcade text-[0.55rem] uppercase tracking-wide text-slime-300">
          Arcade Resume
        </p>
        <h1 className="mt-2 font-arcade text-sm text-slime-100 md:text-base">
          {map.title}
        </h1>
        <p className="mt-2 text-xl leading-tight text-slate-200">{map.subtitle}</p>
      </header>

      <HUD
        hp={hp}
        xp={xp}
        level={level}
        skills={collectedSkills}
        gateRequiredSkills={map.gate.requiredSkills}
        gateUnlocked={gateUnlocked}
      />

      <section className="flex flex-col gap-4 xl:flex-row">
        <div className="retro-panel flex-1 p-3 md:p-4">
          <Grid
            tiles={map.tiles}
            entities={map.entities}
            playerPosition={playerPosition}
            gateUnlocked={gateUnlocked}
            collectedSkillIds={collectedSkillIds}
            clearedBossIds={clearedBossIds}
          />
        </div>

        <aside className="retro-panel w-full p-4 xl:max-w-sm">
          <h2 className="font-arcade text-[0.6rem] uppercase tracking-wide text-amber-200">
            Mission Feed
          </h2>
          <p className="mt-3 rounded border border-amber-300/35 bg-black/30 p-3 text-xl leading-tight text-slate-200">
            {statusMessage}
          </p>

          <div className="mt-4 rounded border border-white/20 bg-black/20 p-3">
            <p className="font-arcade text-[0.52rem] uppercase tracking-wide text-slate-100">
              Controls
            </p>
            <p className="mt-2 text-lg leading-none text-slate-200">
              Keyboard: WASD / Arrow keys
            </p>

            <div className="mt-3 grid w-32 grid-cols-3 gap-2">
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

          <p className="mt-4 text-lg leading-tight text-slate-300">
            Tip: project portals are marked PRJ, skill pickups are SKL, and boss
            portals are BOS.
          </p>
        </aside>
      </section>

      <GameModal
        modal={modal}
        onClose={() => setModal(null)}
        onRevealBossAnswer={revealBossAnswer}
      />
    </div>
  );
}
