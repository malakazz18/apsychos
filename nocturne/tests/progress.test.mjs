import test from "node:test";
import assert from "node:assert/strict";
import { progress, migrate } from "../src/data/archive.ts";
import { warmth } from "../src/data/room.ts";

const folder = (bits, visits) => ({ tasks: bits.map(completed => ({ completed })), sessions: Array(visits).fill({ duration: 1 }) });
test("empty archive, partial progress and session-only returns", () => {
  assert.deepEqual(progress([]), {total:0,completed:0,normalized:0});
  assert.equal(warmth([]),0);
  assert.equal(progress([folder([true,false],0)]).normalized,.5);
  assert.ok(warmth([folder([],1)]) > 0);
});
test("generated histories stay bounded and completing a step or session never dims the room", () => {
  let seed = 9211;
  const random = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0);
  for(let i=0;i<1000;i++){
    const bits = Array.from({length:random()%60}, () => random()%3 !== 0);
    const visits = random()%200;
    const current = warmth([folder(bits,visits)]);
    assert.ok(current >= 0 && current <= 1);
    assert.equal(progress([folder(bits,visits)]).completed,bits.filter(Boolean).length);
    assert.ok(warmth([folder(bits, visits+1)]) >= current);
    bits[random()%Math.max(1,bits.length)] = true;
    assert.ok(warmth([folder(bits,visits)]) >= current);
  }
});
test("an old task survives in First steps", () => {
  const [f] = migrate([{id:"p",name:"Piano",tasks:[{id:"t",title:"Try a chord",completed:true}]}]);
  assert.equal(f.goals[0].name,"First steps");
  assert.equal(f.tasks[0].goalId,f.goals[0].id);
});
