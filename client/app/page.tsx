"use client";

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

const socket: Socket = io("http://localhost:8080");

export default function Home() {
  const [messages, setMessages] = useState<{ id: string; msg: string }[]>([]);
  const [input, setInput] = useState<string>("");

  // useEffect to handle incoming messages
  useEffect(() => {
    socket.on("message", ({ id, msg }: { id: string; msg: string }) => {
      setMessages((prevMessages) => [...prevMessages, { id, msg }]);
    });

    return () => {
      socket.off("message");
    };
  }, []);

  // send message function
  const sendMessage = () => {
    if (input.trim() === "") return;
    socket.emit("message", input);
    setMessages((prevMessages) => [...prevMessages, { id: "You", msg: input }]);
    setInput("");
  };

  return (
    <div className="flex flex-col gap-5 min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      Hello to my Spy Golf Card Game!
      <div className="flex items-center justify-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="rounded border border-zinc-300 p-2 dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          onClick={sendMessage}
          className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
        >
          Send
        </button>
      </div>
      <div className="mt-5 w-full max-w-md">
        <h2 className="mb-2 text-lg font-semibold">Messages:</h2>
        <div className="h-64 w-full overflow-y-auto rounded border border-zinc-300 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
          {messages.map((message, index) => (
            <div key={index} className="mb-2">
              <strong>{message.id}:</strong> {message.msg}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
