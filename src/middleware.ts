import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { privateWorkspaceConfig } from "./lib/supabase/private-config";

export async function middleware(request: NextRequest) {
  const config = privateWorkspaceConfig();
  let response = NextResponse.next({request});
  if (config && request.method === "GET") {
    const supabase = createServerClient(config.url,config.key,{
      cookies: {
        getAll:()=>request.cookies.getAll(),
        setAll(updates: Parameters<SetAllCookies>[0]){
          for (const {name,value} of updates) request.cookies.set(name,value);
          response = NextResponse.next({request});
          for (const {name,value,options} of updates) response.cookies.set(name,value,options);
        }
      }
    });
    // Refresh or invalidate stale cookies. The route and mutations verify ownership independently.
    await supabase.auth.getUser();
  }
  response.headers.set("Cache-Control","private, no-store");
  return response;
}
export const config = {matcher:["/private-workspace/:path*"]};
