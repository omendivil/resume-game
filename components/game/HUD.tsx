import type { SkillContent } from "@/types/game";

interface HUDProps {
  hp: number;
  xp: number;
  level: number;
  skills: SkillContent[];
  gateRequiredSkills: number;
  gateUnlocked: boolean;
  compact?: boolean;
}

const rarityClassMap: Record<SkillContent["rarity"], string> = {
  common: "border-white/35 bg-white/10 text-white",
  rare: "border-portal-400/60 bg-portal-500/20 text-portal-400",
  epic: "border-fuchsia-400/60 bg-fuchsia-500/20 text-fuchsia-300",
  legendary: "border-amber-300/70 bg-amber-400/20 text-amber-200"
};

export function HUD({
  hp,
  xp,
  level,
  skills,
  gateRequiredSkills,
  gateUnlocked,
  compact = false
}: HUDProps) {
  if (compact) {
    return (
      <section className="retro-panel p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded border border-red-400/45 bg-red-500/10 px-2 py-1 font-arcade text-[0.55rem] uppercase text-red-100">
            HP {hp}
          </span>
          <span className="rounded border border-portal-400/45 bg-portal-500/10 px-2 py-1 font-arcade text-[0.55rem] uppercase text-portal-100">
            XP {xp}
          </span>
          <span className="rounded border border-slime-400/45 bg-slime-500/10 px-2 py-1 font-arcade text-[0.55rem] uppercase text-slime-100">
            LVL {level}
          </span>
          <span
            className={`rounded border px-2 py-1 font-arcade text-[0.55rem] uppercase ${
              gateUnlocked
                ? "border-slime-400/60 bg-slime-500/15 text-slime-100"
                : "border-amber-300/60 bg-amber-400/15 text-amber-200"
            }`}
          >
            Gate {gateUnlocked ? "Open" : "Locked"}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-2">
          {skills.length === 0 ? (
            <span className="rounded border border-white/25 bg-black/30 px-2 py-1 text-lg leading-none text-slate-300">
              No skills yet ({0}/{gateRequiredSkills})
            </span>
          ) : (
            skills.map((skill) => (
              <span
                key={skill.id}
                className={`rounded border px-2 py-1 text-lg leading-none ${rarityClassMap[skill.rarity]}`}
              >
                {skill.name}
              </span>
            ))
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="retro-panel p-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded border border-red-400/45 bg-red-500/10 p-3">
          <p className="font-arcade text-[0.55rem] uppercase text-red-200">HP</p>
          <p className="mt-1 text-2xl leading-none text-red-100">{hp}</p>
        </div>
        <div className="rounded border border-portal-400/45 bg-portal-500/10 p-3">
          <p className="font-arcade text-[0.55rem] uppercase text-portal-200">
            XP
          </p>
          <p className="mt-1 text-2xl leading-none text-portal-100">{xp}</p>
        </div>
        <div className="rounded border border-slime-400/45 bg-slime-500/10 p-3">
          <p className="font-arcade text-[0.55rem] uppercase text-slime-200">
            Level
          </p>
          <p className="mt-1 text-2xl leading-none text-slime-100">{level}</p>
        </div>
      </div>

      <div className="mt-4">
        <p className="font-arcade text-[0.55rem] uppercase text-slate-200">
          Skill Inventory ({skills.length}/{gateRequiredSkills} needed)
        </p>

        <div className="mt-2 flex flex-wrap gap-2">
          {skills.length === 0 ? (
            <span className="rounded border border-white/25 bg-black/30 px-2 py-1 text-lg leading-none text-slate-300">
              Empty
            </span>
          ) : (
            skills.map((skill) => (
              <span
                key={skill.id}
                className={`rounded border px-2 py-1 text-lg leading-none ${rarityClassMap[skill.rarity]}`}
              >
                {skill.name}
              </span>
            ))
          )}
        </div>
      </div>

      <p
        className={`mt-4 rounded border px-3 py-2 text-lg leading-none ${
          gateUnlocked
            ? "border-slime-400/60 bg-slime-500/10 text-slime-200"
            : "border-amber-300/60 bg-amber-400/10 text-amber-200"
        }`}
      >
        {gateUnlocked
          ? "Gate Status: OPEN. Boss portals unlocked."
          : "Gate Status: LOCKED. Keep collecting skills."}
      </p>
    </section>
  );
}
