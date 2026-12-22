import type { AuctionNotice, EventObservation, Property } from "../workspace/records";
type Row = Record<string,unknown>;
const object = (x:unknown): x is Row => Boolean(x && typeof x==="object" && !Array.isArray(x));
const str = (x:unknown, max=1024): x is string => typeof x==="string" && x.trim().length>0 && x.length<=max;
const key = (x:unknown): x is string => str(x,180) && /^wa-[a-z0-9.-]+$/.test(x);
const source = (x:unknown): x is string => {
  if(!str(x,2048)) return false;
  try{const u=new URL(x);return u.protocol==="https:" && !u.username && !u.password;}catch{return false;}
};
const statuses = ["Listed","Preview","Withdrawn","Unable to verify"];
function parseObservation(x:unknown): EventObservation|null {
  if(!object(x)||!key(x.eventId)||!str(x.checked,40)||!Number.isFinite(Date.parse(x.checked))||!str(x.status,40)||!statuses.includes(x.status)||!source(x.source)||!str(x.detail,2000))return null;
  return {eventId:x.eventId,checked:x.checked,status:x.status as EventObservation["status"],source:x.source,detail:x.detail};
}
export function parseResearchRow(row:unknown):Property|null{
  if(!object(row)||!key(row.event_key)||!str(row.parcel_key,80)||!str(row.county_key,80)||!str(row.as_of,64)||!Number.isFinite(Date.parse(row.as_of)))return null;
  const p=row.payload;
  if(!object(p)||p.mode!=="auction"||p.id!==row.event_key||p.parcel!==row.parcel_key||!str(p.address,260)||!str(p.county,80)||p.county.toLowerCase()!==row.county_key||!str(p.type,160)||!["Sheriff sale","Tax foreclosure"].includes(String(p.status))||typeof p.archive!=="boolean") return null;
  const n=p.notice;
  if(!object(n)||!str(n.caseNumber,180)||!str(n.date,300)||!str(n.checked,300)||!source(n.officialList)||!source(n.officialNotice)||!str(n.openingBid,300)||!str(n.redemption,300)||!Array.isArray(n.observations)||n.observations.length>200) return null;
  const observations:EventObservation[]=[];
  for(const o of n.observations){const parsed=parseObservation(o);if(!parsed)return null;observations.push(parsed);}
  if(!observations.some(o=>o.eventId===row.event_key))return null;
  const warnings = n.warnings;
  if(warnings!==undefined&&(!Array.isArray(warnings)||warnings.length>50||warnings.some(w=>!str(w,2000))))return null;
  const links=n.additionalSources;
  const additionalSources:{label:string;url:string}[]=[];
  if(links!==undefined){
    if(!Array.isArray(links)||links.length>30)return null;
    for(const link of links){if(!object(link)||!str(link.label,180)||!source(link.url))return null;additionalSources.push({label:link.label,url:link.url});}
  }
  const notice:AuctionNotice={caseNumber:n.caseNumber,date:n.date,checked:n.checked,officialList:n.officialList,officialNotice:n.officialNotice,openingBid:n.openingBid,redemption:n.redemption,observations,warnings:warnings as string[]|undefined,additionalSources};
  return {id:row.event_key,parcel:row.parcel_key,address:p.address,county:p.county,type:p.type,status:String(p.status),archive:p.archive,mode:"auction",notice};
}
export function decodeResearchRows(rows:unknown[]):{records:Property[];rejected:number}{
  const records:Property[]=[];const seen=new Set<string>();let rejected=0;
  for(const row of rows){const parsed=parseResearchRow(row);if(!parsed||seen.has(parsed.id)){rejected++;continue;}seen.add(parsed.id);records.push(parsed);}
  return {records,rejected};
}
