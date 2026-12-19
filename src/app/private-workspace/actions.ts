"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { privateWorkspaceConfig } from "@/lib/supabase/private-config";
import { privateOwner } from "@/lib/supabase/private-owner";
import { canDraft } from "../workspace/records";
import { parseDraft, type SaveDraftResult } from "../workspace/saved-draft";

export async function signIn(_state: string, form: FormData): Promise<string> {
  const config = privateWorkspaceConfig();
  if (!config) return "Private workspace isn’t configured.";
  const email = form.get("email"), password = form.get("password");
  const failed = "Couldn’t sign in. Check your private workspace account.";
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password || email.length > 254 || password.length > 1024) return failed;
  const supabase = await createClient(config);
  const {data,error} = await supabase.auth.signInWithPassword({email:email.trim(),password});
  if (error || !data.user) return failed;
  if (data.user.id !== config.owner || data.user.is_anonymous) {
    await supabase.auth.signOut({scope:"local"});
    return failed;
  }
  redirect("/private-workspace");
}
export async function signOut() {
  const config = privateWorkspaceConfig();
  if (config) {
    const supabase = await createClient(config);
    await supabase.auth.signOut({scope:"local"});
  }
  redirect("/private-workspace/sign-in");
}
export async function saveDraft(propertyKey:string, raw:unknown): Promise<SaveDraftResult> {
  const owner = await privateOwner();
  if (!owner) return {ok:false,message:"Your session expired. Sign in again before saving."};
  const draft = parseDraft(raw);
  if (!canDraft(propertyKey) || !draft) return {ok:false,message:"Check your message, recipient, and cash amount."};
  const {error} = await owner.supabase.from("property_chat_drafts").upsert({
    owner_id:owner.id,property_key:propertyKey,...draft,updated_at:new Date().toISOString()
  },{onConflict:"owner_id,property_key"});
  return error ? {ok:false,message:"Couldn’t save the draft. Try again."} : {ok:true};
}
