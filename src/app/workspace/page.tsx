"use client";
import Link from "next/link";
import { useState } from "react";
import { initialDraft, reduceDraft, approvalIsCurrent, suggestedText } from "./draft";
import styles from "./workspace.module.css";

const records = [
  { id:"25134.3206", address:"1909 W Clarke Ave", county:"Spokane", type:"Land", status:"Tax foreclosure", archive:true },
  { id:"PRACTICE", address:"Sample duplex", county:"Thurston", type:"Multifamily", status:"Direct sale practice", archive:false }
];
const tabs = ["Research","Cash offer","Conversation","Contracts"] as const;
type Section = typeof tabs[number];
const countySource = "https://cp.spokanecounty.org/treasurer/foreclosures/";
const assessorSource = "https://cp.spokanecounty.org/SCOUT/Map/?PID=25134.3206";

export default function Workspace() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [sale, setSale] = useState("");
  const [menu, setMenu] = useState(false);
  const [selected, setSelected] = useState<string|null>(null);
  const [tab, setTab] = useState<Section>("Research");
  const [draft, setDraft] = useState(initialDraft);
  const property = records.find(r => r.id === selected);
  const list = records.filter(r => (!kind || r.type === kind) && (!sale || r.status === sale) && [r.address,r.id,r.county].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  const update = (action: Parameters<typeof reduceDraft>[1]) => setDraft(d => reduceDraft(d, action));
  const open = (id:string, section:Section="Research") => {setSelected(id);setTab(section);setMenu(false);};
  return <main className={styles.app}>
    <header className={styles.header}><button aria-label="Open navigation" aria-expanded={menu} onClick={() => setMenu(!menu)} className={styles.hamb}>☰</button><div className={styles.brand}><span className={styles.mark}>S</span> Shikarisøkesearch</div><Link href="/">Starter home</Link></header>
    {menu && <nav aria-label="Workspace navigation" className={styles.nav}>
      <b>Browse deals</b>
      <button onClick={()=>{setSelected(null);setKind("");setSale("");setQ("");setMenu(false);}}>All sample records</button>
      <button onClick={()=>{setSelected(null);setKind("Multifamily");setSale("");setQ("");setMenu(false);}}>Multifamily</button>
      <button onClick={()=>{setSelected(null);setKind("");setSale("Tax foreclosure");setQ("");setMenu(false);}}>Tax foreclosure</button>
      <button onClick={()=>{setSelected(null);setKind("");setSale("Sheriff sale");setQ("");setMenu(false);}}>Sheriff sales</button>
      <button onClick={()=>open("PRACTICE","Conversation")}>Practice conversation</button>
    </nav>}
    <div className={styles.wrap}>
      {!property ? <>
        <section className={styles.hero}>{process.env.NEXT_PUBLIC_SHIKARI_BRAND_PREVIEW === "1" && <div role="img" aria-label="Shikarisøkesearch neon skyline artwork" className={styles.brandArt}/>}<p className={styles.kicker}>WASHINGTON / WORKSPACE PREVIEW</p><h1>Browse deals</h1><p>Open a sourced property or test the draft workflow on a fictional duplex. No live feed or messaging is connected.</p></section>
        <div className={styles.filters}><label>Search properties<input value={q} onChange={e=>setQ(e.target.value)} placeholder="Address, county or parcel"/></label><label>Property type<select value={kind} onChange={e=>setKind(e.target.value)}><option value="">All types</option><option>Land</option><option>Multifamily</option><option>Single family</option></select></label><label>Sale status<select value={sale} onChange={e=>setSale(e.target.value)}><option value="">All statuses</option><option>Tax foreclosure</option><option>Sheriff sale</option><option>Probate</option><option>Direct sale practice</option></select></label></div>
        <p className={styles.count}>{list.length} {list.length===1?"record":"records"} in this preview</p>
        <div className={styles.grid}>{list.map(r=><button key={r.id} className={styles.card} onClick={()=>open(r.id)}><span className={r.archive?styles.red:styles.pill}>{r.archive?"Historical source":"Fictional demo"}</span><strong>{r.address}</strong><span>{r.county} County · {r.type}</span><span>{r.status}</span><span className={styles.link}>Open property →</span></button>)}</div>
        {list.length===0 && <p className={styles.panel}>No preview records match. This isn’t a search of live listings.</p>}
      </> : <>
        <button className={styles.back} onClick={()=>setSelected(null)}>← Browse deals</button>
        <section className={styles.hero}><p className={styles.kicker}>{property.archive?"HISTORICAL SOURCE / NOT A LIVE LISTING":"FICTIONAL DEMO / NO REAL RECIPIENT"}</p><h1>{property.address}</h1><p>{property.county} County · {property.type} · {property.status}</p></section>
        <nav className={styles.tabs} aria-label="Property sections">{tabs.map(t=><button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}</button>)}</nav>
        <section className={styles.panel} aria-label={tab}>
          {tab==="Research" && (property.archive?<><h2>County record and next steps</h2><dl><dt>Parcel</dt><dd>{property.id}</dd><dt>Source checked</dt><dd>December 19, 2026</dd><dt>Documented</dt><dd>The county tax foreclosure inventory lists this address and parcel together.</dd><dt>Still unknown</dt><dd>Current disposition, availability, legal access, title and market value. A county inventory entry is not an active listing.</dd><dt>Sale contact</dt><dd>Use the county’s published sale instructions. No private owner contact is included.</dd></dl><p><a href={countySource} target="_blank" rel="noreferrer">County foreclosure inventory ↗</a></p><p><a href={assessorSource} target="_blank" rel="noreferrer">County parcel map ↗</a></p></>:<><h2>Practice workspace</h2><p>This fictional multifamily record is for testing a directly negotiated deal. No statements here describe a real property or seller.</p><button className={styles.primary} onClick={()=>setTab("Cash offer")}>Open cash offer</button></>)}
          {tab==="Cash offer" && (property.archive?<><h2>Cash offer unavailable</h2><p>This historical foreclosure record is not a verified direct-sale lead. Review official sale instructions instead of messaging an assumed seller.</p><button className={styles.primary} onClick={()=>open("PRACTICE","Cash offer")}>Try a fictional cash offer</button></>:<>
            <h2>Cash offer draft</h2><p>Enter your own amount. This preview does not estimate value or send the draft.</p>
            <div className={styles.fields}><label>Cash amount ($)<input inputMode="decimal" value={draft.amount} onChange={e=>update({type:"edit",field:"amount",value:e.target.value})}/></label><label>Practice recipient<input value={draft.recipient} onChange={e=>update({type:"edit",field:"recipient",value:e.target.value})}/></label></div>
            <button className={styles.secondary} onClick={()=>update({type:"edit",field:"message",value:suggestedText(draft.amount)})}>Prepare draft</button>
            <label>Exact message<textarea rows={5} value={draft.message} onChange={e=>update({type:"edit",field:"message",value:e.target.value})}/></label>
            <button className={styles.primary} disabled={approvalIsCurrent(draft)||!draft.amount.trim()||!Number.isFinite(Number(draft.amount))||Number(draft.amount)<=0||!draft.recipient.trim()||!draft.message.trim()} onClick={()=>update({type:"approve"})}>Approve draft for practice</button>
            <p className={styles.bar} role="status">{approvalIsCurrent(draft)?"Practice approval saved. Nothing sent.":"Not approved. Editing any field requires fresh approval."}</p></>)}
          {tab==="Conversation" && <><h2>Conversation</h2><p className={styles.pill}>{draft.manual?"Manual control":"Draft assistance only"}</p><p>No seller messages are connected. Any real recipient and message will require separate approval before sending in a future release.</p><button className={styles.secondary} onClick={()=>update({type:"takeover"})} disabled={draft.manual}>Take over</button><p role="status">{draft.manual?"You’re in control. Draft assistance is paused; any prior practice approval was cleared.":"No automatic replies."}</p></>}
          {tab==="Contracts" && <><h2>Contracts</h2><p>Separate from offers and seller replies. No live template, delivery or signature is connected.</p><ul><li>Verify parties, property and authority</li><li>Confirm price, deposit, dates and contingencies</li><li>Use a reviewed template and approve the document separately</li></ul><span className={styles.red}>Not ready to send</span></>}
        </section>
      </>}
    </div>
    <footer className={styles.footer}>Prototype · No external messages, offers, signatures or transactions</footer>
  </main>;
}
