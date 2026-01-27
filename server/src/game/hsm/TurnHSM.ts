import type { THSMParams, THSMResponse } from "@shared/types/hsm.ts";
import {
  checkPowerAndTransitionTurnState,
  endPeeknSpyCardPowerPhase,
  transitionToCheckDiscardedCardPowerTurnState,
  turnToNextPlayer,
} from "@/game/helpers/game.js";

export const TurnHSM: ({ game, user, action }: THSMParams) => THSMResponse = ({
  game,
  user,
  action,
}) => {
  const player = game.players[user!.username];
  if (!player) {
    return {
      callbackPayload: {
        status: "error",
        data: { message: "Player not found in game" },
      },
    };
  }

  console.log(
    `TurnHSM: Handling action ${action.type} for player ${
      user!.username
    } in room ${user!.code}: Turn State - ${game.turnState.state}`
  );

  // HSM Level - 03 : Handles Turns Related Actions
  switch (game.turnState.state) {
    case "WAITING_FOR_PLAY": {
      switch (action.type) {
        case "DRAW_CARD": {
          if (user!.username !== game.turnOrder[game.currentTurnIndex]) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Not your turn to draw a card" },
              },
            };
          }
          // Handle play card action
          const card = game.drawPile.pop();

          if (!card) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No cards left in draw pile" },
              },
            };
          }

          // Add card to player's card_in_hand
          const player = game.players[user!.username];

          if (!player) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Player not found in game" },
              },
            };
          }

          game.players[user!.username] = {
            ...player,
            card_in_hand: {...card, face: "UP"},
          };

          game.turnState = { state: "CARD_DRAWN" };

          console.log(
            `Player ${user!.username} drew a card in room ${user!.code}: `,
            card
          );

          return {
            game,
            eventPayload: {
              name: "game:card_drawn",
              data: {
                username: user!.username,
                card,
                game,
              },
            },
            callbackPayload: {
              status: "ok",
              data: { message: "Card drawn successfully", card, game },
            },
          };
        }

        case "CALL_CABO": {
          const player = game.players[user!.username];
          if (!player) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Player not found" },
              },
            };
          }

          if (user!.username !== game.turnOrder[game.currentTurnIndex]) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Not your turn" },
              },
            };
          }

          game.gameContext.isCaboCalled = game.currentTurnIndex;

          turnToNextPlayer(game);

          return {
            game,
            callbackPayload: {
              status: "ok",
              data: { message: "Cabo called successfully", game },
            },
            eventPayload: {
              name: "game:update",
              data: { game, username: user!.username },
            },
          };
        }

        default: {
          return {
            callbackPayload: {
              status: "error",
              data: {
                message: `Invalid action ${action.type} in WAITING_FOR_PLAY state`,
              },
            },
          };
        }
      }
    }

    case "CARD_DRAWN": {
      switch (action.type) {
        case "DISCARD_DRAWN_CARD": {
          const player = game.players[user!.username];

          if (user.username !== game.turnOrder[game.currentTurnIndex]) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Not your turn to discard a card" },
              },
            };
          }

          if (!player || !player.card_in_hand) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card in hand to discard" },
              },
            };
          }

          // Add card to discard pile
          game.discardPile.push({
            ...player.card_in_hand,
            face: "UP",
          });

          // Remove card from player's card_in_hand
          game.players[user!.username] = {
            ...player,
            card_in_hand: null,
          };

          game.turnState = { state: "DUMP_CARD_LOBBY" };

          setTimeout(() => {
            transitionToCheckDiscardedCardPowerTurnState(user!.code);
          }, 10000);

          return {
            game,
            eventPayload: {
              name: "game:card_discarded",
              data: {
                game,
                username: user!.username,
              },
            },
            callbackPayload: {
              status: "ok",
              data: { message: "Card discarded successfully", game },
            },
          };
        }

        case "DISCARD_GRID_CARD": {
          const player = game.players[user!.username];

          if (user.username !== game.turnOrder[game.currentTurnIndex]) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Not your turn to discard a card" },
              },
            };
          }

          if (!player || !player.card_in_hand) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card in hand to discard" },
              },
            };
          }

          const { row, col }: { row: 0 | 1; col: 0 | 1 } = action.payload;

          if (row < 0 || row > 1 || col < 0 || col > 1) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Invalid grid position" },
              },
            };
          }

          const card = player.grid[row]?.[col];

          if (!card) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card at specified grid position" },
              },
            };
          }

          if (!player.card_in_hand) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card in hand to place on grid" },
              },
            };
          }

          // Place the discarded grid card into the discard pile
          game.discardPile.push({
            ...card,
            face: "UP",
          });

          // Place the card from hand into the grid
          player.grid[row][col] = {...player.card_in_hand, face: "DOWN"};
          player.card_in_hand = null;

          game.turnState = { state: "DUMP_CARD_LOBBY" };

          setTimeout(() => {
            transitionToCheckDiscardedCardPowerTurnState(user!.code);
          }, 10000);

          return {
            game,
            callbackPayload: {
              status: "ok",
              data: {
                message: "Grid card discarded and replaced successfully",
                game,
              },
            },
            eventPayload: {
              name: "game:card_discarded",
              data: {
                game,
                username: user!.username,
              },
            },
          };
        }

        default: {
          return {
            callbackPayload: {
              status: "error",
              data: {
                message: `Invalid action ${action.type} in CARD_DRAWN state`,
              },
            },
          };
        }
      }
    }

    case "DUMP_CARD_LOBBY": {
      switch (action.type) {
        case "DUMP_SELF_CARD": {
          const player = game.players[user!.username];

          if (!player) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Player not found" },
              },
            };
          }

          const { row, col }: { row: 0 | 1; col: 0 | 1 } = action.payload;

          if (row < 0 || row > 1 || col < 0 || col > 1) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Invalid grid position" },
              },
            };
          }

          const card = player.grid[row]?.[col];

          const discardedCard = game.discardPile[game.discardPile.length - 1];

          if (!card) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card at specified grid position" },
              },
            };
          }

          if (!discardedCard) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card in discard pile to compare" },
              },
            };
          }

          if (discardedCard.rank !== card.rank) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Card ranks do not match" },
              },
            };
          }

          game.discardPile.push({
            ...card,
            face: "UP",
          });

          player.grid[row][col] = null;

          // game.turnState = { state: "PLAYER_DUMP_SELF_CARD" };

          return {
            game,
            callbackPayload: {
              status: "ok",
              data: {
                message: "Self card dumped successfully",
                game,
              },
            },
            eventPayload: {
              name: "game:update",
              data: {
                game,
                username: user!.username,
              },
            },
          };
        }

        case "DUMP_OPPONENT_CARD": {
          const player = game.players[user!.username];

          if (!player) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Player not found" },
              },
            };
          }

          const target: { username: string; row: 0 | 1; col: 0 | 1 } =
            action.payload;
          const { row, col } = target;

          const targetPlayer = game.players[target.username];

          if (!targetPlayer) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Target player not found" },
              },
            };
          }

          if (row < 0 || row > 1 || col < 0 || col > 1) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Invalid grid position" },
              },
            };
          }

          const card = targetPlayer.grid[row]?.[col];
          const discardedCard = game.discardPile[game.discardPile.length - 1];

          if (!card) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card at specified grid position" },
              },
            };
          }

          if (!discardedCard) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card in discard pile to compare" },
              },
            };
          }

          if (discardedCard.rank !== card.rank) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Card ranks do not match" },
              },
            };
          }

          game.discardPile.push({
            ...card,
            face: "UP",
          });
          targetPlayer.grid[row][col] = null;

          game.turnState = {
            state: "AWAITING_GIVEAWAY_CARD",
            target,
            source: user!.username,
          };

          return {
            game,
            eventPayload: {
              name: "game:card_discarded",
              data: {
                game,
                username: user!.username,
              },
            },
            callbackPayload: {
              status: "ok",
              data: {
                message: "Opponent card dumped successfully",
                game,
              },
            },
          };
        }

        default: {
          return {
            callbackPayload: {
              status: "error",
              data: {
                message: `Invalid action ${action.type} in DUMP_CARD_LOBBY state`,
              },
            },
          };
        }
      }
    }

    case "AWAITING_GIVEAWAY_CARD": {
      switch (action.type) {
        case "GIVEAWAY_CARD": {
          const player = game.players[user!.username];

          if (!player) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Player not found" },
              },
            };
          }

          const { row, col }: { row: 0 | 1; col: 0 | 1 } = action.payload;

          if (row < 0 || row > 1 || col < 0 || col > 1) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Invalid grid position" },
              },
            };
          }

          if (player.grid[row][col] === null) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Grid position is empty" },
              },
            };
          }

          const target = game.turnState.target;
          const targetRow: 0 | 1 = target.row;
          const targetCol: 0 | 1 = target.col;
          const targetPlayer = game.players[target.username];

          if (!targetPlayer) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Target player not found" },
              },
            };
          }

          targetPlayer.grid[targetRow][targetCol] = player.grid[row][col];
          player.grid[row][col] = null;

          game.turnState = {
            state: "CHECK_DISCARDED_CARD_POWER",
          };

          checkPowerAndTransitionTurnState(game);

          return {
            game,
            eventPayload: {
              name: "game:update",
              data: {
                game,
                fromUsername: user!.username,
                toUsername: target.username,
              },
            },
            callbackPayload: {
              status: "ok",
              data: {
                message: "Card given away to empty slot successfully",
                game,
              },
            },
          };
        }

        default: {
          return {
            callbackPayload: {
              status: "error",
              data: {
                message: `Invalid action ${action.type} in PLAYER_DUMP_OPPONENT_CARD state`,
              },
            },
          };
        }
      }
    }

    case "AWAITING_PEEK_TARGET": {
      switch (action.type) {
        case "PEEK_CARD_POWER": {
          const player = game.players[user!.username];

          if (!player) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Player not found" },
              },
            };
          }

          const { row, col }: { row: 0 | 1; col: 0 | 1 } = action.payload;

          if (row < 0 || row > 1 || col < 0 || col > 1) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Invalid grid position" }, 
              },
            };
          }

          const card = player.grid[row]?.[col];

          if (!card) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card at specified grid position" },
              },
            };
          }

          const oldGame = game;

          player.grid[row][col] = {
            ...card,
            face: "UP",
          }
          
          game.turnState = {
            state: "PEEK_CARD_POWER_USED"
          }

          setTimeout(() => {
            endPeeknSpyCardPowerPhase(oldGame); 
          }, 5000);

          return {
            game,
            callbackPayload: {
              status: "ok",
              data: { 
                message: "Card peeked successfully",
                game,
              },
            },
            eventPayload: {
              name: "game:update",
              data: {
                game,
                username: user!.username,
              },
            },
          };
        }

        default: {
          return {
            callbackPayload: {
              status: "error",
              data: { message: `Invalid action ${action.type} in AWAITING_PEEK_TARGET state` },
            },
          };
        }
      }
    }

    case "AWAITING_SPY_TARGET": {
      switch (action.type) {
        case "SPY_CARD_POWER": {
          const player = game.players[user!.username];

          if (!player) {
            return {
              callbackPayload: { 
                status: "error",
                data: { message: "Player not found" },
              },
            };
          }

          if (user!.username !== game.turnOrder[game.currentTurnIndex]) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Not your turn to spy a card" },
              },
            };
          }

          const target: { username: string; row: 0 | 1; col: 0 | 1 } =
            action.payload;
          const { row, col } = target;

          console.log("Target:", target.username, "Row:", row, "Col:", col);

          const targetPlayer = game.players[target.username];

          if (!targetPlayer) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Target player not found" },
              },
            };
          }

          if (row < 0 || row > 1 || col < 0 || col > 1) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Invalid grid position" },
              },
            };
          }

          const card = targetPlayer.grid[row]?.[col];

          if (!card) {
            return {
              callbackPayload
              : {
                status: "error",
                data: { message: "No card at specified grid position" },
              },
            };
          }

          const oldGame = game;

          targetPlayer.grid[row][col] = {
            ...card,
            face: user!.username,
          };


          game.turnState = {
            state: "SPY_CARD_POWER_USED"
          }

          setTimeout(() => {
            endPeeknSpyCardPowerPhase(oldGame);
          }, 5000);

          return {
            game,
            callbackPayload: {
              status: "ok",
              data: { message: "Card spied successfully", game },
            },
            eventPayload: {
              name: "game:update",
              data: {
                game,
                username: user!.username,
              },
            },
          };
        }

        default: {
          return {
            callbackPayload: {
              status: "error",
              data: { message: `Invalid action ${action.type} in AWAITING_SPY_TARGET state` },
            },
          };
        }
      }

    }

    case "AWAITING_SWAP_TARGET": {
      switch (action.type) {
        case "SWAP_CARD_POWER": {
          const player = game.players[user!.username];

          if (!player) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Player not found" },
              },
            };
          }

          if (user!.username !== game.turnOrder[game.currentTurnIndex]) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Not your turn to swap a card" },
              },
            };
          }

          const {self, target} : {self: {row: 0 | 1; col: 0 | 1}; target: {row: 0 | 1; col: 0 | 1; username: string}} = action.payload;

          const targetPlayer = game.players[target.username];
          if (!targetPlayer) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Target player not found" },
              },  
            };
          }
          if (self.row < 0 || self.row > 1 || self.col < 0 || self.col > 1) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Invalid grid position" },
              },
            };
          }
          
          if (target.row < 0 || target.row > 1 || target.col < 0 || target.col > 1) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "Invalid grid position" },
              },
            };
          }

          const selfCard = player.grid[self.row][self.col];
          const targetCard = targetPlayer.grid[target.row][target.col];

          if (!selfCard) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card at specified grid position" },
              },
            };
          }

          if (!targetCard) {
            return {
              callbackPayload: {
                status: "error",
                data: { message: "No card at specified grid position" },
              },
            };
          }

          player.grid[self.row][self.col] = targetCard;
          targetPlayer.grid[target.row][target.col] = selfCard;

          turnToNextPlayer(game); // Transition to next player

          return {
            game,
            callbackPayload: {
              status: "ok",
              data: { message: "Card swapped successfully", game },
            },
            eventPayload: {
              name: "game:update",
              data: {
                game,
                username: user!.username,
              },
            },
          };
        }
      }
    }
  }

  return { game };
};
