import type { TCard } from "@shared/types/card.ts"; 

const getCardValue = (rank: TCard["rank"]): TCard["value"] => {
  switch (rank) {
    case "?":
      throw new Error("Invalid card rank");
    case "A":
      return 1;
    case "2":
      return 2;
    case "3":
      return 3;
    case "4":
      return 4;
    case "5":
      return 5;
    case "6":
      return 6;
    case "7":
      return 7;
    case "8":
      return 8;
    case "9":
      return 9;
    case "10":
      return 10;
    case "J":
      return 11;
    case "Q":
      return 12;
    case "K":
      return 13;
  }
};

export const createDeck: () => TCard[] = () => {
  const cards: TCard[] = [];

  const suits: TCard["suit"][] = ["hearts", "diamonds", "clubs", "spades"];
  const ranks: TCard["rank"][] = [
    "A",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "J",
    "Q",
    "K",
  ];

  for (const suit of suits) {
    for (const rank of ranks) {
      const value =
        suit === "diamonds" && rank === "K" ? -1 : getCardValue(rank);

      cards.push({
        suit,
        rank,
        value,
        face: "DOWN",
      });
    }
  }

  return cards;
};

export const shuffleDeck: (deck: TCard[]) => TCard[] = (deck) => {
  const shuffledDeck = [...deck];

  for (let i = shuffledDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    // swap shuffledDeck[i] and shuffledDeck[j]
    [shuffledDeck[i], shuffledDeck[j]] = [shuffledDeck[j]!, shuffledDeck[i]!];
  }

  return shuffledDeck;
};
