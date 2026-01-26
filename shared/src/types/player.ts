import type { TCard } from "./card";

export type TPlayerGrid = [
  [TCard | null, TCard | null],
  [TCard | null, TCard | null]
];

export interface TPlayer {
  username: string;
  grid: TPlayerGrid;
  card_in_hand: TCard | null;
  score: number;
  status: "READY" | "ONLINE";
}
