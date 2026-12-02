import test from "node:test";
import assert from "node:assert/strict";
import { createLimiter, modelReply, validRequest } from "../server/chat.ts";
import handler from "../api/chat.ts";
import { sendMessage } from "../src/chat/client.ts";

const context = { hobbyName: "Sketching", progressPct: 0, stepsDone: 0, stepsTotal: 2 };
const message = { role: "user", content: "I have 5 minutes" };
const request = { messages: [message], context };
test("accepts only bounded messages and allowlisted hobby context", () => {
  assert.ok(validRequest(request));
  for (const body of [
    { ...request, messages: [] }, { ...request, messages: Array(7).fill(message) },
    { ...request, messages: [{ ...message, content: "a".repeat(301) }] },
    { ...request, messages: [{ ...message, role: "system" }] },
    { ...request, context: { ...context, notes: "private" } },
    { ...request, context: { ...context, hobbyName: "a".repeat(81) } },
    { ...request, context: { ...context, progressPct: -1 } }, { ...request, extra: 1 },
  ]) assert.equal(validRequest(body), false);
});
test("validates fenced JSON, strips extra fields and discards invalid actions", () => {
  const action = { type: "add_step", title: "Find a pencil" };
  assert.deepEqual(modelReply('```json\n' + JSON.stringify({reply:" Hi ", action, extra:true}) + '\n```'), {reply:"Hi",action});
  for (const invalid of [{type:"delete"}, {...action, extra:1}, {...action, title:"a".repeat(81)}, {type:"add_memory",text:"a".repeat(241)}]) {
    assert.deepEqual(modelReply(JSON.stringify({reply:"Hi", action:invalid})), {reply:"Hi",action:null});
  }
  assert.equal(modelReply(JSON.stringify({reply:"a".repeat(301)})).reply.length, 300);
  for (const invalid of ["bad", "null", '{"reply":"  "}']) assert.equal(modelReply(invalid), null);
});
test("per-IP rolling hour and total UTC day reset independently", () => {
  const allow = createLimiter();
  for (let i = 0; i < 20; i++) assert.ok(allow("one", 22, 0));
  assert.equal(allow("one", 22, 1), false);
  assert.ok(allow("two", 22, 1));
  assert.ok(allow("one", 22, 3600000));
  assert.equal(allow("three", 22, 3600001), false);
  assert.ok(allow("three", 22, 86400000));
});
async function call(body, method = "POST") {
  let status, data;
  await handler({method, body, headers:{}, socket:{}}, {
    setHeader() {}, writeHead(value) { status = value; }, end(value) { data = JSON.parse(value); },
  });
  return Response.json(data, {status});
}
test("server handles crisis before credentials and client continues without a key", async t => {
  const old = process.env.AI_API_KEY;
  delete process.env.AI_API_KEY;
  t.after(() => { if (old !== undefined) process.env.AI_API_KEY = old; });
  assert.equal((await call(request, "GET")).status, 405);
  assert.equal((await call({})).status, 400);
  const response = await call({ ...request, messages:[{ ...message, content:"me faire du mal" }] });
  assert.equal((await response.json()).crisis, true);
  assert.equal((await call(request)).status, 503);
  t.mock.method(globalThis, "fetch", (_, init) => call(JSON.parse(init.body)));
  assert.equal((await sendMessage([message], context)).action.type, "add_step");
});
