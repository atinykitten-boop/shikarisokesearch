import test from "node:test";
import assert from "node:assert/strict";
import {parseResearchRow,decodeResearchRows} from "../src/app/private-workspace/research-data.ts";
import {researchedProperties} from "../src/app/private-workspace/researched-properties.ts";
import {canDraft} from "../src/app/workspace/records.ts";
const row=p=>({event_key:p.id,county_key:p.county.toLowerCase(),parcel_key:p.parcel,as_of:"2026-12-22T23:40:00Z",payload:p});
test("all eight curated database records validate and remain research only",()=>{
  const parsed=decodeResearchRows(researchedProperties.map(row));
  assert.equal(parsed.records.length,8);assert.equal(parsed.rejected,0);
  assert.ok(parsed.records.every(p=>p.mode==="auction"&&!canDraft(p.id)));
});
test("invalid identity, practice payload and source schemes are rejected",()=>{
  const p=researchedProperties[0];
  assert.equal(parseResearchRow({...row(p),parcel_key:"unmatched"}),null);
  assert.equal(parseResearchRow(row({...p,mode:"practice"})),null);
  assert.equal(parseResearchRow(row({...p,notice:{...p.notice,officialNotice:"javascript:alert(1)"}})),null);
  assert.equal(parseResearchRow(row({...p,notice:{...p.notice,observations:[]}})),null);
});
test("duplicate rows do not overwrite existing event, extra properties are stripped",()=>{
  const p=researchedProperties[0];
  const decoded=decodeResearchRows([row({...p,recipient:"not imported",approval:true}),row(p)]);
  assert.equal(decoded.records.length,1);assert.equal(decoded.rejected,1);
  assert.equal("recipient" in decoded.records[0],false);assert.equal("approval" in decoded.records[0],false);
});
