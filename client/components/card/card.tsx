import { TCard } from "@/shared/types/card";
import clsx from "clsx";

export const CardComponent = ({
  rank,
  suit,
}: {
  rank: TCard["rank"];
  suit: TCard["suit"];
}) => {
  return (
    <div
      className={clsx(
        "flex items-center justify-center w-24 h-32 border-2 rounded",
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
          : "♠"}
      </div>
    </div>
  );
};
