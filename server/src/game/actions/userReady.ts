import type { THSMParams, THSMResponse } from "@shared/types/hsm.ts";
import { endCardMemorizationPhase, startGame } from "@/game/helpers/game.js";

export const handleUserReadyAction: ({
  game,
  user,
  action,
}: THSMParams) => THSMResponse = ({ game, user, action }) => {
  if (!user || !user.code || !user.username) {
    // callback({ status: "error", message: "User not in a room" });
    return {
      callbackPayload: {
        status: "error",  
        data: { message: "User not in a room" },
      },
    };
  }

  if (!game) {
    // callback({ status: "error", message: "Lobby not found" });
    return {
      callbackPayload: {
        status: "error",
        data: { message: "Lobby not found" },
      },
    };
  }

  console.log(
    `Handling USER_READY action for user ${user.username} in room ${user.code}`
  );

  const players = game.players;
  const player = players[user.username];

  if (player) {
    player.status = "READY";

    // Check if all players are ready
    const allReady = Object.values(players).every((p) => p.status === "READY");

    console.log(`Player ${user.username} is ready. All ready: ${allReady}`);

    if (allReady) {
      game = startGame(game);
      console.log(
        `All players ready in room ${user.code}. Game started.: \n`,
        game
      );
      // set a timeout of 10 seconds to allow players to see the cards
      setTimeout(() => {
        endCardMemorizationPhase(game);
      }, 10000);
    }
  } else {
    // callback({ status: "error", message: "Player not found in lobby" });
    return {
      callbackPayload: {
        status: "error",
        data: { message: "Player not found in lobby" },
      },
    };
  }

  return {
    game,
    eventPayload: {
      name: "user:ready",
      data: {
        username: user.username,
        players: game.players,
        game: game,
      },
    },
    callbackPayload: {
      status: "ok",
      data: { game, players: game.players, username: user.username },
    },
  };
};
