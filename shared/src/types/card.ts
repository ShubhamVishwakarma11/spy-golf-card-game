export type Suit = | "?" | "hearts" | "diamonds" | "clubs" | "spades";

type Rank =
  | "?"
  | "A"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K";

type CardValue = -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export interface TCard {
  suit: Suit ;
  rank: Rank ;
  value: CardValue;
  face: "UP" | "DOWN" | string;
}
