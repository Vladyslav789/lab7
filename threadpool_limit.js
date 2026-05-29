const http = require('http');
const crypto = require('crypto');

const port = process.argv[2] || 3000;

function runTask() {
  return new Promise((resolve, reject) => {
    crypto.pbkdf2('password', 'salt', 100000, 64, 'sha512', (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

http.createServer(async (req, res) => {

  if (req.method === 'GET' && req.url === '/threadpool-limit') {
    const start = Date.now();

    try {
      const tasks = 8;

      const promises = Array.from({ length: tasks }, () => runTask());

      await Promise.all(promises);

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');

      res.end(JSON.stringify({
        tasks,
        durationMs: Date.now() - start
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