import { TCard } from "./card";

export type TPlayerGrid = [
  [TCard | null, TCard | null],
  [TCard | null, TCard | null]
];

export interface TPlayer {
  username: string;
  grid: TPlayerGrid;
  score: number;
  status: "ready" | "not ready";
}
