const http = require('http');
const fs = require('fs/promises');

const port = process.argv[2];

function readFile(file) {
  return fs.readFile(file, 'utf8');
}

http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/sequential') {
    const t0 = Date.now();

    try {
      const a = await readFile('a.txt');
      const b = await readFile('b.txt');
      const c = await readFile('c.txt');

      const combined = (a + b + c).replace(/\r?\n/g, '');

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        combined,
        elapsedMs: Date.now() - t0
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