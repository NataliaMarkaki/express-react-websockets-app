# Real-Time WebSocket Dashboard

A full-stack app that streams high-frequency data over a WebSocket and renders it in a live, flicker-free table.

- **Server** — Express + `ws` (TypeScript). Serves the compiled React app and pushes a JSON `Message` every 5ms over a WebSocket.
- **Client** — React + Vite + TypeScript + Tailwind, with AG Grid for the table.

```
http://localhost:8888        the app (served by the Node server in production)
ws://localhost:8888/socket   the message stream ({ id, value, timestamp })
```

## Repository layout

```
.
├── server/     Express + ws WebSocket server        (see server/README.md)
├── client/     React + Vite frontend                (see client/README.md)
└── README.md   this file
```

Each package is self-contained with its own `package.json`. Install and run them separately as there is no root workspace.

## Prerequisites

- Node.js 20+
- npm

## Quick start (development)

In development the client runs on Vite's dev server (with hot reload) and the server runs separately; Vite proxies `/socket` to the server. Run both in separate terminals:

```bash
# terminal 1 — server (ws://localhost:8888/socket)
cd server
npm install
npm run dev

# terminal 2 — client (Vite dev server)
cd client
npm install
npm run dev
```

Then open the URL Vite prints (typically `http://localhost:5173`) or the server address on port 8888.

## Quick start (production)

In production a single Node process serves both the compiled React app and the WebSocket on port 8888. Build the client first, then start the server:

```bash
# 1. build the client → client/dist
cd client
npm install
npm run build

# 2. build and start the server (serves ../client/dist)
cd ../server
npm install
npm run build
npm start
```

Open **`http://localhost:8888`** — app and WebSocket are served from the same origin.

## Verify

```bash
curl http://localhost:8888/health
# -> {"ok":true}
```

## How it works

The server opens a `setInterval` per connection and sends a `Message` every 5ms (~200 msg/sec) to simulate a high-frequency stream.

On the client, incoming messages are pushed into a ref-held buffer (`bufferRef`) in `ws.onmessage`. Nothing calls `setState` per message, so nothing re-renders per message. A `requestAnimationFrame` loop drains the buffer once per frame (~60fps) and passes the whole batch to `onBatch()`, which distributes updates to the grid via refs rather than props or state. This collapses hundreds of messages per second into ~60 batched deliveries aligned to the display refresh rate.

The table uses AG Grid's `applyTransactionAsync` against a fixed set of 60 slot-rows (`slot = id % 60`). Rows are updated in place rather than added, so the DOM stays the same size and AG Grid coalesces transactions off the React render cycle entirely. `getRowId` keys rows by slot identity, so updates reuse existing row nodes instead of recreating them.

`StatsBar` accumulates data into refs via `record()` and lifts to state only once per second, keeping its re-renders isolated from the data stream and capped at 1/sec regardless of message rate. `onBatch` is wrapped in `useCallback`; column, theme, and `rowData` configs are `useMemo`'d so the grid is configured once rather than rebuilt on every render. The only piece of state that drives a re-render for the whole tree is `connected`, a boolean that changes rarely.

### Connection handling

`getSocketUrl()` derives `ws://host/socket` from `window.location`, so the same code works in dev (via Vite's `/socket` proxy) and production (Express serves the socket directly) without any config change.

`onopen` sets `connected` to `true`; `onclose` sets it to `false`. Both the header Live/Offline indicator and the `ConnectionBanner` ("Connection lost — attempting to reconnect…") are derived from this single boolean.

If the socket drops, `onclose` schedules a reconnect after 1 second. Errors close the socket, which routes into the same `onclose` path — so there is one recovery path for both drop and error cases. On component unmount, the cleanup function cancels the `rAF` loop, clears the reconnect timer, nulls all handlers, and closes the socket with a `closedByUs` flag, which stops the `onclose` handler from scheduling another reconnect.
