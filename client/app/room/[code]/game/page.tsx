"use client";

import { CardComponent } from "@/components/card/card";
import { useGame } from "@/hooks/useGame";
import { useUsername } from "@/hooks/useUsername";

export default function Page() {
  const { game } = useGame();
  const { username } = useUsername();

  return (
    <div>
      <h1 className="text-3xl font-bold"> Game Page {game?.roomId}</h1>
      {<p>Draw Pile has {game?.drawPile.length} cards.</p>}

      <div className="flex flex-col gap-2">
        {game?.players
          .find((p) => p.username === username)
          ?.grid.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-2">
              {row.map((card, colIndex) => (
                <CardComponent key={colIndex} card={card} />
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
