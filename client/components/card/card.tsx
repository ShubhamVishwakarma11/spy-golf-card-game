import { TCard } from "@/shared/types/card";
import clsx from "clsx";

export const CardComponent = ({ card }: { card: TCard | null }) => {
  if (!card) {
    return (
      <div className="flex items-center justify-center w-18 h-24 border-2 rounded bg-gray-100">
        <div className="text-4xl text-gray-400"></div>
      </div>
    );
  }

  const { suit, rank, face } = card;

  if (face === "DOWN") {
    return (
      <div className="flex items-center justify-center w-18 h-24 border-2 rounded bg-gray-400">
        <div className="text-4xl text-gray-400">
          X
        </div>
      </div>
    );
  }

  return (
    <div
      className={clsx(
        "flex items-center justify-center w-18 h-24 border-2 rounded",
        suit === "hearts" || suit === "diamonds"
          ? "border-red-500 text-red-500"
          : "border-black text-black"
      )}
    >
      <div className="text-4xl">
        {rank}
        {suit === "hearts"
          ? "♥"
          : suit === "diamonds"
          ? "♦"
          : suit === "clubs"
          ? "♣"
          : suit === "spades"
          ? "♠"
          : "?"}
      </div>
    </div>
  );
};
