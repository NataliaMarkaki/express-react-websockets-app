# Server

Express + `ws` server (TypeScript, ESM). Serves the compiled React client and
exposes the WebSocket data stream.

- Static app + HTTP: `http://localhost:8888`
- WebSocket: `ws://localhost:8888/socket` — streams a JSON `Message` every 5ms

> Part of the Real-Time WebSocket Dashboard — see the [root README](../README.md)
> for an overview and the [client README](../client/README.md) for the frontend.

## Prerequisites

- Node.js 20+
- npm

## Install

```bash
cd server
npm install
```

## Run in development

Runs the server with `tsx` in watch mode, restarting automatically on file
changes. No build step needed.

```bash
npm run dev
```

The server listens on `http://localhost:8888`.

> **Note:** in development the React app is served by Vite on its own port, and
> Vite proxies `/socket` to this server. To develop the full stack, run this
> server (`npm run dev`) **and** the client dev server (`npm run dev` in
> `../client`) at the same time.

## Run in production

The server serves the client's built output from `../client/dist`, so build the
client first, then build and start the server.

```bash
# 1. build the client (from the client directory)
cd ../client && npm run build

# 2. build and start the server
cd ../server
npm run build
npm start
```

Then open `http://localhost:8888`, both app and WebSocket are served from the same
origin.

## Scripts

| Script                 | What it does                                       |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Start in watch mode with `tsx` (no build step)     |
| `npm run build`        | Type-check and compile TypeScript to `dist/`       |
| `npm start`            | Run the compiled server from `dist/` (build first) |
| `npm run format`       | Format the source with Prettier                    |
| `npm run format:check` | Check formatting without writing                   |

## Verify it's running

```bash
curl http://localhost:8888/health
# -> {"ok":true}
```

## Layout

```
server/
├── src/
│   ├── index.ts     Express app, static serving, HTTP + WebSocket setup
├── dist/            compiled output (git-ignored)
├── tsconfig.json
└── package.json
```