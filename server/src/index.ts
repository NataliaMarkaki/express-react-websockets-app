import express from 'express';
import path from 'node:path';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';

interface Message {
  id: number;
  value: number;
  timestamp: number;
}

const PORT = 8888;
const INTERVAL_MS = 5;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '..', '..', 'client', 'dist');

const app = express();

app.use(express.static(clientDist));

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

const server = createServer(app);

const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (req, socket, head) => {
  if (req.url === '/socket') {
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  } else {
    socket.destroy();
  }
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `Port ${PORT} is already in use. Is a dev server still running?`,
    );
    process.exit(1);
  }
  throw err;
});

wss.on('connection', (ws) => {
  let nextId = 1;

  const interval = setInterval(() => {
    if (ws.readyState !== WebSocket.OPEN) return;

    const message: Message = {
      id: nextId++,
      value: Math.random(),
      timestamp: Date.now(),
    };
    ws.send(JSON.stringify(message));
  }, INTERVAL_MS);

  ws.on('close', () => {
    clearInterval(interval);
  });

  ws.on('error', () => {
    clearInterval(interval);
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  console.log(`WebSocket streaming on ws://localhost:${PORT}/socket`);
});

export { server };
