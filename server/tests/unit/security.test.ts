import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { generateCertificateCode } from "../../src/jobs/certificate.job";
import {
  generateRandomToken,
  hashToken,
  signAuthToken,
  verifyAuthToken,
} from "../../src/utils/generateToken";
import { comparePassword, hashPassword } from "../../src/utils/password";

describe("Security utilities", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("StrongPass@2026");
    assert.notEqual(hash, "StrongPass@2026");
    assert.equal(await comparePassword("StrongPass@2026", hash), true);
    assert.equal(await comparePassword("WrongPass", hash), false);
  });

  it("signs and verifies JWT auth tokens", () => {
    const token = signAuthToken({ sub: "user-123", role: "student" });
    const decoded = verifyAuthToken(token);
    assert.equal(decoded.sub, "user-123");
    assert.equal(decoded.role, "student");
  });

  it("produces deterministic SHA-256 token hashes", () => {
    const raw = generateRandomToken(16);
    assert.equal(raw.length, 32);
    assert.equal(hashToken(raw), hashToken(raw));
    assert.notEqual(hashToken(raw), raw);
  });

  it("generates formatted certificate codes", () => {
    const code = generateCertificateCode();
    assert.match(code, /^LMS-CERT-\d{4}-[A-F0-9]{6}$/);
  });
});
