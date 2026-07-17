import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = 8888;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, "..", "..", "client", "dist");

const app = express();

app.use(express.static(clientDist));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

const server = app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

export { server };
