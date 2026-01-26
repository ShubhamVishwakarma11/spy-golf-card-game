"use client";

import { createContext, useContext, useState, useEffect } from "react";

import { useGame } from "@/hooks/useGame";
import { useRouter } from "next/navigation";
import { socket } from "@/lib/socket";
import { toast } from "sonner";
import { useUsername } from "@/hooks/useUsername";
import { TGameState } from "@/shared/types/game";

interface RoomContextType {
  isJoiningRoom: boolean;
  players: Array<{ username: string; status: string }>;
  messages: Array<{ username: string; msg: string; id?: string }>;
  handleSendMessage: (msg: string) => void;
  handleClickReadyBtn: () => void;
  joinRoom: (code: string) => void;
}

export const RoomContext = createContext<RoomContextType | null>(null);

export const RoomProvider = ({ children }: { children: React.ReactNode }) => {
  const [isJoiningRoom, setIsJoiningRoom] = useState<boolean>(false);
  const [players, setPlayers] = useState<
    Array<{ username: string; status: string }>
  >([]);
  const [messages, setMessages] = useState<
    Array<{ username: string; msg: string; id?: string }>
  >([]);
  const [currentRoomCode, setCurrentRoomCode] = useState<string>("");
  const { username } = useUsername();

  const { setGame } = useGame();

  const router = useRouter();

  const joinRoom = (code: string) => {
    if (!username || !code) return;
    if (isJoiningRoom) return;
    setIsJoiningRoom(true);
    setCurrentRoomCode(code);
    const joinRoomPromise = (
      resolve: { (value: void | PromiseLike<void>): void; (): void },
      reject: { (reason?: any): void; (arg0: Error): void }
    ) => {
      try {
        console.log("Joining room:", code, "as", username);
        console.log("Socket before joining:", socket);
        socket.emit("room:join", { username, code }, (response: any) => {
          if (response.status === "ok") {
            console.log("Joined room successfully");
            resolve();
            setPlayers(Object.values(response.data.players));
            setIsJoiningRoom(false);
          } else {
            console.log(response.message);
            reject(new Error(response.message));
            setIsJoiningRoom(false);
            router.replace(`/`);
          }
        });
      } catch (error: any) {
        console.log(`Error joining room: ${error.message}`);
        reject(error);
        setIsJoiningRoom(false);
        router.replace(`/`);
      }
    };

    toast.promise(
      new Promise<void>((resolve, reject) => {
        joinRoomPromise(resolve, reject);
      }),
      {
        loading: "Joining room...",
        success: "Joined room successfully!",
        error: "Failed to join room.",
      }
    );
  };

  // Event Listeners
  useEffect(() => {
    socket.on("user:joined", (data) => {
      toast.success(`${data.username} joined the room!`);
      setPlayers(Object.values(data.players));
    });

    socket.on("user:ready", (data) => {
      toast.success(`${data.username} is ready!`);
      setPlayers(Object.values(data.players));
      if (data.game.roomState === "GAME_ACTIVE") {
        toast.success("All players are ready! The game is starting...");

        console.log("Received game state:", data.game);
        setGame(data.game);
        router.push(`/room/${currentRoomCode}/game`);
      }
    });

    socket.on("user:left", (data) => {
      toast.success(`${data.username} left the room.`);
      setPlayers(Object.values(data.players));
    });

    socket.on("message:receive", (data) => {
      setMessages((prev) => [
        ...prev,
        { username: data.username, msg: data.msg },
      ]);
    });

    return () => {
      socket.off("user:joined");
      socket.off("user:ready");
      socket.off("user:left");
      socket.off("message:receive");
    };
  }, [currentRoomCode, router, setGame]);

  const handleSendMessage = (msg: string) => {
    socket.emit("message:send", { code: currentRoomCode, username, msg });
    setMessages((prev) => [...prev, { username, msg }]);
  };

  const handleClickReadyBtn = () => {
    socket.emit(
      "game:action",
      { type: "PLAYER_READY" },
      (response: {

        status: string;
        data: { game: TGameState; username: string; players: any };
        error?: string;
      }) => {
        if (response.status === "ok") {
          const { game } = response.data;

          console.log("‼️‼️‼️ Game State on clicking ready button:", game);
          setPlayers(Object.values(game.players));
          toast.success(`You are ready!`);
          setGame(game);
          if (game.roomState === "GAME_ACTIVE") {
            toast.success("All players ready! Starting game...");
            console.log("Game State on ready:", game);
            router.push(`/room/${currentRoomCode}/game`);
          }
        } else {
          toast.error(response.error || "Failed to mark ready");
        }
      }
    );
  };

  return (
    <RoomContext.Provider
      value={{
        isJoiningRoom,
        players,
        messages,
        handleSendMessage,
        handleClickReadyBtn,
        joinRoom,
      }}
    >
      {children}
    </RoomContext.Provider>
  );
};
