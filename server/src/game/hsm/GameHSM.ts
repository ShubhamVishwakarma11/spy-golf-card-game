import type { TGameState } from "@shared/types/game.ts";
import type { TGameAction } from "@shared/types/game.ts";

export const GameHSM: (
  game: TGameState,
  user: {
    username: string;
    code: string;
  },
  action: TGameAction
) => TGameState = (game, user, action) => {
  // HSM Level - 02 : Handles Game Phase Related Actions
  switch (game.gamePhaseState) {
  }
  return game;
};
