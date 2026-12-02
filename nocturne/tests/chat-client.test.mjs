import test from "node:test";
import assert from "node:assert/strict";
import { crisisReply, detectCrisis } from "../src/chat/crisis.ts";
import { sendMessage } from "../src/chat/client.ts";

const context = { hobbyName: "Drawing", progressPct: 0, stepsDone: 0, stepsTotal: 0 };
const message = content => [{ role: "user", content }];
test("crisis phrases tolerate punctuation in English and French", () => {
  for (const value of ["kill myself", "want to die", "end it all", "suicide", "hurt myself", "me tuer", "ENVIE…DE MOURIR", "me faire du mal"]) assert.ok(detectCrisis(value), value);
  for (const value of ["this song kills me", "I'm dying to play again"]) assert.equal(detectCrisis(value), false);
});
test("crisis and capped turns never call the service", async t => {
  const fetch = t.mock.method(globalThis, "fetch");
  assert.deepEqual(await sendMessage(message("hurt myself"), context), crisisReply);
  assert.equal((await sendMessage(message("hello"), context, 31)).action, null);
  assert.equal((await sendMessage(message("I have 5 minutes"), context, 32)).action.type, "add_step");
  assert.deepEqual(await sendMessage(message("hurt myself"), context, 33), crisisReply);
  assert.equal(fetch.mock.callCount(), 0);
});
test("network, timeout, HTTP and invalid responses use scripted replies", async t => {
  const fetch = t.mock.method(globalThis, "fetch");
  for (const outcome of [Error("offline"), new DOMException("timeout", "TimeoutError"), new Response("", {status:404}), new Response("", {status:429}), new Response("invalid"), Response.json({reply:"hi"})]) {
    fetch.mock.mockImplementation(async () => { if (outcome instanceof Error) throw outcome; return outcome; });
    assert.equal((await sendMessage(message("I have 5 minutes"), context)).action.type, "add_step");
  }
});
