"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { io, Socket } from "socket.io-client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { clsx } from "clsx";

const socket: Socket = io("http://localhost:8080");

export default function Room({
  params, 
}: {
  params: Promise<{ code: string }>;
}) {
  const [username, setUsername] = React.useState<string>("");
  const [isJoiningRoom, setIsJoiningRoom] = React.useState<boolean>(true);
  const [messages, setMessages] = React.useState<
    Array<{ username: string; msg: string }>
  >([]);
  const [players, setPlayers] = React.useState<
    Array<{ username: string; status: string }>
  >([]);
  const [inputMessage, setInputMessage] = React.useState<string>("");
  const { code } = React.use(params);

  const router = useRouter();

  useEffect(() => {
    // check for the username
    (async () => {
      const data = localStorage.getItem("spy-golf-username");
      if (!data) {
        router.replace(`/`);
      } else setUsername(data);
    })();
  }, []);

  useEffect(() => {
    socket.on("user:joined", (data) => {
      toast.success(`${data.username} joined the room!`);
      setPlayers(data.players);
    });
  }, []);

  useEffect(() => {
    socket.on("user:ready", (data) => {
      toast.success(`${data.username} is ready!`);
      setPlayers(data.players);
      if (data.status === "game_active") {
        toast.success("All players are ready! The game is starting...");
        router.push(`/room/${code}/game`);
      }
    });
  }, []);

  useEffect(() => {
    socket.on("user:left", (data) => {
      toast.info(`${data.username} left the room.`);
      setPlayers(data.players);
    });
  }, []);

  useEffect(() => {
    socket.on("message:receive", (data) => {
      setMessages((prev) => [
        ...prev,
        { username: data.username, msg: data.msg },
      ]);
    });
  }, []);

  useEffect(() => {
    if (!username) return;
    // try connecting to the room
    const joinRoom = (
      resolve: { (value: void | PromiseLike<void>): void; (): void },
      reject: { (reason?: any): void; (arg0: Error): void }
    ) => {
      try {
        console.log("Joining room:", code, "as", username);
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
  }, [username]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage) return;

    socket.emit("message:send", { text: inputMessage });
    setMessages((prev) => [...prev, { username: "You", msg: inputMessage }]);
    setInputMessage("");
  };

  const handleClickReadyBtn = () => {
    socket.emit("user:ready", {}, (response: any) => {
      if (response.status === "ok") {
        toast.success("You are ready!");
        setPlayers(response.data.players);
        if (response.data.status === "game_active") {
          toast.success("All players are ready! The game is starting...");
          router.push(`/room/${code}/game`);
        }
      } else {
        toast.error(response.message);
      }
    });
  };

  if (isJoiningRoom) {
    return <div className="">Joining room...</div>;
  }

  return (
    <div className="bg-zinc-950 text-zinc-50 h-screen w-screen flex flex-col items-center justify-center gap-12 p-2 md:p-12">
      <div className=" flex flex-col gap-4 justify-center items-center w-full md:max-w-2/3 max-w-[95%]">
        <div className="flex flex-col gap-4 justify-center items-center w-full">
          <h1 className="text-4xl font-bold">♤♡♧♢ Spy Golf Card Game</h1>
          <h2 className="text-2xl">Room: {code}</h2>
        </div>

        <div className="flex flex-col gap-4 justify-center items-center w-full">
          <h2 className="text-2xl">Welcome, {username}!👋</h2>
          <div className="flex items-center justify-center gap-4 w-full">
            <div className="">
              <div className="w-full h-128 rounded-lg flex flex-col gap-4 justify-end items-center bg-zinc-800 overflow-auto px-4 py-2">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={clsx(
                      "w-full px-4 flex items-start gap-2 justify-start ",
                      message.username === "You" ? "flex-row-reverse" : ""
                    )}
                  >
                    <div className="font-bold bg-amber-900 px-2 py-1 rounded-lg text-xs">
                      {message.username}
                    </div>

                    <div
                      className={clsx(
                        "px-2 py-1 rounded-lg wrap-break-word max-w-[70%]",
                        message.username === "You"
                          ? "bg-blue-900"
                          : "bg-zinc-700 "
                      )}
                    >
                      {message.msg}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-center items-center gap-2">
                <Input
                  className="w-full"
                  placeholder="Type your message..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                />
                <Button
                  className="bg-blue-500 hover:bg-blue-600 hover: "
                  onClick={handleSendMessage}
                >
                  Send
                </Button>
              </div>
            </div>

            <div className="w-sm bg-zinc-800 rounded-lg">
              <h3 className="text-xl font-bold p-2 border-b border-zinc-700">
                Players ({players.length})
              </h3>
              <ul className="p-2">
                {players.map((player, index) => (
                  <li key={index} className="border-b border-zinc-700 py-1">
                    {player.username} - {player.status}
                  </li>
                ))}

                <Button
                  onClick={handleClickReadyBtn}
                  className="w-full mt-4 bg-green-600 hover:bg-green-700 hover:cursor-pointer"
                >
                  Ready!
                </Button>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
