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

      if (lobby.players.every((p: any) => p.status === "ready")) {
        lobby.gameStatus = "game_active";
      }
      socket.to(user.code).emit("user:ready", {
        username: user.username,
        players: lobby.players,
        status: lobby.gameStatus,
      });
      console.log(`${user.username} is ready in room: ${user.code}`);
      callback({
        status: "ok",
        data: {
          players: lobby.players,
          username: user.username,
          status: lobby.gameStatus,
        },
      });
    } else {
      callback({ status: "error", message: "Player not found in lobby" });
    }
  } else {
    callback({ status: "error", message: "Lobby not found" });
  }
};
