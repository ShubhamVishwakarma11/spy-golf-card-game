import { io } from "@/server.js";
import type { TGameState } from "@shared/types/game.ts";
import type { TCard } from "@shared/types/card.ts";
import type { TPlayerGrid } from "@shared/types/player.ts";

export const broadcastGameState = async (eventName: string, payload: any, excludeUsers?: string[]) => {
    const game : TGameState = payload?.game;
    if (!game) {
        return;
    }
    const sockets = await io.in(game.roomId).fetchSockets();

    for (const socket of sockets) {
        if (excludeUsers && excludeUsers.includes(socket.data.user?.username)) {
            continue;
        }
        const personalizedGameState = personalizeGameState(game, socket.data.user?.username);
        socket.emit(eventName, {
            ...payload,
            game: personalizedGameState,
          })
    } 
}

export const personalizeGameState = (game: TGameState, username: string) => {
    const sanitizedGameState: TGameState = JSON.parse(JSON.stringify(game));

    // censor the draw pile
    sanitizedGameState.drawPile = sanitizedGameState.drawPile.map((card: TCard) => ({
        ...card,
        value: 0,
        rank: "?",
        suit: "?",
    })) as TCard[];

    if (game.gamePhaseState !== "SCORING") {
        // censor the grids
        for (const playerKey of Object.keys(sanitizedGameState.players)) {
            
            const player = sanitizedGameState.players[playerKey];
            if (!player) {
                continue;
            }   
            if (player.username === username) {
                player.grid = player.grid.map((row) => row.map((card) => (card ? { ...card, face: card.face === "UP" ? "UP" : "DOWN" } : null))) as TPlayerGrid;

            } else {
                player.grid = player.grid.map((row) => row.map((card) => (card ? { ...card, face: card.face === username ? "UP" : "DOWN" } : null))) as TPlayerGrid;
                player.card_in_hand = null;
            }
            sanitizedGameState.players[playerKey] = player;
        }
    }

    return sanitizedGameState;
}