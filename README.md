# 🕵️‍♂️ Spy Golf - Game Logic & State Architecture

This document outlines the core logic for the Spy Golf multiplayer card game. The backend logic is driven by a **Hierarchical State Machine (HSM)** to ensure server authority, prevent illegal moves, and manage the complex "Power Card" interactions.

## 🧠 The State Machine Architecture

The game logic is divided into three nested levels of abstraction. This ensures that a global event (like a game expiring) can happen without conflicting with low-level logic (like swapping a card).

![Spy Golf FSM Diagram](./docs/FSM.jpg)
_(Diagram generated via Excalidraw)_

---

### 🟢 Level 1: Room Lifecycle (The "Meta" Layer)

**Responsibility:** Manages the connection status and room validity.

- **`WAITING`**: The lobby is open. Players can join, leave, and toggle "Ready".
- **`READY`**: All players are ready. The host can launch the game.
- **`GAME_ACTIVE`**: The room is locked, and the **Game Loop** (Level 2) takes over.
- **`GAME_OVER`**: Scores are final. Users can choose to "Rematch" or "Exit".
- **`EXPIRE`**: Cleanup state for inactive rooms to free up server memory.

---

### 🟠 Level 2: The Round Loop

**Responsibility:** Cycles through the phases of a single round of Golf.

- **`DEALING_CARDS`**: System animation state (1-2s). Deck is shuffled, and hands are distributed.
- **`PLAYING_TURNS`**: The main interaction loop where **Turn Logic** (Level 3) executes.
- **`SCORING`**: Triggered when a player "Knocks" (Calls Cabo) or the deck runs out. Scores are calculated, and the leaderboard is updated.
- **`GAME_ENDED`**: Checks if the total round limit is reached. If not, loops back to `DEALING`.

---

### 🟡 Level 3: Turn Execution (The Core Logic)

**Responsibility:** Validates the specific moves of the active player.

#### 1. The Draw Phase

The turn begins in **`WAITING_FOR_PLAY`**. The player has two choices:

- **Draw Card:** Transitions to `CARD_DRAWN`.
- **Call Cabo:** Transitions immediately to `TURN_END` (initiating the final round for others).

#### 2. The Decision Phase

Once a card is drawn (`CARD_DRAWN`), the player must decide:

- **Swap:** Exchange the drawn card with one in their grid -> `SWAPPED_WITH_GRID`.
- **Discard:** Throw the drawn card away -> `DISCARDED_DRAWN_CARD`.

#### 3. The Power Phase (`CHECK_DISCARDED_CARD_POWER`)

If a card is discarded, the system checks its rank to see if a "Spy Power" triggers.

- **No Power (A-6, K):** Turn ends immediately.
- **Peek Power:** Player can secretly view one of their own cards.
- **Spy Power:** Player can secretly view an opponent's card.
- **Swap Power:** Player can blind-swap a card with an opponent.

> **Note:** There is a **10-second inactivity timer** in the `DUMP_CARD_LOBBY` state. If the player does not act, the turn automatically proceeds to the power check or ends.

---

