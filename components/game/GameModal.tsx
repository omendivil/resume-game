import type { BossContent, ProjectContent, SkillContent } from "@/types/game";

export type ModalState =
  | { type: "project"; project: ProjectContent }
  | { type: "skill"; skill: SkillContent; newlyCollected: boolean }
  | {
      type: "boss";
      boss: BossContent;
      revealed: boolean;
      newlyAwardedXp: boolean;
    }
  | null;

interface GameModalProps {
  modal: ModalState;
  onClose: () => void;
  onRevealBossAnswer: () => void;
}

const rarityLabelClass: Record<SkillContent["rarity"], string> = {
  common: "text-white",
  rare: "text-portal-400",
  epic: "text-fuchsia-300",
  legendary: "text-amber-200"
};

export function GameModal({
  modal,
  onClose,
  onRevealBossAnswer
}: GameModalProps) {
  if (!modal) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="retro-panel w-full max-w-2xl p-4 md:p-6">
        {modal.type === "project" ? (
          <div>
            <p className="font-arcade text-[0.62rem] uppercase tracking-wide text-portal-300">
              Project Portal
            </p>
            <h2 className="mt-2 font-arcade text-sm text-portal-100 md:text-base">
              {modal.project.title}
            </h2>
            <p className="mt-3 text-xl leading-tight text-slate-200">
              {modal.project.tagline}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {modal.project.stack.map((stackItem) => (
                <span
                  key={stackItem}
                  className="rounded border border-portal-400/55 bg-portal-500/20 px-2 py-1 text-lg leading-none text-portal-200"
                >
                  {stackItem}
                </span>
              ))}
            </div>

            <ul className="mt-4 list-disc space-y-1 pl-5 text-lg text-slate-100">
              {modal.project.bullets.slice(0, 3).map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={modal.project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded border border-slime-400/55 bg-slime-500/20 px-3 py-2 font-arcade text-[0.55rem] uppercase text-slime-100 transition hover:bg-slime-500/35"
              >
                Launch Demo
              </a>
              <a
                href={modal.project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded border border-slate-300/55 bg-slate-500/20 px-3 py-2 font-arcade text-[0.55rem] uppercase text-slate-100 transition hover:bg-slate-500/35"
              >
                View GitHub
              </a>
            </div>
          </div>
        ) : null}

        {modal.type === "skill" ? (
          <div>
            <p className="font-arcade text-[0.62rem] uppercase tracking-wide text-slime-300">
              Skill Pickup
            </p>
            <h2 className="mt-2 font-arcade text-sm text-slime-100 md:text-base">
              {modal.skill.name}
            </h2>
            <p
              className={`mt-2 font-arcade text-[0.55rem] uppercase tracking-wide ${rarityLabelClass[modal.skill.rarity]}`}
            >
              Rarity: {modal.skill.rarity}
            </p>
            <p className="mt-3 text-xl leading-tight text-slate-200">
              {modal.skill.description}
            </p>

            <p
              className={`mt-4 rounded border px-3 py-2 text-lg leading-none ${
                modal.newlyCollected
                  ? "border-slime-400/60 bg-slime-500/20 text-slime-100"
                  : "border-slate-300/45 bg-slate-500/20 text-slate-200"
              }`}
            >
              {modal.newlyCollected
                ? "Added to inventory."
                : "Already in inventory."}
            </p>
          </div>
        ) : null}

        {modal.type === "boss" ? (
          <div>
            <p className="font-arcade text-[0.62rem] uppercase tracking-wide text-ember-400">
              Boss Portal
            </p>
            <h2 className="mt-2 font-arcade text-sm text-ember-200 md:text-base">
              {modal.boss.name}
            </h2>

            <div className="mt-4 rounded border border-ember-400/45 bg-ember-500/10 p-3">
              <p className="font-arcade text-[0.52rem] uppercase tracking-wide text-ember-300">
                Interview Prompt
              </p>
              <p className="mt-2 text-xl leading-tight text-slate-100">
                {modal.boss.prompt}
              </p>
            </div>

            {modal.revealed ? (
              <div className="mt-4 rounded border border-portal-400/50 bg-portal-500/10 p-3">
                <p className="font-arcade text-[0.52rem] uppercase tracking-wide text-portal-300">
                  Strong Answer
                </p>
                <p className="mt-2 text-lg leading-snug text-slate-100">
                  {modal.boss.strongAnswer}
                </p>
                <p className="mt-3 font-arcade text-[0.52rem] uppercase tracking-wide text-amber-200">
                  Gotchas
                </p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-lg text-amber-100">
                  {modal.boss.gotchas.map((gotcha) => (
                    <li key={gotcha}>{gotcha}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <button
                type="button"
                onClick={onRevealBossAnswer}
                className="mt-4 rounded border border-portal-400/65 bg-portal-500/20 px-3 py-2 font-arcade text-[0.55rem] uppercase text-portal-100 transition hover:bg-portal-500/35"
              >
                Reveal Answer + Gotchas
              </button>
            )}

            <p
              className={`mt-4 rounded border px-3 py-2 text-lg leading-none ${
                modal.newlyAwardedXp
                  ? "border-slime-400/60 bg-slime-500/20 text-slime-100"
                  : "border-slate-300/45 bg-slate-500/20 text-slate-200"
              }`}
            >
              {modal.newlyAwardedXp
                ? `XP awarded: +${modal.boss.xpReward}`
                : "XP already collected for this boss."}
            </p>
          </div>
        ) : null}

        <div className="mt-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-white/60 bg-white/15 px-3 py-2 font-arcade text-[0.55rem] uppercase text-white transition hover:bg-white/25"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
