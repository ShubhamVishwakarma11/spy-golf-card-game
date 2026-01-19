import { games } from "@/server.ts";
import { createDeck, shuffleDeck } from "@/game/helpers/deck.ts";
import type { TGameState } from "@shared/types/game.ts";

export const initializeGameState: (code: string, players: any[]) => void = (
  code,
  players
) => {
  if (!games.has(code)) {
    const orderedCardDeck = createDeck(); // Assume this function initializes and returns a deck of cards
    const initGameState: TGameState = {
      roomId: code,
      roomStatus: "READY",
      players: players.map((p) => ({
        username: p.username,
        grid: null,
        score: 0,
        status: "ready",
      })),
      gamePhaseState: "DEALING",
      turnState: {},
      drawPile: shuffleDeck(orderedCardDeck),
      discardPile: [],
      turnOrder: players.map((p) => p.username),
      currentTurnIndex: 0,
      gameContext: {
        mode: "STANDARD",
        isCaboCalled: -1,
      },
    };
    games.set(code, initGameState);
  }
};
