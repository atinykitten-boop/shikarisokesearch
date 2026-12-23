import test from "node:test";
import assert from "node:assert/strict";
import { prepareSpokaneRefresh,SPOKANE_SALE_LIST } from "../src/lib/research-refresh.ts";
import { researchedProperties } from "../src/app/private-workspace/researched-properties.ts";
const checkedAt="2026-12-23T01:00:00Z";
const w=researchedProperties[0], rows=[{caseNumber:"25-2-03884-32",date:"2027-01-15",status:"listed"}];
const review={source:SPOKANE_SALE_LIST,checkedAt,accessible:true,rows};
test("only verified Spokane research events are refreshed; no unknown opening bid invented",()=>{
 const r=prepareSpokaneRefresh(researchedProperties,review);
 assert.equal(r.length,3);assert.equal(r[0].payload.notice.openingBid,"Not posted on the county list");assert.equal(r[0].payload.notice.observations[0].status,"Listed");
 assert.equal(r[1].payload.notice.observations[0].status,"Unable to verify");
});
test("cancellation must match event and date; missing pages never become withdrawn",()=>{
 let r=prepareSpokaneRefresh([w],{...review,rows:[{...rows[0],date:"2026-12-15",status:"withdrawn"}]});
 assert.equal(r[0].payload.notice.observations[0].status,"Unable to verify");
 r=prepareSpokaneRefresh([w],{...review,rows:[{...rows[0],status:"withdrawn"}]});
 assert.equal(r[0].payload.notice.observations[0].status,"Withdrawn");
 r=prepareSpokaneRefresh([w],{...review,accessible:false});
 assert.equal(r[0].payload.notice.observations[0].status,"Unable to verify");
});
test("tentative bid is based only on explicit source number; duplicates and stale timestamps are rejected",()=>{
 let r=prepareSpokaneRefresh([w],{...review,rows:[{...rows[0],openingBidCents:100000}]});
 assert.match(r[0].payload.notice.openingBid,/\$1,000.00/);
 r=prepareSpokaneRefresh([r[0].payload],review);assert.equal(r.length,0);
 r=prepareSpokaneRefresh([w],{...review,rows:[rows[0],rows[0]]});assert.equal(r[0].payload.notice.observations[0].status,"Unable to verify");
});
test("untrusted source URL or data is refused",()=>{assert.throws(()=>prepareSpokaneRefresh([w],{...review,source:"https://example.com"}));assert.throws(()=>prepareSpokaneRefresh([w],{...review,rows:[{...rows[0],openingBidCents:-1}]}));});

test("successful recheck clears only the transient warning and keeps earlier evidence",()=>{
 const warning="Current sale status requires a new source check.";
 const risk="Existing liens require separate review.";
 const p={...w,notice:{...w.notice,warnings:[risk]}};
 const failed=prepareSpokaneRefresh([p],{...review,accessible:false})[0].payload;
 assert.deepEqual(failed.notice.warnings,[risk,warning]);
 assert.equal(failed.notice.observations[0].status,"Unable to verify");
 const restored=prepareSpokaneRefresh([failed],{...review,checkedAt:"2026-12-23T02:00:00Z"})[0].payload;
 assert.deepEqual(restored.notice.warnings,[risk]);
 assert.equal(restored.notice.observations[0].status,"Listed");
 assert.equal(restored.notice.observations[1].status,"Unable to verify");
 assert.equal(restored.notice.openingBid,"Not posted on the county list");
 const failedAgain=prepareSpokaneRefresh([restored],{...review,checkedAt:"2026-12-23T03:00:00Z",accessible:false})[0].payload;
 assert.deepEqual(failedAgain.notice.warnings,[risk,warning]);
});
