# Spy Golf - AI Coding Agent Instructions

## Project Overview

**Spy Golf** is a multiplayer card game with a **monorepo architecture** (pnpm workspaces) featuring:

- **Client**: Next.js 16 (React 19) with real-time WebSocket communication
- **Server**: Express + Socket.IO for game logic and state management
- **Shared**: TypeScript types and game constants consumed by both client and server

## Architecture & Core Concepts

### 1. Hierarchical State Machine (HSM)

The game logic is **server-authoritative** using a three-level state machine:

**Level 1 - Room Lifecycle**: `WAITING` → `READY` → `GAME_ACTIVE` → `GAME_OVER` → `EXPIRE`

- Manages lobby connections, player readiness, and room validity
- Reference: [README.md](../../README.md#-level-1-room-lifecycle)

**Level 2 - Round Loop**: `DEALING_CARDS` → `PLAYING_TURNS` → `SCORING` → `GAME_ENDED`

- Cycles through rounds; scores are calculated when a player "Knocks" or deck runs out
- Reference: [README.md](../../README.md#-level-2-the-round-loop)

**Level 3 - Turn Execution**: `WAITING_FOR_PLAY` → `CARD_DRAWN` → `SWAPPED_WITH_GRID`/`DISCARDED_DRAWN_CARD` → `CHECK_DISCARDED_CARD_POWER` → `TURN_END`

- Validates individual player moves and triggers "Spy Power" effects (Peek, Spy, Swap)
- 10-second inactivity timer in `DUMP_CARD_LOBBY` state auto-advances turns
- Reference: [README.md](../../README.md#-level-3-turn-execution)

### 2. Monorepo Structure

```
root (pnpm workspace root)
├── client/          # Next.js frontend (dev: pnpm run dev)
├── server/          # Express + Socket.IO (dev: pnpm run dev)
├── shared/          # Shared types & constants (built to dist/)
```

**Key Convention**: Client and server depend on `@spy-golf/shared` for type safety. Always export shared types from [shared/src/index.ts](../../shared/src/index.ts).

### 3. Communication Pattern

**Socket.IO Events** (bidirectional):

- Client emits actions (e.g., `room:join`, `user:ready`, game moves)
- Server validates on auth state machine and broadcasts updates to room
- Reference: [server/src/server.ts](../../server/src/server.ts) - search for `socket.on(` patterns

**Data Flow**: Client → Socket.IO → Server (validates HSM) → Broadcasts to room → Client updates UI

## Development Workflows

### Build & Run

**Development (all workspaces)**:

```bash
pnpm install          # Install all dependencies
pnpm run dev          # Runs client (port 3000) and server (port 8080) in parallel
```

**Individual workspace**:

```bash
pnpm -F @spy-golf/shared run build   # Builds shared types
pnpm -F client run dev               # Client only
pnpm -F server run dev               # Server only (uses nodemon + tsx)
```

**Production**:

```bash
pnpm run build        # Builds all workspaces
pnpm -F server run start              # Starts production server
```

### Key Conventions

- **Shared Types**: All game types live in [shared/src/types/](../../shared/src/types/). Import via `@spy-golf/shared`.
- **Game Rules**: Card values, power card effects defined in [shared/src/constants/rules.ts](../../shared/src/constants/rules.ts).
- **Client State**: Uses `useRouter()` for navigation; Socket.IO for real-time state (not a state management lib like Redux).
- **Server State**: In-memory `Map<string, Lobby>` for active rooms; no persistent database yet.

### File Organization Patterns

**Client (Next.js App Router)**:

- Route segments: `app/room/[code]/page.tsx` for dynamic room pages
- UI components: `components/ui/` (Radix-based, shadcn/ui style)
- Utilities: `lib/utils.ts` for helpers

**Server**:

- Entry point: [server/src/server.ts](../../server/src/server.ts)
- Socket handlers organized by event prefix (e.g., `room:*`, `user:*`, game moves)

**Shared**:

- Types: [shared/src/types/card.ts](../../shared/src/types/card.ts) defines `Card`, `Suit`
- Constants: [shared/src/constants/rules.ts](../../shared/src/constants/rules.ts) for game rules

## Critical Integration Points

1. **Room Code Validation**: Must be exactly 6 characters (alphanumeric). Enforced in [server/src/server.ts](../../server/src/server.ts) `room:join` handler.
2. **Player State Tracking**: Server stores `{ username, code, status }` per socket; keyed by username in lobby.
3. **Power Card Resolution**: When a card with rank 7-10, Q, or J is discarded, trigger power check **before** turn ends.
4. **Inactivity Timeout**: 10-second timer in `DUMP_CARD_LOBBY` must auto-advance (configurable).

## UI Framework & Styling

- **Next.js 16** with App Router; no pages/ directory
- **TailwindCSS 4** for styling
- **Radix UI + shadcn/ui** component library (Button, Input, Label, InputOTP)
- **Sonner** for toast notifications
- **Lucide React** for icons

## External Dependencies & Deployment

- **Runtime**: Node.js (server uses ES modules, `"type": "module"`)
- **Env Vars**: `PORT` (default 8080), `CORS_ORIGIN` configured for `http://localhost:3000`
- **Socket.IO Admin UI**: Available at `/admin` (not yet fully integrated)

## Patterns to Preserve

1. **Type Safety**: All game events and room data should use shared types from `@spy-golf/shared`
2. **Server Authority**: All game logic validation happens server-side; client is UI only
3. **Real-Time Updates**: Use Socket.IO for all game state changes, not HTTP polling
4. **Monorepo Dependency**: Client/server must use shared package; run `pnpm install` at root

---

**Last Updated**: January 2026
