# Client

React + Vite + TypeScript frontend, styled with Tailwind CSS v4. Connects to
the WebSocket message stream and renders it in an AG Grid table that updates in
place without flicker.

> Part of the Real-Time WebSocket Dashboard — see the [root README](../README.md)
> for an overview and the [server README](../server/README.md) for the backend.

## Prerequisites

- Node.js 20+ (developed on Node 26)
- npm

## Install

```bash
cd client
npm install
```

## Run in development

```bash
npm run dev
```

Open the URL Vite prints (typically `http://localhost:5173`).

> **Note:** the table needs the message stream from the server. Vite proxies
> `/socket` to `ws://localhost:8888` (see `vite.config.ts`), so the server
> should also be running. Run `npm run dev` in `../server` to start it. If the
> server is down the app shows a "connection lost" banner and reconnects
> automatically when it comes back.

## Build for production

Bundles the app to `dist/` after a type-check.

```bash
npm run build
```

The build output in `client/dist` is what the Node server serves in production.
After building, from the repo root:

```bash
cd ../server
npm run build
npm start
```

Then open `http://localhost:8888` — the server serves the built client and the
WebSocket from the same origin. (See the [server README](../server/README.md).)

The WebSocket is only available when the Node server is running.

## Scripts

| Script                 | What it does                                  |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Start the Vite dev server with hot reload     |
| `npm run build`        | Type-check (`tsc -b`) and build to `dist/`    |
| `npm run lint`         | Lint the source with oxlint                   |
| `npm run format`       | Format the source with Prettier               |
| `npm run format:check` | Check formatting without writing              |

## Layout

```
client/
├── src/
│   ├── App.tsx                      main layout (header, stats bar, banner, grid)
│   ├── main.tsx                     React entry point
│   ├── index.css                    Tailwind import + a few base styles
│   ├── components/
│   │   ├── Table.tsx                AG Grid table (fixed slots, transaction updates)
│   │   ├── StatsBar.tsx             live message/rate counters, re-renders once per second
│   │   └── ConnectionBanner.tsx     shown when `connected` is false
│   ├── hooks/
│   │   └── useWebSocket.ts          connect, buffer, per-frame flush, auto-reconnect
│   └── types/
│       └── websocket.ts             Message type ({ id, value, timestamp })
├── dist/                            build output (git-ignored)
├── public/
├── index.html
├── vite.config.ts                   Vite + Tailwind plugin + /socket dev proxy
├── tsconfig.json                    (+ tsconfig.app.json, tsconfig.node.json)
└── package.json
```

## Things I'd improve if this was a real project

- I'd set up the theme properly with a design system — no random colours dumped
  in `Table.tsx`.
- I wouldn't import all community modules for the table. It's adding unnecessary
  JS to the bundle, but I don't want to waste a lot of time figuring out exactly
  which modules I need for the purposes of this test.