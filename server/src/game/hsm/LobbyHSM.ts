import type { TGameState } from "@shared/types/game.ts";
import type { TGameAction } from "@shared/types/game.ts";

export const LobbyHSM: (
  game: TGameState,
  user: {
    username: string;
    code: string;
  },
  action: TGameAction
) => TGameState = (game, user, action) => {
  // HSM Level - 01 : Handles Lobby Related Actions
  switch (game.roomState) {
    case "LOBBY": {
      return game;
    }
    case "READY": {
      return game;
    }
    case "GAME_ACTIVE": {
      return game;
    }
    case "GAME_OVER": {
      return game;
    }
    default: {
      return game;
    }
  }
};
