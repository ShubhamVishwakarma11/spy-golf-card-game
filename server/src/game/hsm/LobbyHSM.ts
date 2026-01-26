import type { THSMResponse, THSMParams } from "@shared/types/hsm.ts";
import { handleUserReadyAction } from "@/game/actions/userReady.js";
import { GameHSM } from "@/game/hsm/GameHSM.js";

export const LobbyHSM: ({ game, user, action }: THSMParams) => THSMResponse = ({
  game,
  user,
  action,
}) => {
  // HSM Level - 01 : Handles Lobby Related Actions
  switch (game.roomState) {
    case "LOBBY": {
      switch (action.type) {
        case "PLAYER_READY": {
          return handleUserReadyAction({ game, user, action });
        }
      }
      return { game };
    }
    case "READY": {
      return { game };
    }
    case "GAME_ACTIVE": {
      return GameHSM({ game, user, action });
    }
    case "GAME_OVER": {
      return { game };
    }
    default: {
      return { game };
    }
  }
};
