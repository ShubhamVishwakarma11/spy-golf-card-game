import {
  handleJoinRoom,
  handleLeaveRoom,
} from "@/socket/handlers/room.handler.js";
import { handleUserReady } from "@/socket/handlers/user.handler.js";
import { handleSendMessage } from "@/socket/handlers/message.handler.js";

export const eventHandlers = (socket: any, lobbies: Map<string, any>) => {
  // ROOM HANDLERS
  socket.on("room:join", (data: any, callback: () => void) => {
    handleJoinRoom(socket, lobbies, data, callback);
  });

  socket.on("user:ready", (data: any, callback: () => void) => {
    handleUserReady(socket, lobbies, callback);
  });

  socket.on("message:send", (data: any) => {
    handleSendMessage(socket, data);
  });

  socket.on("disconnect", () => {
    handleLeaveRoom(socket, lobbies);
  });
};
