const http = require('http');
const fs = require('fs/promises');

const port = process.argv[2] || 3000;

http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/parallel') {
    const start = Date.now();

    try {
      const [a, b, c] = await Promise.all([
        fs.readFile('a.txt', 'utf8'),
        fs.readFile('b.txt', 'utf8'),
        fs.readFile('c.txt', 'utf8')
      ]);

      const combined = a.trim() + b.trim() + c.trim();

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');

      res.end(JSON.stringify({
        combined,
        elapsedMs: Date.now() - start
      }));

    } catch (e) {
      res.statusCode = 500;
      res.end();
    }

  } else {
    res.statusCode = 404;
    res.end();
  }

}).listen(port);