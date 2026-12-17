import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";

import { createApp } from "../../src/app";

let baseUrl = "";
let closeServer: () => Promise<void>;

before(async () => {
  const app = createApp();
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
  closeServer = () =>
    new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
});

after(async () => {
  await closeServer();
});

describe("API boundary & security checks", () => {
  it("returns 404 JSON on unknown routes", async () => {
    const res = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    assert.equal(res.status, 404);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.match(body.message, /Route not found/);
  });

  it("rejects unauthenticated requests to protected student, educator, and admin routes", async () => {
    const protectedEndpoints = [
      "/api/v1/users/me",
      "/api/v1/enrollments/my-courses",
      "/api/v1/withdrawals",
      "/api/v1/admin/overview",
    ];

    for (const path of protectedEndpoints) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 401, `Expected 401 for ${path}`);
    }
  });

  it("validates request bodies on /api/v1/auth/login", async () => {
    const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "not-an-email", password: "" }),
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.equal(body.message, "Validation failed");
  });

  it("rejects Paystack webhooks with invalid signatures", async () => {
    const res = await fetch(`${baseUrl}/api/v1/payments/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-paystack-signature": "bad-signature",
      },
      body: JSON.stringify({ event: "charge.success" }),
    });
    assert.equal(res.status, 401);
  });
});
