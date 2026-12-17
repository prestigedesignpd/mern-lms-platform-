import assert from "node:assert/strict";
import crypto from "node:crypto";
import { describe, it } from "node:test";

import { env } from "../../src/config/env";
import { hasPermission, PERMISSIONS } from "../../src/constants/permissions";
import { ROLES } from "../../src/constants/roles";
import { paymentService } from "../../src/services/payment.service";

describe("RBAC permissions matrix", () => {
  it("grants students learning permissions but not admin or educator actions", () => {
    assert.equal(hasPermission(ROLES.STUDENT, PERMISSIONS.COURSE_ENROLL), true);
    assert.equal(
      hasPermission(ROLES.STUDENT, PERMISSIONS.PROGRESS_UPDATE),
      true
    );
    assert.equal(hasPermission(ROLES.STUDENT, PERMISSIONS.COURSE_CREATE), false);
    assert.equal(
      hasPermission(ROLES.STUDENT, PERMISSIONS.ADMIN_USERS_MANAGE),
      false
    );
  });

  it("grants educators authoring and withdrawal permissions", () => {
    assert.equal(hasPermission(ROLES.EDUCATOR, PERMISSIONS.COURSE_CREATE), true);
    assert.equal(hasPermission(ROLES.EDUCATOR, PERMISSIONS.MEDIA_UPLOAD), true);
    assert.equal(
      hasPermission(ROLES.EDUCATOR, PERMISSIONS.WITHDRAWAL_REQUEST),
      true
    );
    assert.equal(
      hasPermission(ROLES.EDUCATOR, PERMISSIONS.WITHDRAWAL_REVIEW),
      false
    );
  });

  it("grants admins full permissions", () => {
    assert.equal(
      hasPermission(ROLES.ADMIN, PERMISSIONS.ADMIN_SETTINGS_MANAGE),
      true
    );
    assert.equal(
      hasPermission(ROLES.ADMIN, PERMISSIONS.WITHDRAWAL_REVIEW),
      true
    );
  });
});

describe("Paystack webhook HMAC verification", () => {
  it("accepts a valid HMAC SHA-512 signature and rejects tampered payloads", () => {
    const payload = Buffer.from(
      JSON.stringify({ event: "charge.success", data: { reference: "LMS-1" } })
    );
    const validSig = crypto
      .createHmac("sha512", env.PAYSTACK_SECRET_KEY ?? "")
      .update(payload)
      .digest("hex");

    assert.equal(paymentService.verifyWebhookSignature(payload, validSig), true);
    assert.equal(
      paymentService.verifyWebhookSignature(
        Buffer.from('{"event":"charge.success","data":{"reference":"TAMPERED"}}'),
        validSig
      ),
      false
    );
    assert.equal(paymentService.verifyWebhookSignature(payload, "invalid"), false);
    assert.equal(paymentService.verifyWebhookSignature(payload, undefined), false);
  });
});
