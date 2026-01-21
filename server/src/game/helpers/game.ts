import { games } from "@/server.ts";
import { createDeck, shuffleDeck } from "@/game/helpers/deck.ts";
import type { TGameState } from "@shared/types/game.ts";
import { getEmptyGrid } from "@/utils/emptyGrid.ts";

export const initializeGameState: (
  code: string,
  players: Record<string, any>
) => void = (code, players) => {
  if (!games.has(code)) {
    const orderedCardDeck = createDeck(); // Assume this function initializes and returns a deck of cards
    const initGameState: TGameState = {
      roomId: code,
      roomStatus: "READY",
      players: players,
      gamePhaseState: "DEALING",
      turnState: {},
      drawPile: shuffleDeck(orderedCardDeck),
      discardPile: [],
      turnOrder: Object.keys(players),
      currentTurnIndex: 0,
      gameContext: {
        mode: "STANDARD",
        isCaboCalled: -1,
      },
    };

    dealCards(initGameState);
    games.set(code, initGameState);
  }
};

const dealCards = (state: TGameState): void => {
  const players = state.players;
  const deck = state.drawPile;

  for (let cardIndex = 0; cardIndex < 4; cardIndex++) {
    for (let playerKey of Object.keys(players)) {
      const player = players[playerKey];
      if (!player) {
        continue;
      }
      if (!player.grid) {
        player.grid = getEmptyGrid();
      }
      const card = deck.pop();

      if (!card) {
        throw new Error("Deck is out of cards!");
      }

      const row = Math.floor(cardIndex / 2) as 0 | 1;
      const col = (cardIndex % 2) as 0 | 1;

      player.grid[row][col] = card;
    }
  }
};
