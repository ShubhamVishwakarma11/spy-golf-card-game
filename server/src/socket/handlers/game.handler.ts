import type { Socket } from "socket.io";
import type { TGameAction, TGameState } from "@shared/types/game.ts";
import { games } from "@/server.ts";
import { MasterHSM } from "@/game/hsm/MasterHSM.ts";

export const handleGameAction = (
  socket: Socket,
  data: TGameAction,
  callback: (response: { status: string; data: { game: TGameState } }) => void
) => {
  const user = socket.data.user;
  const username = user?.username;
  const roomId = user?.code;

  const game = games.get(roomId);

  if (!user || !username || !roomId || !game) return;

  const newGameState = MasterHSM(game, user, data);

  games.set(roomId, newGameState);

  socket.to(roomId).emit("game:update", { game: newGameState });

  callback({
    status: "ok",
    data: {
      game: newGameState,
    },
  });
};
