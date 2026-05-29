const http = require('http');
const fs = require('fs/promises');

const port = process.argv[2] || 3000;

http.createServer((req, res) => {

  if (req.method === 'POST' && req.url === '/error-handling') {

    let body = '';

    req.on('data', chunk => {
      body += chunk;
    });

    req.on('end', async () => {

      let files;

      try {
        files = JSON.parse(body);

        if (!Array.isArray(files)) {
          res.statusCode = 400;
          return res.end();
        }

      } catch (e) {
        res.statusCode = 400;
        return res.end();
      }

      try {

        const results = await Promise.allSettled(
          files.map(file => fs.readFile(file, 'utf8'))
        );

        const successes = [];
        const failures = [];

        results.forEach((result, index) => {

          if (result.status === 'fulfilled') {
            successes.push({
              file: files[index],
              content: result.value.trim()
            });
          } else {
            failures.push({
              file: files[index]
            });
          }

        });

        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');

        res.end(JSON.stringify({
          successes,
          failures,
          total: files.length
        }));

      } catch (e) {
        res.statusCode = 500;
        res.end();
      }

    });

  } else {
    res.statusCode = 404;
    res.end();
  }

}).listen(port);