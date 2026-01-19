import { TCard } from "./card";

export interface TPlayer {
  username: string;
  grid: TCard[][] | null;
  score: number;
  status: "ready" | "not ready";
}
