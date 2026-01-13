/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import { useEffect, useState } from "react";
import { redirect } from "next/navigation";
import { toast } from "sonner";
import { io, Socket } from "socket.io-client";

const socket: Socket = io("http://localhost:8080");

export default function Home() {
  const [username, setUsername] = useState<string>("");
  const [roomCode, setRoomCode] = useState<string>("");

  useEffect(() => {
    (async () => {
      const data = localStorage.getItem("spy-golf-username");
      if (data) {
        setUsername(data);
      }
    })();
  }, []);

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) {
      toast.error("Please enter a username");
      return;
    }
    if (roomCode.length !== 6) {
      toast.error("Please enter a valid room code");
      return;
    }
    await localStorage.setItem("spy-golf-username", username);
    redirect(`/room/${roomCode}`);

    // Logic to join room
    
  };

  return (
    <div className="bg-zinc-950 h-screen w-screen flex flex-col items-center justify-center gap-12 p-2 md:p-12">
      <div className=" flex flex-col gap-4 justify-center items-center w-full md:max-w-2/3 max-w-[95%]">
        <h1 className="text-5xl font-bold">♤♡♧♢ Spy Golf Card Game</h1>
        <p className="text-xl">
          Enter a username and join or create a game room.
        </p>
      </div>
      <div className="w-full flex flex-col gap-4 justify-center items-center md:max-w-2/3 max-w-[95%]">
        <div className="flex justify-center items-center md:w-3/4 w-full gap-4">
          <Label htmlFor="username" className="text-2xl w-3/4  ">
            1. Enter your Username 👉
          </Label>
          <Input
            id="username"
            placeholder="Username"
            className="text-lg"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <h2 className="text-2xl  mt-4">
          2. Join a Room with a Room Code or Create a New Room
        </h2>
        <div className="mt-2 flex flex-col justify-center items-center gap-10">
          <div className="join flex md:flex-row  flex-col justify-center items-center gap-4">
            <div className="">
              <InputOTP
                maxLength={6}
                pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
                value={roomCode}
                onChange={(val) => {
                  setRoomCode(val);
                }}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} className="w-12 h-12 text-lg" />
                  <InputOTPSlot index={1} className="w-12 h-12 text-lg" />
                  <InputOTPSlot index={2} className="w-12 h-12 text-lg" />
                  <InputOTPSlot index={3} className="w-12 h-12 text-lg" />
                  <InputOTPSlot index={4} className="w-12 h-12 text-lg" />
                  <InputOTPSlot index={5} className="w-12 h-12 text-lg" />
                </InputOTPGroup>
              </InputOTP>
            </div>
            <Button
              size="lg"
              className="bg-emerald-600 hover:bg-emerald-700 hover:cursor-pointer"
              onClick={handleJoinRoom}
            >
              <span className="text-white text-lg">Join Room</span>
            </Button>
          </div>
          <div className="">
            <p>or</p>
          </div>
          <div className="create">
            <Button
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 hover:cursor-pointer"
            >
              <span className="text-white text-lg">Create Room</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
