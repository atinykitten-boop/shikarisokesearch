import { redirect } from "next/navigation";
import { privateOwner } from "@/lib/supabase/private-owner";
import { canDraft } from "../workspace/records";
import { initialDraft, type Draft } from "../workspace/draft";
import Workspace from "../workspace/workspace";
import { researchedProperties } from "./researched-properties";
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
  return <Workspace extraProperties={researchedProperties} initialDrafts={initialDrafts} saveDraft={saveDraft} signOut={signOut} loadFailed={Boolean(error)} />;
}
