//это чтоб сделать пул
const http = require("node:http");
const client = require("prom-client");

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status"],
  registers: [register],
});

function createServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    let route = url.pathname;
    let status = 200;

    if (route !== "/" && route !== "/health" && route !== "/metrics") {
      route = "not_found";
      status = 404;
    }

    try {
      if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("DevOps Final Project");
      } else if (req.method === "GET" && url.pathname === "/health") {
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ status: "ok" }));
      } else if (req.method === "GET" && url.pathname === "/metrics") {
        res.writeHead(200, { "Content-Type": register.contentType });
        res.end(await register.metrics());
      } else {
        status = 404;
        res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: "Not Found" }));
      }
    } catch {
      status = 500;
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "Internal Server Error" }));
    } finally {
      httpRequestsTotal.inc({
        method: req.method,
        route,
        status: String(status),
      });
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, "0.0.0.0", () => {
    console.log(`DevOps Final Project listening on port ${port}`);
  });
}

module.exports = { createServer, register };
