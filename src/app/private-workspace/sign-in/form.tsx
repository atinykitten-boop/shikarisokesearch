"use client";
import { useActionState } from "react";
import { signIn } from "../actions";
import styles from "../../workspace/workspace.module.css";
export function SignInForm() {
  const [message, action, pending] = useActionState(signIn,"");
  return <form action={action}>
    <label>Email<input name="email" type="email" autoComplete="username" required maxLength={254}/></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={1024}/></label>
    <button className={styles.primary} disabled={pending}>{pending?"Signing in…":"Sign in"}</button>
    {message && <p role="alert" className={styles.bar}>{message}</p>}
  </form>;
}
