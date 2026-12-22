/**
 * Placeholder server: answers the health check so hosting and monitoring can
 * be set up before any feature exists. Replaced by the collaboration server.
 */
import http from 'node:http';

const port = Number(process.env.PORT ?? 8787);
const host = process.env.HOST ?? '127.0.0.1';

const server = http.createServer((req, res) => {
  if (req.url === '/api/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'not found' }));
});

const stop = () => server.close(() => process.exit(0));
process.on('SIGTERM', stop);
process.on('SIGINT', stop);

server.listen(port, host, () => console.log(`DarkCodes server on http://${host}:${port}`));
