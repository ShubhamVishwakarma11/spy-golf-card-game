"use client";

import { CardComponent } from "@/components/card/card";
import { useGame } from "@/hooks/useGame";

export default function Page() {
  const { game } = useGame();

  return (
    <div>
      <h1 className="text-3xl font-bold"> Game Page {game?.roomId}</h1>
      {<p>Draw Pile has {game?.drawPile.length} cards.</p>}

      <div className="grid grid-cols-13 gap-4 mt-4">
        {game?.drawPile &&
          game.drawPile.length > 0 &&
          game.drawPile.map((card, index) => (
            <CardComponent key={index} rank={card.rank} suit={card.suit} />
          ))}
      </div>
    </div>
  );
}
