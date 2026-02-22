import { GameClient } from "@/components/game/GameClient";
import { loadGameContent } from "@/lib/content-loader";

export const dynamic = "force-dynamic";

export default async function GamePage() {
  const content = await loadGameContent();

  return (
    <main>
      <GameClient content={content} />
    </main>
  );
}
