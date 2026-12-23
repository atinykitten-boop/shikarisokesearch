import type { Property, EventObservation } from "../app/workspace/records";
export const SPOKANE_SALE_LIST="https://www.spokanecounty.gov/4513/Sheriffs-Sales";
type ReviewedLine={caseNumber:string;date:string;status:"listed"|"withdrawn"|"sold"|"postponed";openingBidCents?:number};
type Review={source:string;checkedAt:string;accessible:boolean;rows:ReviewedLine[]};
export type ResearchSnapshot={event_key:string;county_key:string;parcel_key:string;as_of:string;payload:Property};
function saleDate(text:string):string|null {
 const m=text.match(/^(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}), (\d{4})/);
 if(!m)return null;
 const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
 return m[3]+"-"+String(months.indexOf(m[1])+1).padStart(2,"0")+"-"+m[2].padStart(2,"0");
}
const money=(cents:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(cents/100);
export function prepareSpokaneRefresh(records:Property[], review:Review):ResearchSnapshot[]{
 if(review.source!==SPOKANE_SALE_LIST||!Number.isFinite(Date.parse(review.checkedAt)))throw Error("Verify official source and timestamp first.");
 if(!Array.isArray(review.rows)||review.rows.length>500)throw Error("Invalid reviewed rows.");
 for(const r of review.rows){if(!/^\d{2}-\d-\d{5}-\d{2}$/.test(r.caseNumber)||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!["listed","withdrawn","sold","postponed"].includes(r.status)|| (r.openingBidCents!==undefined&&(!Number.isSafeInteger(r.openingBidCents)||r.openingBidCents<0)))throw Error("Invalid reviewed sale row.");}
 return records.flatMap(p=>{
  if(p.mode!=="auction"||p.county!=="Spokane"||p.status!=="Sheriff sale"||!p.parcel||!p.notice||p.notice.officialList!==SPOKANE_SALE_LIST)return [];
  const n=p.notice;
  // An earlier or duplicate source observation must not be treated as a new latest snapshot.
  const previous=n.observations??[];
  if(previous.some(x=>x.eventId===p.id&&Date.parse(x.checked)>=Date.parse(review.checkedAt)))return [];
  const matches=review.accessible?review.rows.filter(r=>r.caseNumber===n.caseNumber&&r.date===saleDate(n.date)):[];
  const row=matches.length===1?matches[0]:null;
  let status:EventObservation["status"]="Unable to verify";
  let detail="Exact case and date not confirmed in the reviewed source. No claim of withdrawal or availability.";
  let openingBid=n.openingBid;
  if(row?.status==="listed"){
    status="Listed";
    openingBid=row.openingBidCents===undefined?"Not posted on the county list":money(row.openingBidCents)+" opening bid (tentative)";
    detail="Exact case and scheduled date found in county list. "+openingBid+".";
  }else if(row?.status==="withdrawn"){status="Withdrawn";detail="County list explicitly marks this exact event cancelled or withdrawn.";}
  else if(row?.status==="sold"){detail="County list reports a sale for this exact event. Do not treat it as available; verify disposition.";}
  else if(row?.status==="postponed"){detail="County list indicates postponement. Obtain a new dated notice before using a replacement event.";}
  const observation:EventObservation={eventId:p.id,checked:review.checkedAt,status,source:review.source,detail};
  // Keep old source evidence in the database; the latest payload retains a bounded history for the phone UI.
  const observations=[observation,...previous].slice(0,150);
  // The recheck warning is transient, not a permanent property risk.
  // Source failure stays in observations and the append-only snapshots.
  const recheckWarning="Current sale status requires a new source check.";
  const durableWarnings=(n.warnings??[]).filter(w=>w!==recheckWarning);
  const warnings=[...new Set([...durableWarnings,...(status==="Unable to verify"?[recheckWarning]:[])])];
  const payload:Property={...p,archive:status==="Withdrawn"||row?.status==="sold",notice:{...n,checked:review.checkedAt,openingBid,observations,warnings}};
  return [{event_key:p.id,county_key:"spokane",parcel_key:p.parcel,as_of:review.checkedAt,payload}];
 });
}
