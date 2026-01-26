import type { TPlayerGrid } from "@shared/types/player.ts";

export const getEmptyGrid = (): TPlayerGrid => {
  return [
    [null, null],
    [null, null],
  ];
};
