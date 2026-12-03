/**
 * Client-Server Concept Demo using Node's built-in `http` module.
 * Run with: `node index.js`
 * Pass `--demo` to run a quick self-check and exit cleanly.
 */

const http = require('http');
const { formatGreeting, getServerInfo } = require('./greeting');

const PORT = process.env.PORT || 3001;

const server = http.createServer((req, res) => {
  try {
    if (req.url === '/api/info' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', data: getServerInfo() }, null, 2));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`${formatGreeting('Student')}\nTry GET /api/info for JSON server metadata.`);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal Server Error', message: err.message }));
  }
});

if (process.argv.includes('--demo')) {
  // Quick non-blocking verification mode
  console.log(formatGreeting('Demo User'));
  console.log('Server Info:', getServerInfo());
  process.exit(0);
}

server.listen(PORT, () => {
  console.log(`Node basics HTTP server listening at http://localhost:${PORT}`);
});
