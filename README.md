# Sea Battle

A small two-player Sea Battle game built with Node.js, TypeScript, WebSockets, and PixiJS.

The project is split into two parts:

- `packages/client` contains the PixiJS front end.
- `packages/server` contains the WebSocket game server.
- `packages/common` contains shared game rules, message types, and domain logic used by both sides.

Players can create a lobby, share a short join code, place their ships, and take turns firing until one fleet is destroyed.

## Project layout

```text
packages/
  client/   PixiJS + Vite frontend
  server/   Node.js WebSocket server
  common/   Shared game model, commands, and events
```

## Requirements

- Node.js 18+
- npm 9+

## Build and run

This repository currently has an empty root `package.json`, so it is not fully wired as an npm workspace yet.

That means:

- the server can be installed and run directly from `packages/server`
- the client scripts are present in `packages/client`
- a fresh client install may require restoring the intended workspace setup for the local `common` package

### 1. Install server dependencies

```bash
cd packages/server
npm install
```

### 2. Run the server

```bash
npm run run
```

The server starts a WebSocket endpoint on `ws://localhost:23456`.

### 3. Install client dependencies

```bash
cd packages/client
npm install
```

Note: the client depends on `common: "workspace:*"`. If `npm install` fails here, the root workspace configuration needs to be restored first.

### 4. Start the client in development mode

```bash
npm run dev
```

The Vite dev server runs on `http://localhost:6969` and opens the browser automatically.

## How to play

1. Start the server.
2. Start the client.
3. Open the client in two browser windows.
4. Create a lobby in one window and join it from the other using the generated code.
5. Place ships for both players.
6. Take turns firing until one player wins.

## Build commands

### Client build

```bash
cd packages/client
npm run build
```

This runs linting, TypeScript compilation, and a Vite production build.

### Server build

The server does not currently have a separate build script. It runs directly from TypeScript using `ts-node`:

```bash
cd packages/server
npm run run
```

## Notes

- The client currently connects to `ws://localhost:23456` by default.
- The frontend and backend ports are hardcoded for local development.
- `packages/common` is shared source code rather than a published package.
