import test from "node:test";
import assert from "node:assert/strict";
import { parseDraft } from "../src/app/workspace/saved-draft.ts";
import { canDraft } from "../src/app/workspace/records.ts";

const draft = {message:"Draft only",amount:"250000.01",recipient:"Practice seller"};
test("stores the draft but never any incoming approval flags",()=>{
  assert.deepEqual(parseDraft({...draft, approved:true, ownerId:"other"}),draft);
});
test("rejects invalid, empty, or oversized draft values",()=>{
  for(const bad of [undefined, null, {...draft,message:"  "},{...draft,message:"\0bad"},{...draft,message:"x".repeat(4001)},{...draft,recipient:"x".repeat(161)},{...draft,amount:"1e8"},{...draft,amount:"."},{...draft,amount:"-100"},{...draft,amount:"1.234"}]) assert.equal(parseDraft(bad),null);
});
test("only the supported fictional chats allow draft saving",()=>{
  assert.equal(canDraft("PRACTICE"),true);assert.equal(canDraft("PRACTICE-7"),true);
  for(const key of ["25134.3206","PRACTICE-8","unlisted","","__proto__"]) assert.equal(canDraft(key),false);
});

test("the sourced Spokane sheriff sale is never a drafting target",()=>{
  assert.equal(canDraft("36313.2712"),false);
});
