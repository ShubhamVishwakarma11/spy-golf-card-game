import {
  handleJoinRoom,
  handleLeaveRoom,
} from "@/socket/handlers/room.handler.js";
import { handleUserReady } from "@/socket/handlers/user.handler.js";
import { handleSendMessage } from "@/socket/handlers/message.handler.js";
import type { Socket } from "socket.io";
import { handleGameAction } from "@/socket/handlers/game.handler.js";
import type { TGameAction } from "@shared/types/game.ts";

export const eventHandlers = (socket: Socket) => {
  // ROOM HANDLERS
  socket.on("room:join", (data: any, callback: () => void) => {
    handleJoinRoom(socket, data, callback);
  });

  socket.on("user:ready", (data: any, callback: () => void) => {
    handleUserReady(socket, callback);
  });

  socket.on("message:send", (data: any) => {
    handleSendMessage(socket, data);
  });

  socket.on("game:action", (data: TGameAction, callback: () => void) => {
    handleGameAction(socket, data, callback);
  });

  socket.on("disconnect", () => {
    handleLeaveRoom(socket);
  });
};
