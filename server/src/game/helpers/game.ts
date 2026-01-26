import { createDeck, shuffleDeck } from "@/game/helpers/deck.js";
import { getEmptyGrid } from "@/utils/emptyGrid.js";
import { games, io } from "@/server.js";
import type { TCard } from "@shared/types/card.ts";
import type { TPlayer } from "@shared/types/player.ts";
import { broadcastGameState } from "@/game/helpers/socket.js";
import type { TGameState } from "@shared/types/game.ts";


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

      if (row === 1) card.face = "UP";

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

  // flip all cards to face down
  for (const player of Object.values(game.players)) {
    if (!player) {
      continue;
    }
    const username = player.username;
    game.players[username] = {
      ...player,
      grid: player.grid.map((row) => row.map((card) => (card ? { ...card, face: "DOWN" } : null) )),
    } as TPlayer;
  }

  const newGame: TGameState = {
    ...game,
    gamePhaseState: "PLAYING",
    turnState: { state: "WAITING_FOR_PLAY" },
  };
  broadcastGameState("game:update", { game: newGame });
  // io.to(game.roomId).emit("game:update", {
  //   game: newGame,
  // });
  games.set(game.roomId, newGame);
};

export const transitionToCheckDiscardedCardPowerTurnState = (
  roomId: string
) => {
  const game = games.get(roomId);

  if (!game) {
    
    io.to(roomId).emit("game:error", {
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

    checkPowerAndTransitionTurnState(game);
    games.set(roomId, game);
    broadcastGameState("game:update", { game });
    // io.to(roomId).emit("game:update", {
    //   game,
    // });
  }
};

export const checkPowerAndTransitionTurnState = (game: TGameState) => {
  const roomId = game.roomId;

  if (!game) {
    io.to(roomId).emit("game:error", {
      status: "error",
      data: { message: "Game not found" },
    });
    return;
  }

  if (game.turnState.state === "CHECK_DISCARDED_CARD_POWER") {
    const card = game.discardPile[game.discardPile.length - 1];

    if (!card) {
      io.to(roomId).emit("game:error", {
        status: "error",
        data: { message: "No card in discard pile" },
      });
      return;
    }

    if (getCardPower(card) === "NO_POWER") {
      turnToNextPlayer(game);
    } else if (getCardPower(card) === "PEEK") {
      game.turnState = { state: "AWAITING_PEEK_TARGET" };
    } else if (getCardPower(card) === "SPY") {
      game.turnState = { state: "AWAITING_SPY_TARGET" };
    } else if (getCardPower(card) === "SWAP") {
      game.turnState = { state: "AWAITING_SWAP_TARGET" };
    }
  }
  games.set(roomId, game);
};

export const getCardPower = (
  card: TCard
): "NO_POWER" | "PEEK" | "SPY" | "SWAP" => {
  switch (card.rank) {
    case "?":
      throw new Error("Invalid card rank");
    case "A":
      return "NO_POWER";
    case "2":
      return "NO_POWER";
    case "3":
      return "NO_POWER";
    case "4":
      return "NO_POWER";
    case "5":
      return "NO_POWER";
    case "6":
      return "NO_POWER";
    case "7":
      return "PEEK";
    case "8":
      return "PEEK";
    case "9":
      return "SPY";
    case "10":
      return "SPY";
    case "J":
      return "SWAP";
    case "Q":
      return "SWAP";
    case "K":
      return "NO_POWER";
  }
};

export const turnToNextPlayer = (game: TGameState): void => {
  game.currentTurnIndex = (game.currentTurnIndex + 1) % game.turnOrder.length;

  if (game.gameContext.isCaboCalled === game.currentTurnIndex) {
    calculateScores(game);
    return;
  }

  game.turnState = { state: "WAITING_FOR_PLAY" };
};

export const endCardPowerPhase = (game: TGameState): void => {
  turnToNextPlayer(game);
};

export const endPeeknSpyCardPowerPhase = (game: TGameState): void => {
  turnToNextPlayer(game);
  for (const player of Object.values(game.players)) {
    if (!player) {
      continue; 
    }
    const username = player.username;
    game.players[username] = {
      ...player,
      grid: player.grid.map((row) => row.map((card) => (card ? { ...card, face: "DOWN" } : null) )),
    } as TPlayer;
  }
  games.set(game.roomId, game);
  broadcastGameState("game:update", { game });
  // io.to(game.roomId).emit("game:update", {
  //   game,
  // });
};

export const calculateScores = (game: TGameState): void => {
  game.gamePhaseState = "SCORING";
    game.turnState = { state: "SCORING" };

    for (const player of Object.values(game.players)) {
      if (!player) {
        continue;
      }
      const username = player.username;
      game.players[username] = {
        ...player,
        score: player.grid.reduce((acc, row) => acc + row.reduce((acc, card) => acc + (card ? card.value : 0), 0), 0),
        grid: player.grid.map((row) => row.map((card) => (card ? { ...card, face: "UP" } : null) )),
      } as TPlayer;
    }
    games.set(game.roomId, game);
    broadcastGameState("game:update", { game });
    // io.to(game.roomId).emit("game:update", {
    //   game,
    // });
}

export const endGame = (game: TGameState): void => {
  game.gamePhaseState = "GAME_INACTIVE";
  game.turnState = { state: "GAME_INACTIVE" };
  game.roomState = "LOBBY";
  game.gameContext.isCaboCalled = -1;
  game.drawPile = [];
  game.discardPile = [];

  // reset all players to empty grid
  for (const player of Object.values(game.players)) {
    if (!player) {
      continue;
    }
    const username = player.username;
    game.players[username] = {
      ...player,
      grid: getEmptyGrid(),
    } as TPlayer;
  }

  games.set(game.roomId, game);
  broadcastGameState("game:game_end", { game });
  // io.to(game.roomId).emit("game:game_end", {
  //   game,
  // });
};
