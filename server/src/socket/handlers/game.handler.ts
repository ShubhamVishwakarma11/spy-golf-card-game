import type { Socket } from "socket.io";
import type { TGameAction, TGameState } from "@shared/types/game.ts";
import { games } from "@/server.ts";
import { MasterHSM } from "@/game/hsm/MasterHSM.ts";

export const handleGameAction = (
  socket: Socket,
  data: TGameAction,
  callback: (response: { status: string; data: any }) => void
) => {
  const user = socket.data.user;
  const username = user?.username;
  const roomId = user?.code;

  const game = games.get(roomId);

  if (!user || !username || !roomId || !game) return;

  console.log(
    `Received game action from user ${username} in room ${roomId} [${game.roomState}]: `,
    data
  );

  const state = MasterHSM({ game, user, action: data });

  if (state.game) {
    games.set(roomId, state.game);
  }

  socket
    .to(roomId)
    .emit(state.eventPayload?.name || "game:unknown", state.eventPayload?.data);

  callback({
    status: state.callbackPayload?.status || "ok",
    data: state.callbackPayload?.data,
  });
};
