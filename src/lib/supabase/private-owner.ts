import "server-only";
import { createClient } from "./server";
import { privateWorkspaceConfig } from "./private-config";

export async function privateOwner() {
  const config = privateWorkspaceConfig();
  if (!config) return null;
  const supabase = await createClient(config);
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || user.id !== config.owner || user.is_anonymous) return null;
  return { supabase, id: user.id };
}
