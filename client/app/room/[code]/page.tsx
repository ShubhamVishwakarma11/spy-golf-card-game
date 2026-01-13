"use client";

import React, { useEffect } from "react";
import { redirect } from "next/navigation";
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
  const [inputMessage, setInputMessage] = React.useState<string>("");
  const { code } = React.use(params);

  useEffect(() => {
    // check for the username
    (async () => {
      const data = localStorage.getItem("spy-golf-username");
      if (!data) {
        redirect(`/`);
      } else setUsername(data);
    })();
  }, []);

  useEffect(() => {
    socket.on("user:joined", (data) => {
      toast.success(`${data.username} joined the room!`);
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
            setIsJoiningRoom(false);
          } else {
            console.log(response.message);
            reject(new Error(response.message));
            setIsJoiningRoom(false);
            redirect(`/`);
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

  if (isJoiningRoom) {
    return <div className="">Joining room...</div>;
  }

  return (
    <div className="bg-zinc-950 h-screen w-screen flex flex-col items-center justify-center gap-12 p-2 md:p-12">
      <div className=" flex flex-col gap-4 justify-center items-center w-full md:max-w-2/3 max-w-[95%]">
        <div className="flex flex-col gap-4 justify-center items-center w-full">
          <h1 className="text-4xl font-bold">♤♡♧♢ Spy Golf Card Game</h1>
          <h2 className="text-2xl">Room: {code}</h2>
        </div>

        <div className="flex flex-col gap-4 justify-center items-center w-full">
          <h2 className="text-2xl">Welcome, {username}!👋</h2>
          <div className="w-full h-128 rounded-lg flex flex-col gap-4 justify-end items-center md:max-w-2/3 max-w-[95%] bg-zinc-800 overflow-auto px-4 py-2">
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
                    message.username === "You" ? "bg-blue-900" : "bg-zinc-700 "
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
      </div>
    </div>
  );
}
