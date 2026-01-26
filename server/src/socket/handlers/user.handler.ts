import { games } from "@/server.ts";
import { startGame } from "@/game/helpers/game.ts";

export const handleUserReady = (
  socket: any,
  callback: (response: any) => void
) => {
  const user = socket.data.user;
  if (!user || !user.code || !user.username) {
    callback({ status: "error", message: "User not in a room" });
    return;
  }

  let game = games.get(user.code);

  if (!game) {
    callback({ status: "error", message: "Lobby not found" });
    return;
  }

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
    }
  } else {
    callback({ status: "error", message: "Player not found in lobby" });
    return;
  }

  games.set(user.code, game);

  socket.to(user.code).emit("user:ready", {
    username: user.username,
    players: game.players,
    game: game,
  });

  callback({
    status: "ok",
    data: { game, players: game.players, username: user.username },
  });
};
