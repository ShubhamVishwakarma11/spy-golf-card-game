import { initializeGameState } from "@/game/helpers/game.ts";
import { games } from "@/server.ts";

export const handleUserReady = (
  socket: any,
  lobbies: Map<string, any>,
  callback: (response: any) => void
) => {
  const user = socket.data.user;
  if (!user || !user.code || !user.username) {
    callback({ status: "error", message: "User not in a room" });
    return;
  }

  const lobby = lobbies.get(user.code);

  if (lobby) {
    const player = lobby.players.find((p: any) => p.username === user.username);

    if (player) {
      player.status = "ready";

      let game = null;

      if (lobby.players.every((p: any) => p.status === "ready")) {
        console.log("players: ", lobby.players);
        lobby.gameStatus = "game_active";
        initializeGameState(user.code, lobby.players);
        game = games.get(user.code);
      }
      socket.to(user.code).emit("user:ready", {
        username: user.username,
        players: lobby.players,
        status: lobby.gameStatus,
        gameState: game || null,
      });
      console.log(`${user.username} is ready in room: ${user.code}`);
      console.log("Lobby State:", lobby);
      console.log("Game State:", game);
      callback({
        status: "ok",
        data: {
          players: lobby.players,
          username: user.username,
          status: lobby.gameStatus,
          gameState: game || null,
        },
      });
    } else {
      callback({ status: "error", message: "Player not found in lobby" });
    }
  } else {
    callback({ status: "error", message: "Lobby not found" });
  }
};
