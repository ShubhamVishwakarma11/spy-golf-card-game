import { TPlayer } from "./player";
import { TCard } from "./card";

export type TRoomStatus = "LOBBY" | "READY" | "GAME_ACTIVE" | "GAME_OVER";

export type TGamePhase = "DEALING" | "PLAYING" | "SCORING";

export type TGameMode = "STANDARD" | "KAMIKAZE";

export interface TGameState {
  roomId: string;
  roomStatus: TRoomStatus;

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
