import { redirect } from "next/navigation";
import { privateOwner } from "@/lib/supabase/private-owner";
import { canDraft } from "../workspace/records";
import { initialDraft, type Draft } from "../workspace/draft";
import Workspace from "../workspace/workspace";
import { decodeResearchRows } from "./research-data";
import { signOut, saveDraft } from "./actions";

export const dynamic = "force-dynamic";

export default async function PrivateWorkspace() {
  const owner = await privateOwner();
  if (!owner) redirect("/private-workspace/sign-in");
  const {data,error} = await owner.supabase.from("property_chat_drafts")
    .select("property_key,message,recipient,amount").eq("owner_id",owner.id);
  const initialDrafts: Record<string,Draft> = {};
  for (const row of data ?? []) {
    if (canDraft(row.property_key)) initialDrafts[row.property_key] = {
      ...initialDraft,message:row.message,amount:row.amount,recipient:row.recipient
    };
  }
  // Read from owner-scoped, security-invoker latest-event view. No service credential in the app.
  // Keyset pagination avoids offset drift, and no failed query substitutes sample research as live.
  const rows:unknown[]=[];
  let cursor="";
  let researchError=false, capped=false;
  try{
    for(let page=0;page<20;page++){
      let query=owner.supabase.from("research_auction_latest").select("event_key,county_key,parcel_key,as_of,payload").eq("owner_id",owner.id).order("event_key",{ascending:true}).limit(200);
      if(cursor)query=query.gt("event_key",cursor);
      const result=await query;
      if(result.error){researchError=true;break;}
      const batch=result.data??[];
      rows.push(...batch);
      if(batch.length<200)break;
      cursor=batch[batch.length-1].event_key;
      if(page===19)capped=true;
    }
  }catch{researchError=true;}
  const {records,rejected}=decodeResearchRows(rows);
  const researchNotice=researchError?"Research database could not fully load. Any displayed records are stored snapshots; retry before relying on them.":rejected?"Some database records failed validation and were hidden.":capped?"Showing the first 4,000 stored auction events.":records.length?"Owner database • stored research snapshots. Reopen or refresh to read the latest imported records.":"No research records have been imported for this account yet.";
  return <Workspace extraProperties={records} initialDrafts={initialDrafts} saveDraft={saveDraft} signOut={signOut} loadFailed={Boolean(error)} researchNotice={researchNotice} researchError={researchError||Boolean(rejected)} />;
}
