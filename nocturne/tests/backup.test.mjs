import test from "node:test";
import assert from "node:assert/strict";
import { importArchive } from "../src/data/backup.ts";
import { migrate } from "../src/data/archive.ts";

const [hobby]=migrate([{id:"art",name:"Painting",notes:"Try ochre",missed:"mixing colors",
  tasks:[{id:"s",title:"Open the box",completed:true}], sessions:[{endedAt:"2026-11-23",duration:2100}],
  keepsakes:[{id:"k",caption:"First sketch",image:""}],farewell:"Rest here."}]);
const file=folders=>new File([JSON.stringify({version:1,last:"art",folders,media:[]})],"archive.json");
test("backup preserves memories, goals, notes, sessions and last visit",async()=>{
  const copy=await importArchive(file([hobby]));
  assert.deepEqual(copy.folders,[hobby]);assert.equal(copy.last,"art");
});
test("partial backups fail before storage changes",async()=>{
  await assert.rejects(importArchive(file([{id:"x",name:"Partial hobby"}])));
  await assert.rejects(importArchive(file([{...hobby,tasks:[null]}])));
});
