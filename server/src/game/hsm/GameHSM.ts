import type { THSMParams, THSMResponse } from "@shared/types/hsm.ts";
import { TurnHSM } from "@/game/hsm/TurnHSM.js";
import { endGame } from "@/game/helpers/game.js";

export const GameHSM: ({ game, user, action }: THSMParams) => THSMResponse = ({
  game,
  user,
  action,
}) => {
  // HSM Level - 02 : Handles Game Phase Related Actions
  switch (game.gamePhaseState) {
    case "DEALING": {
      return {
        callbackPayload: {
          status: "error",
          data: { message: "Game is dealing cards" },
        },
      };
    }
    case "GAME_INACTIVE": {
      return {
        callbackPayload: {
          status: "error",
          data: { message: "Game is not active" },
        },
      };
    }

    case "PLAYING": {
      return TurnHSM({ game, user, action });
    }
    case "SCORING": {
      switch (action.type) {
        case "END_GAME": {
          endGame(game);
          return {
            callbackPayload: {
              status: "ok",
              data: { message: "Game ended successfully", game },
            },
            eventPayload: {
              name: "game:game_end",
              data: { game },
            },
          };
        }
        default: {
          return { game,
            callbackPayload: {
              status: "error",
              data: { message: "Invalid action in SCORING state" },
            },
            
           };
        }
      }
    }
    default: {
      return { game,
        callbackPayload: {
          status: "error",
          data: { message: "Invalid game phase state" },
        },
        
      }; 
    }
  }
};
