const { createServer } = require("../src/app");
let server;
let baseUrl;

beforeAll(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test("GET / returns the project name", async () => {
  const response = await fetch(baseUrl);
  expect(response.status).toBe(200);
  expect(await response.text()).toBe("DevOps Final Project");
});

test("GET /health returns status ok", async () => {
  const response = await fetch(`${baseUrl}/health`);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});

test("GET /metrics exposes the HTTP request counter", async () => {
  await fetch(baseUrl);
  const response = await fetch(`${baseUrl}/metrics`);
  const metrics = await response.text();
  expect(response.status).toBe(200);
  expect(metrics).toContain("http_requests_total");
});
