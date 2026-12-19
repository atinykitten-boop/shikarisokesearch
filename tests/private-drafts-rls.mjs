/* Run against scratch PGlite: install @electric-sql/pglite to a temporary directory
   and set PGLITE_MODULE to the absolute path of its dist/index.js. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
const { PGlite } = await import(process.env.PGLITE_MODULE ? pathToFileURL(process.env.PGLITE_MODULE).href : "@electric-sql/pglite");
const db = new PGlite();
const one = "00000000-0000-4000-8000-000000000001";
const two = "00000000-0000-4000-8000-000000000002";
const migrate = await readFile(new URL("../supabase/migrations/20261219193117_private_property_drafts.sql",import.meta.url),"utf8");
async function actor(role,id,anonymous=false) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({sub:id,is_anonymous:anonymous})]);
  await db.exec(`set role ${role}`);
}
try {
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.jwt() returns jsonb language sql stable as $$ select current_setting('request.jwt.claims', true)::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
    grant usage on schema auth to anon,authenticated;
    insert into auth.users values ('${one}'),('${two}');`);
  await db.exec(migrate);
  const put = "insert into public.property_chat_drafts (owner_id,property_key,message) values ($1,$2,$3) on conflict(owner_id,property_key) do update set message=excluded.message";
  const read = "select property_key,message from public.property_chat_drafts order by property_key";
  await actor("authenticated",one);
  await db.query(put,[one,"PRACTICE","owner one duplex"]);
  await db.query(put,[one,"PRACTICE","edited first draft"]);
  await db.query(put,[one,"PRACTICE-2","owner one bungalow"]);
  assert.deepEqual((await db.query(read)).rows.map(r=>r.message),["edited first draft","owner one bungalow"]);
  await assert.rejects(db.query(put,[two,"PRACTICE","not mine"]), {code:"42501"});
  await assert.rejects(db.query(put,[one,"25134.3206","not a practice lead"]), {code:"23514"});
  await assert.rejects(db.query("update public.property_chat_drafts set owner_id=$1",[two]), {code:"42501"});
  await actor("authenticated",two);
  assert.deepEqual((await db.query(read)).rows,[]);
  await db.query(put,[two,"PRACTICE","owner two duplex"]);
  assert.deepEqual((await db.query(read)).rows,[{property_key:"PRACTICE",message:"owner two duplex"}]);
  let r = await db.query("update public.property_chat_drafts set message='no' where owner_id=$1",[one]);
  assert.equal(r.affectedRows,0);
  await actor("authenticated",one,true);
  assert.deepEqual((await db.query(read)).rows,[]);
  await assert.rejects(db.query(put,[one,"PRACTICE-3","anonymous draft"]), {code:"42501"});
  await actor("anon",null);
  await assert.rejects(db.query(read), {code:"42501"});
  console.log("PASS: own draft upsert, property isolation, second-account isolation, anonymous denied, ownership reassignment denied, archived key denied");
} finally { await db.close(); }
