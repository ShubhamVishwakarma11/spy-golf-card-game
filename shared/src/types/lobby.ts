import type { TPlayer } from "./player.ts";

export interface TLobby {
  players: Record<string, TPlayer>;
  gameStatus: string;
  settings: Record<string, any>;
}
