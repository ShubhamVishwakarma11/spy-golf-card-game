import { useContext } from "react";
import { RoomContext } from "@/contexts/RoomContext";

export function useRoom(code: string, username: string) {
  const context = useContext(RoomContext);

  if (!context) {
    throw new Error("useRoom must be used within a RoomProvider");
  }

  return context;
}
