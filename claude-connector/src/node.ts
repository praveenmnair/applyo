#!/usr/bin/env node
/**
 * Local entry point.
 *   node dist/node.js                    stdio, for Claude Desktop or Claude Code on your own computer
 *   TRANSPORT=http node dist/node.js     HTTP on http://127.0.0.1:8787/mcp, the same code the Worker runs
 */
import { createServer as createHttpServer } from "node:http";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createServer } from "./server.js";
import { handleRequest } from "./http.js";

if (process.env.TRANSPORT === "http") {
  const port = Number(process.env.PORT ?? 8787);
  createHttpServer(async (req, res) => {
    try {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
      const body = req.method === "GET" || req.method === "HEAD" ? undefined : Buffer.concat(chunks);
      const response = await handleRequest(new Request(`http://${req.headers.host ?? `127.0.0.1:${port}`}${req.url}`, { method: req.method, headers, body }));
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      res.writeHead(500).end("Server error");
    }
  }).listen(port, "127.0.0.1", () => console.error(`applyo-mcp-server on http://127.0.0.1:${port}/mcp`));
} else {
  serveStdio(createServer);
  console.error("applyo-mcp-server running on stdio");
}
