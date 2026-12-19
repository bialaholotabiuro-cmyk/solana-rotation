import test from "node:test";
import assert from "node:assert/strict";
import { GET } from "../src/app/api/scan/route";
import { NextRequest } from "next/server";

function request(wallet: string) {
  return new NextRequest(`http://127.0.0.1/api/scan?wallet=${encodeURIComponent(wallet)}`);
}

test("scanner API rejects invalid addresses", async () => {
  const response = await GET(request("definitely-not-a-wallet"));
  assert.equal(response.status, 400);
  const json = await response.json();
  assert.match(json.error, /valid Solana wallet/i);
});

test("scanner API handles an empty wallet", async () => {
  const response = await GET(request("4aS5XtPGPfyuPwbCpsj4wj4c4pB48HKTKns6DRnJP2q7"));
  assert.equal(response.status, 200);
  const json = await response.json();
  assert.equal(json.metrics.isEmpty, true);
  assert.equal(json.metrics.tradeCount, 0);
  assert.equal(json.title.category, "newcomer");
  assert.ok(json.metrics.windowLabel);
});

test("scanner API handles an active public wallet", async () => {
  const response = await GET(request("8deJ9xeUvXSJwicYptA9mHsU2rN2pDx37KWzkDkEXhU6"));
  assert.equal(response.status, 200);
  const json = await response.json();
  assert.equal(json.metrics.address, "8deJ9xeUvXSJwicYptA9mHsU2rN2pDx37KWzkDkEXhU6");
  assert.ok(json.metrics.signatureCount >= 0);
  assert.ok(json.title.title);
  assert.ok(Array.isArray(json.metrics.hourlyActivity));
  assert.equal(json.metrics.hourlyActivity.length, 24);
});
