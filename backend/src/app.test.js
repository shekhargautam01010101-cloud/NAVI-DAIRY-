import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import app from "./app.js";
import { catalog } from "./utils/catalog.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test("health and catalog endpoints return demo-safe storefront data", async () => {
  const [healthResponse, productsResponse] = await Promise.all([
    fetch(`${baseUrl}/health`),
    fetch(`${baseUrl}/products`)
  ]);
  assert.equal(healthResponse.status, 200);
  assert.equal((await healthResponse.json()).status, "ok");
  assert.equal(productsResponse.status, 200);
  const products = await productsResponse.json();
  assert.deepEqual(products.map(({ id, price }) => [id, price]), catalog.map(({ id, price }) => [id, price]));
});

test("order storage does not report success when MongoDB is unavailable", async () => {
  const response = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ customer: {}, items: [{ productId: "paneer-200", quantity: 1 }] })
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).message, /MongoDB/);
});

test("admin APIs reject unauthenticated access", async () => {
  const response = await fetch(`${baseUrl}/orders/admin/summary`);
  assert.equal(response.status, 401);
});

test("unconfigured credentials do not allow an admin login", async () => {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "admin@example.com", password: "anything" })
  });
  assert.equal(response.status, 503);
});

test("the built-in demo coupon is validated by the API", async () => {
  const response = await fetch(`${baseUrl}/coupons/validate`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code: "niva10" })
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { code: "NIVA10", percent: 10 });
});

test("contact and newsletter endpoints do not fake a save without MongoDB", async () => {
  const [contact, newsletter] = await Promise.all([
    fetch(`${baseUrl}/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Test", email: "test@example.com", message: "A test note for the team." })
    }),
    fetch(`${baseUrl}/newsletter`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "test@example.com" })
    })
  ]);
  assert.equal(contact.status, 503);
  assert.equal(newsletter.status, 503);
});
