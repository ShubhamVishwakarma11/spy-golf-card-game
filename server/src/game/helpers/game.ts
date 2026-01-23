import type { TGameState } from "@shared/types/game.ts";
import { createDeck, shuffleDeck } from "@/game/helpers/deck.ts";
import { getEmptyGrid } from "@/utils/emptyGrid.ts";
import { games, io } from "@/server.ts";

export const initializeGameState: (code: string) => TGameState = (code) => {
  console.log("Initializing game state for room:", code);
  const initGameState: TGameState = {
    roomId: code,
    roomState: "LOBBY",
    players: {},
    gamePhaseState: "GAME_INACTIVE",
    turnState: {},
    drawPile: [],
    discardPile: [],
    turnOrder: [],
    currentTurnIndex: 0,
    gameContext: {
      mode: "STANDARD",
      isCaboCalled: -1,
    },
  };
  return initGameState;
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

export const startGame = (game: TGameState): TGameState => {
  let newGame: TGameState = {
    ...game,
    roomState: "GAME_ACTIVE",
    gamePhaseState: "DEALING",
    turnOrder: Object.keys(game.players),
    currentTurnIndex: 0,
    drawPile: shuffleDeck(createDeck()),
  };
  dealCards(newGame);
  return newGame;
};

export const endCardMemorizationPhase = (game: TGameState): void => {
  console.log(`Ending memorization phase for room ${game.roomId}`);

  const newGame: TGameState = {
    ...game,
    gamePhaseState: "PLAYING",
    turnState: { state: "WAITING_FOR_PLAY" },
  };
  io.to(game.roomId).emit("game:update", {
    game: newGame,
  });
  games.set(game.roomId, newGame);
};

export const transitionToCheckDiscardedCardPowerTurnState = (
  roomId: string
) => {
  const game = games.get(roomId);

  if (!game) {
    io.to(roomId).emit("game:update", {
      status: "error",
      data: { message: "Game not found" },
    });
    return;
  }

  if (
    game.turnState.state === "DUMP_CARD_LOBBY" ||
    game.turnState.state === "PLAYER_DUMP_SELF_CARD"
  ) {
    game.turnState = { state: "CHECK_DISCARDED_CARD_POWER" };
    io.to(roomId).emit("game:update", {
      game,
    });
    games.set(roomId, game);
  }
};
