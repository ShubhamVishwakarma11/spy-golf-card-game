import type { TGameState } from "@shared/types/game.ts";
import type { TGameAction } from "@shared/types/game.ts";
import { LobbyHSM } from "./LobbyHSM.ts";

export const MasterHSM: (
  game: TGameState,
  user: {
    username: string;
    code: string;
  },
  action: TGameAction
) => TGameState = (game, user, action) => {
  return LobbyHSM(game, user, action);
};
