import { io, Socket } from "socket.io-client";

let socketInstance: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socketInstance) {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:8080";
    socketInstance = io(socketUrl);
  }

  socketInstance.on("connect", () => {
    console.log("✅ [SOCKET] Socket connected:", socketInstance?.id);
  });

  socketInstance.on("disconnect", (reason) => {
    console.log("✅ [SOCKET] Socket disconnected:", reason);
  });

  socketInstance.on("connect_error", (error) => {
    console.error("✅ [SOCKET] Connection error:", error);
  });
  return socketInstance;
};

export const socket = getSocket();

export const disconnectSocket = () => {
  if (socketInstance?.connected) {
    socketInstance.disconnect();
  }
};
