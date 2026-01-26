import type { TPlayer } from "./player";
import type { TCard } from "./card";

export type TRoomState = "LOBBY" | "READY" | "GAME_ACTIVE" | "GAME_OVER";

export type TGamePhase = "DEALING" | "PLAYING" | "SCORING" | "GAME_INACTIVE";

export type TGameMode = "STANDARD" | "KAMIKAZE";

export interface TGameState {
  roomId: string;
  roomState: TRoomState;

  gamePhaseState: TGamePhase;

  turnState: any;

  players: Record<string, TPlayer>;

  drawPile: TCard[];
  discardPile: TCard[];

  turnOrder: string[];
  currentTurnIndex: number;

  gameContext: {
    mode: TGameMode;
    isCaboCalled: number;
  };
}

export interface TGameAction {
  type: string;
  payload?: any;
}
