export type EventObservation = { eventId:string; checked:string; status:"Listed"|"Preview"|"Withdrawn"|"Unable to verify"; source:string; detail:string };
export type AuctionNotice = {caseNumber:string; date:string; checked:string; officialList:string; officialNotice:string; openingBid:string; redemption:string; observations?:EventObservation[]; warnings?:string[]; additionalSources?: {label:string; url:string}[] };
export function eventStatus(eventId:string, observations:EventObservation[] = []): string {
  const latest = observations.filter(row=>row.eventId===eventId).sort((a,b)=>b.checked.localeCompare(a.checked))[0];
  return latest?.status ?? "Not verified";
}
export function eventHistory(observations:EventObservation[] = []): EventObservation[] {
  return [...observations].sort((a,b)=>b.checked.localeCompare(a.checked));
}
export type Property = {id:string; address:string; county:string; type:string; status:string; archive:boolean; mode:"practice"|"historical"|"auction"; parcel?:string; notice?: AuctionNotice; timeline?:string; reply?:string};
export const records: Property[] = [
  { id:"PRACTICE", address:"Sample duplex", county:"Thurston", type:"Multifamily", status:"Direct sale practice", archive:false, mode:"practice", timeline:"Flexible", reply:"Yes, I’m open to a cash offer. My timeline is flexible." },
  { id:"PRACTICE-2", address:"Sample bungalow", county:"Mason", type:"Single family", status:"Direct sale practice", archive:false, mode:"practice", timeline:"Next month", reply:"I’d consider selling next month. What closing date did you have in mind?" },
  { id:"25134.3206", address:"1909 W Clarke Ave", county:"Spokane", type:"Land", status:"Tax foreclosure", archive:true, mode:"historical" },
  { id:"PRACTICE-3", address:"Sample triplex", county:"Pierce", type:"Multifamily", status:"Direct sale practice", archive:false, mode:"practice", timeline:"Not stated", reply:"Would you be buying all three units together?" },
  { id:"PRACTICE-4", address:"Sample cottage", county:"Lewis", type:"Single family", status:"Direct sale practice", archive:false, mode:"practice", timeline:"Flexible", reply:"I’m open to hearing your terms. I’m not in a rush." },
  { id:"PRACTICE-5", address:"Sample rambler", county:"Kitsap", type:"Single family", status:"Direct sale practice", archive:false, mode:"practice", timeline:"Not stated", reply:"I’d like to know what inspections you’d need first." },
  { id:"PRACTICE-6", address:"Sample fourplex", county:"Clark", type:"Multifamily", status:"Direct sale practice", archive:false, mode:"practice", timeline:"Not stated", reply:"Can you explain how you’d handle the existing leases?" },
  { id:"PRACTICE-7", address:"Sample townhouse", county:"King", type:"Single family", status:"Direct sale practice", archive:false, mode:"practice", timeline:"Flexible", reply:"I’m still deciding. Could you share your proposed timing?" }
];

export function canDraft(propertyKey: string): boolean {
  return records.some(property => property.id === propertyKey && property.mode === "practice");
}
