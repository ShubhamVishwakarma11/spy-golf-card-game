import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { socket } from "@/lib/socket";

interface Player {
  username: string;
  status: string;
}

interface Message {
  username: string;
  msg: string;
  id?: string;
}

export function useRoom(code: string, username: string) {
  const [isJoiningRoom, setIsJoiningRoom] = useState<boolean>(true);
  const [players, setPlayers] = useState<Array<Player>>([]);
  const [messages, setMessages] = useState<Array<Message>>([]);
  const router = useRouter();

  useEffect(() => {
    if (!username || !code) {
      //   router.replace(`/`);
      return;
    }
    // try connecting to the room
    const joinRoom = (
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
            setPlayers(response.data.players);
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
        joinRoom(resolve, reject);
      }),
      {
        loading: "Joining room...",
        success: "Joined room successfully!",
        error: "Failed to join room.",
      }
    );
  }, [code, username, router]);

  // Event Listeners
  useEffect(() => {
    socket.on("user:joined", (data) => {
      toast.success(`${data.username} joined the room!`);
      setPlayers(data.players);
    });

    socket.on("user:ready", (data) => {
      toast.success(`${data.username} is ready!`);
      setPlayers(data.players);
      if (data.status === "game_active") {
        toast.success("All players are ready! The game is starting...");
        router.push(`/room/${code}/game`);
      }
    });

    socket.on("user:left", (data) => {
      toast.success(`${data.username} left the room.`);
      setPlayers(data.players);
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
  }, [code, router]);

  const handleSendMessage = (msg: string) => {
    socket.emit("message:send", { code, username, msg });
    setMessages((prev) => [...prev, { username, msg }]);
  };

  const handleClickReadyBtn = () => {
    socket.emit(
      "user:ready",
      {},
      (response: {
        status: string;
        data?: { status: string };
        error?: string;
      }) => {
        if (response.status === "ok") {
          if (response.data?.status === "game_active") {
            toast.success("All players ready! Starting game...");
            router.push(`/room/${code}/game`);
          }
        } else {
          toast.error(response.error || "Failed to mark ready");
        }
      }
    );
  };

  return {
    isJoiningRoom,
    players,
    messages,
    handleSendMessage,
    handleClickReadyBtn,
  };
}
