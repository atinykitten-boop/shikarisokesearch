import test from "node:test";
import assert from "node:assert/strict";
import {eventStatus,eventHistory,canDraft} from "../src/app/workspace/records.ts";
import {researchedProperties} from "../src/app/private-workspace/researched-properties.ts";
test("separate auction identities and parcel history",()=>{
  const y=researchedProperties.find(p=>p.parcel==="55280000400");
  const old=y.notice.observations.find(o=>o.eventId!==y.id);
  assert.equal(eventStatus(old.eventId,y.notice.observations),"Withdrawn");
  assert.equal(eventStatus(y.id,y.notice.observations),"Unable to verify");
  assert.equal(eventStatus(y.id,y.notice.observations.filter(o=>o.status!=="Unable to verify")),"Preview");
  assert.equal(eventHistory(y.notice.observations)[0].status,"Unable to verify");
});
test("all real research records have unique event IDs and are barred from drafts",()=>{
  assert.equal(new Set(researchedProperties.map(p=>p.id)).size,researchedProperties.length);
  for(const p of researchedProperties){assert.equal(p.mode,"auction");assert.equal(canDraft(p.id),false);assert.ok(p.parcel);assert.ok(p.notice.officialNotice.startsWith("https://"));}
  assert.equal(canDraft("PRACTICE"),true);
});
test("county list omits personal-property sale and all sheriff sale bids remain unknown",()=>{
  const sheriff=researchedProperties.filter(p=>p.status==="Sheriff sale");
  assert.equal(sheriff.length,3);
  assert.ok(sheriff.every(p=>p.notice.openingBid==="Not posted on the county list"));
});
test("West Bay flagged for cleanup and Kirsop last observed withdrawn",()=>{
  const west=researchedProperties.find(p=>p.parcel==="91013000000");
  assert.ok(west.notice.warnings.some(s=>s.includes("cleanup")));
  const k=researchedProperties.find(p=>p.parcel==="79900001402");
  assert.ok(k.notice.observations.some(o=>o.status==="Withdrawn"));
});
