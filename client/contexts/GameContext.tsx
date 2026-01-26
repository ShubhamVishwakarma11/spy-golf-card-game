"use client";

import { createContext, useEffect, useState } from "react";

import { TGameState } from "@/shared/types/game";
import { socket } from "@/lib/socket";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface GameContextType {
  game: TGameState | null;
  handleDrawCard: () => void;
  handleDiscardDrawnCard: () => void;
  handleDiscardGridCard: (row: number, col: number) => void;
  handleDumpSelfCard: (target: { row: number; col: number }) => void;
  handleDumpOpponentCard: (target: {
    row: number;
    col: number;
    username: string;
  }) => void;
  handleGiveawayCard: (target: { row: number; col: number }) => void;
  handlePeekCardPower: (row: number, col: number) => void;
  handleSpyCardPower: (target: { row: number; col: number; username: string }) => void;
  handleSwapCardPower: (self: { row: number; col: number }, target: { row: number; col: number; username: string }) => void;
  handleCallCabo: () => void;
  handleEndGame: () => void;
  setGame: (game: TGameState | null) => void;
}

export const GameContext = createContext<GameContextType | null>(null);

export const GameProvider = ({ children }: { children: React.ReactNode }) => {
  const [game, setGame] = useState<TGameState | null>(null);
  const router = useRouter();

  // Event Listeners
  useEffect(() => {
    socket.on("game:update", (data) => {
      console.log("Received game update:", data.game);
      setGame(data.game);
    });

    socket.on("game:card_drawn", (data) => {
      toast.success(`${data.username} drew a card.`);
    });

    socket.on("game:card_discarded", (data) => {
      toast.success(`${data.username} discarded a card.`);
      setGame(data.game);
      console.log("Updated game state after discard:", data.game);
    });

    socket.on("game:game_end", (data) => {
      toast.success("The game has ended.");
      setGame(data.game);
      router.push(`/room/${game?.roomId}`);
      console.log("Updated game state after game end:", data.game);
    });

    socket.on("game:error", (data) => {
      toast.error(data.message);
    });

    return () => {
      socket.off("game:update");
      socket.off("game:card_drawn");
      socket.off("game:card_discarded");
      socket.off("game:error");
      socket.off("game:game_end");
    };
  }, []);

  const handleDrawCard = () => {
    socket.emit(
      "game:action",
      { type: "DRAW_CARD" },
      (response: { status: string; data: any }) => {
        if (response.status === "ok") {
          console.log("Card drawn successfully", response.data.card);
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  const handleDiscardDrawnCard = () => {
    socket.emit(
      "game:action",
      { type: "DISCARD_DRAWN_CARD" },
      (response: { status: string; data: any }) => {
        if (response.status === "ok") {
          console.log("Card discarded successfully", response.data.card);
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  const handleDiscardGridCard = (row: number, col: number) => {
    socket.emit(
      "game:action",
      { type: "DISCARD_GRID_CARD", payload: { row, col } },
      (response: { status: string; data: any }) => {
        if (response.status === "ok") {
          console.log("Grid card discarded successfully", response.data.card);
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  const handleDumpSelfCard = (target: { row: number; col: number }) => {
    socket.emit(
      "game:action",
      {
        type: "DUMP_SELF_CARD",
        payload: target,
      },
      (response: { status: string; data: any }) => {
        if (response.status === "ok") {
          console.log("Card dumped successfully", response.data.card);
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  const handleDumpOpponentCard = (target: {
    row: number;
    col: number;
    username: string;
  }) => {
    socket.emit(
      "game:action",
      {
        type: "DUMP_OPPONENT_CARD",
        payload: target,
      },
      (response: { status: string; data: any }) => {
        if (response.status === "ok") {
          console.log(
            "Opponent's card dumped successfully",
            response.data.card
          );
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  const handleGiveawayCard = ({ row, col }: { row: number; col: number }) => {
    socket.emit(
      "game:action",
      { type: "GIVEAWAY_CARD", payload: { row, col } },
      (response: { status: string; data: any }) => {
        if (response.status === "ok") {
          console.log("Card given away successfully", response.data.card);
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  const handlePeekCardPower = (row: number, col: number) => {
    socket.emit(
      "game:action",
      { type: "PEEK_CARD_POWER", payload: { row, col } },
      (response: { status: string; data: any }) => {
        if (response.status === "ok") {
          console.log("Card peeked successfully");
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  const handleSpyCardPower = ( target: { row: number; col: number; username: string }) => {
    socket.emit(
      "game:action",
      { type: "SPY_CARD_POWER", payload:  target  },
      (response: { status: string; data: any }) => { 
        if (response.status === "ok") {
          console.log("Card spied successfully");
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  const handleSwapCardPower = (self: { row: number; col: number }, target: { row: number; col: number; username: string }) => {
    socket.emit(
      "game:action",
      { type: "SWAP_CARD_POWER", payload: { self, target } },
      (response: { status: string; data: any }) => {
        if (response.status === "ok") {
          console.log("Card swapped successfully");
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  const handleCallCabo = () => {
    socket.emit(
      "game:action",
      { type: "CALL_CABO" },
      (response: { status: string; data: any }) => {
        if (response.status === "ok") {
          console.log("Cabo called successfully");
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  const handleEndGame = () => {
    socket.emit(
      "game:action",
      { type: "END_GAME" },
      (response: { status: string; data: any }) => {
        if (response.status === "ok") {
          console.log("Game ended successfully");
          setGame(response.data.game);
        } else {
          toast.error(response.data.message);
        }
      }
    );
  };

  return (
    <GameContext.Provider
      value={{
        game,
        handleDrawCard,
        handleDiscardDrawnCard,
        handleDiscardGridCard,
        handleDumpSelfCard,
        handleDumpOpponentCard,
        handleGiveawayCard,
        handlePeekCardPower,
        handleSpyCardPower,
        handleSwapCardPower,
        handleCallCabo,
        handleEndGame,
        setGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};
