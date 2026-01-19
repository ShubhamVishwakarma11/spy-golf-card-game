"use client";

import { createContext, useState } from "react";

import { TGameState } from "@/shared/types/game";

interface GameContextType {
  game: TGameState | null;
  setGame: (game: TGameState | null) => void;
}

export const GameContext = createContext<GameContextType | null>(null);

export const GameProvider = ({ children }: { children: React.ReactNode }) => {
  const [game, setGame] = useState<TGameState | null>(null);

  return (
    <GameContext.Provider value={{ game, setGame }}>
      {children}
    </GameContext.Provider>
  );
};
