"use client";

import { useState, useEffect } from "react";
import { CardComponent } from "@/components/card/card";
import { Button } from "@/components/ui/button";
import { useGame } from "@/hooks/useGame";
import { useUsername } from "@/hooks/useUsername";

export default function Page() {
  const {
    game,
    handleDrawCard,
    handleDiscardDrawnCard,
    handleDiscardGridCard,
    handleDumpSelfCard,
    handleDumpOpponentCard,
    handleGiveawayCard,
    handleSpyCardPower,
    handlePeekCardPower,
    handleSwapCardPower,
    handleCallCabo,
    handleEndGame,
  } = useGame();
  const { username } = useUsername();
  const [selectedSwapCard, setSelectedSwapCard] = useState<{ row: number; col: number } | null>(null);

  // Clear selected swap card when turn state changes
  useEffect(() => {
    if (game?.turnState.state !== "AWAITING_SWAP_TARGET") {
      setSelectedSwapCard(null);
    }
  }, [game?.turnState.state]);

  

    

  return (
    <div className="flex items-center justify-center ">
      <div className="flex flex-col items-center gap-4 h-full max-w-4xl bg-zinc-50 px-4 py-2">
        <h1 className="text-2xl">
          {" "}
          Room Code: <span className="font-semibold">{game?.roomId}</span>
        </h1>
        <div className="text-xs">
          <p>
            Room State: <span className="font-semibold">{game?.roomState}</span>
          </p>
          <p>
            Game Phase State:{" "}
            <span className="font-semibold">{game?.gamePhaseState}</span>
          </p>
          <p>
            Turn State:{" "}
            <span className="font-semibold">
              {JSON.stringify(game?.turnState)}
            </span>
          </p>
          <p>
            Current Turn:{" "}
            <span className="font-semibold">
              {game?.turnOrder[game?.currentTurnIndex]}
            </span>
          </p>
          <p> Is CABO called? 
          <span className="font-semibold"> {game?.gameContext.isCaboCalled !== -1 ? "YES" : "NO"}</span></p>

          {game?.gamePhaseState === "SCORING" && (
            <div>
              <h1>Scores</h1>
              <p>The game is over.</p>
              <Button onClick={handleEndGame}>End Game</Button>
              
            </div>
          )}
        </div>

        {/* OTHER PLAYERS INFO */}
        <div className="">
          <p>Players:</p>
          <div className="flex gap-4">
            {Object.keys(game?.players || {}).map((playerKey) => {
              const player = game?.players[playerKey];

              if (!player || playerKey === username) return null;

              return (
                <div
                  key={playerKey}
                  className=" bg-zinc-100 p-2 rounded text-center"
                >
                  {player.grid.map((row, rowIndex) => (
                    <div key={rowIndex} className="flex gap-2">
                      {row.map((card, colIndex) => (
                        <div key={colIndex} className="">
                          <CardComponent card={card} />
                          {game?.turnState.state === "DUMP_CARD_LOBBY" && (
                            <Button
                              onClick={() =>
                                handleDumpOpponentCard({
                                  row: rowIndex,
                                  col: colIndex,
                                  username: playerKey,
                                })
                              }
                            >
                              Dump Card{" "}
                            </Button>
                          )}


                      {game.turnState.state === "AWAITING_SPY_TARGET" && game.turnOrder[game.currentTurnIndex] === username && (
                        <Button
                          onClick={() => handleSpyCardPower({ row: rowIndex, col: colIndex, username: playerKey })}
                        >
                          Spy Card
                        </Button>
                      )}

                      {game.turnState.state === "AWAITING_SWAP_TARGET" &&
                        game.turnOrder[game.currentTurnIndex] === username &&
                        selectedSwapCard !== null && (
                          <Button
                            onClick={() => {
                              handleSwapCardPower(
                                selectedSwapCard,
                                { row: rowIndex, col: colIndex, username: playerKey }
                              );
                              setSelectedSwapCard(null);
                            }}
                          >
                            Swap Card
                          </Button>
                        )}
                        </div>
                      ))}
                    </div>
                  ))}

                  {playerKey} {game?.gamePhaseState === "SCORING" ? `Score: ${game?.players[playerKey]?.score}` : ""}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2">
          <div className="flex flex-col gap-2">
            <p> Draw Pile : {game?.drawPile.length}</p>
            <Button
              onClick={handleDrawCard}
              className=" px-4 py-2 w-18 h-24 bg-blue-500 hover:bg-blue-600 hover:cursor-pointer text-white rounded"
            >
              Draw Card
            </Button>
            <Button className="px-4 py-2 w-18 h-12 bg-blue-500 hover:bg-blue-600 hover:cursor-pointer text-white rounded" onClick={handleCallCabo}> Call Cabo</Button>
          </div>

          <div className="">
            <p> Discard Pile: {game?.discardPile.length}</p>
            {game?.discardPile.length && (
              <div className="">
                <CardComponent
                  card={game.discardPile[game.discardPile.length - 1] || null}
                />
              </div>
            )}
          </div>
        </div>

        {/* SELF INFO */}
        <div className="bg-zinc-100 p-2 rounded text-center">
          <div className="flex mt-4 gap-4">
            <div className="flex flex-col gap-2">
              {game?.players[username]?.grid.map((row, rowIndex) => (
                <div key={rowIndex} className="flex gap-2">
                  {row.map((card, colIndex) => (
                    <div key={colIndex} className="">
                      <CardComponent key={colIndex} card={card} />
                      {game?.turnState.state === "CARD_DRAWN" && (
                        <Button
                          onClick={() =>
                            handleDiscardGridCard(rowIndex, colIndex)
                          }
                        >
                          Discard Grid Card{" "}
                        </Button>
                      )}

                      {game.turnState.state === "DUMP_CARD_LOBBY" && (
                        <Button
                          onClick={() =>
                            handleDumpSelfCard({ row: rowIndex, col: colIndex })
                          }
                        >
                          Dump Card
                        </Button>
                      )}

                      {game.turnState.state === "AWAITING_PEEK_TARGET" && game.turnOrder[game.currentTurnIndex] === username && (
                        <Button
                          onClick={() =>
                            handlePeekCardPower(rowIndex, colIndex)
                          }
                        >
                          Peek Card 
                        </Button>
                      )}


                      {game.turnState.state === "AWAITING_GIVEAWAY_CARD" &&
                        game.turnState.source === username && (
                          <Button
                            onClick={() =>
                              handleGiveawayCard({
                                row: rowIndex,
                                col: colIndex,
                              })
                            }
                          >
                            Giveaway Card
                          </Button>
                        )}

                      {game.turnState.state === "AWAITING_SWAP_TARGET" &&
                        game.turnOrder[game.currentTurnIndex] === username && (
                          <Button
                            onClick={() =>
                              setSelectedSwapCard({ row: rowIndex, col: colIndex })
                            }
                            className={
                              selectedSwapCard?.row === rowIndex &&
                              selectedSwapCard?.col === colIndex
                                ? "bg-blue-600"
                                : ""
                            }
                          >
                            {selectedSwapCard?.row === rowIndex &&
                            selectedSwapCard?.col === colIndex
                              ? "Selected"
                              : "Select to Swap"}
                          </Button>
                        )}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {game?.players[username]?.card_in_hand && (
              <div className="">
                <p>Card in Hand: </p>
                <CardComponent card={game?.players[username]?.card_in_hand} />
                {game?.turnState.state === "CARD_DRAWN" && (
                  <Button onClick={handleDiscardDrawnCard}>
                    Discard Drawn Card
                  </Button>
                )}
              </div>
            )}
          </div>
          <p>{username} {game?.gamePhaseState === "SCORING" ? `Score: ${game?.players[username]?.score}` : ""}</p>
        </div>
      </div>
    </div>
  );
}
