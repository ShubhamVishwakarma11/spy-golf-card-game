import type { TGameAction, TGameState } from "./game.ts";

export interface THSMParams {
  game: TGameState;
  user: {
    username: string;
    code: string;
  };
  action: TGameAction;
}
export interface THSMResponse {
  game?: TGameState;
  eventPayload?: {
    name: string;
    data: any;
  };
  callbackPayload?: { status: string; data: any };
}
