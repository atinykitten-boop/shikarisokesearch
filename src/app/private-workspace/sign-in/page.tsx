import Link from "next/link";
import { redirect } from "next/navigation";
import { privateWorkspaceConfig } from "@/lib/supabase/private-config";
import { privateOwner } from "@/lib/supabase/private-owner";
import { SignInForm } from "./form";
import styles from "../../workspace/workspace.module.css";

export const dynamic = "force-dynamic";
export default async function SignIn() {
  const config = privateWorkspaceConfig();
  if (config && await privateOwner()) redirect("/private-workspace");
  return <main className={styles.app}>
    <div className={styles.wrap}>
      <section className={styles.panel}>
        <p className={styles.kicker}>SHIKARISØKESEARCH</p>
        <h1>Private workspace</h1>
        {config?<SignInForm/>:<p>The private workspace hasn’t been connected to an account yet.</p>}
        <p><Link href="/workspace">Open the practice preview</Link></p>
      </section>
    </div>
  </main>;
}
