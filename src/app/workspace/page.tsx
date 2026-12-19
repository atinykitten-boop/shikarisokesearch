"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { initialDraft, reduceDraft, approvalIsCurrent, suggestedText } from "./draft";
import type { Draft } from "./draft";
import styles from "./workspace.module.css";

type Property = {id:string; address:string; county:string; type:string; status:string; archive:boolean; timeline?:string; reply?:string};
const records: Property[] = [
  { id:"PRACTICE", address:"Sample duplex", county:"Thurston", type:"Multifamily", status:"Direct sale practice", archive:false, timeline:"Flexible", reply:"Yes, I’m open to a cash offer. My timeline is flexible." },
  { id:"PRACTICE-2", address:"Sample bungalow", county:"Mason", type:"Single family", status:"Direct sale practice", archive:false, timeline:"Next month", reply:"I’d consider selling next month. What closing date did you have in mind?" },
  { id:"25134.3206", address:"1909 W Clarke Ave", county:"Spokane", type:"Land", status:"Tax foreclosure", archive:true },
  { id:"PRACTICE-3", address:"Sample triplex", county:"Pierce", type:"Multifamily", status:"Direct sale practice", archive:false, timeline:"Not stated", reply:"Would you be buying all three units together?" },
  { id:"PRACTICE-4", address:"Sample cottage", county:"Lewis", type:"Single family", status:"Direct sale practice", archive:false, timeline:"Flexible", reply:"I’m open to hearing your terms. I’m not in a rush." },
  { id:"PRACTICE-5", address:"Sample rambler", county:"Kitsap", type:"Single family", status:"Direct sale practice", archive:false, timeline:"Not stated", reply:"I’d like to know what inspections you’d need first." },
  { id:"PRACTICE-6", address:"Sample fourplex", county:"Clark", type:"Multifamily", status:"Direct sale practice", archive:false, timeline:"Not stated", reply:"Can you explain how you’d handle the existing leases?" },
  { id:"PRACTICE-7", address:"Sample townhouse", county:"King", type:"Single family", status:"Direct sale practice", archive:false, timeline:"Flexible", reply:"I’m still deciding. Could you share your proposed timing?" }
];
const tabs = ["Conversation","Why call","Next steps","Buyer outreach","Research","Cash offer","Contracts"] as const;
type Section = typeof tabs[number];
const countySource = "https://cp.spokanecounty.org/treasurer/foreclosures/";
const assessorSource = "https://cp.spokanecounty.org/SCOUT/Map/?PID=25134.3206";

export default function Workspace() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [sale, setSale] = useState("");
  const [menu, setMenu] = useState(false);
  const [selected, setSelected] = useState<string|null>(null);
  const [tab, setTab] = useState<Section>("Conversation");
  const [drafts, setDrafts] = useState<Record<string,Draft>>({});
  const drawer = useRef<HTMLDialogElement>(null);
  const [railSearch, setRailSearch] = useState("");
  const [review, setReview] = useState<string|null>(null);
  const property = records.find(r => r.id === selected);
  const list = records.filter(r => (!kind || r.type === kind) && (!sale || r.status === sale) && [r.address,r.id,r.county].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  const draft = (selected && drafts[selected]) || initialDraft;
  const update = (action: Parameters<typeof reduceDraft>[1]) => {
    if (selected && !property?.archive) setDrafts(prev=>({...prev,[selected]:reduceDraft(prev[selected] || initialDraft,action)}));
  };
  const open = (id:string, section:Section="Conversation") => {setSelected(id);setReview(null);setTab(section);setMenu(false);};
  const railItems = records.filter(r=>[r.address,r.county,r.type,r.status,r.id].join(" ").toLowerCase().includes(railSearch.trim().toLowerCase()));
  const propertyList = ()=><>
    <label className={styles.railSearch}>Find a property<input placeholder="Address, county or type" value={railSearch} onChange={e=>setRailSearch(e.target.value)}/></label>
    <div className={styles.railScroll} aria-label="Scrollable property list">{railItems.length?railItems.map(r=><button className={styles.railRow} key={r.id} aria-current={r.id===selected?"true":undefined} onClick={()=>{open(r.id);drawer.current?.close();}}>
      <span className={styles.railIcon} aria-hidden="true">{r.archive?"◈":"⌂"}</span><span><strong>{r.address}</strong><small>{r.county} County · {r.archive?"Historical":"Demo"}</small></span>
    </button>):<p className={styles.threadNote}>No matching preview properties.</p>}</div>
  </>;
  return <main className={styles.app}>
    <header className={styles.header}><button aria-label="Open navigation" aria-expanded={menu} onClick={() => setMenu(!menu)} className={styles.hamb}>☰</button><div className={styles.brand}><span className={process.env.NEXT_PUBLIC_SHIKARI_BRAND_PREVIEW === "1" ? styles.brandMark : styles.mark} aria-hidden="true">{process.env.NEXT_PUBLIC_SHIKARI_BRAND_PREVIEW === "1" ? "" : "S"}</span> Shikarisøkesearch</div><Link href="/">Starter home</Link></header>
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
      <div className={styles.dealLayout}>
        <aside className={styles.rail} aria-label="Properties">
          <div className={styles.railHead}><strong>Properties</strong><button className={styles.back} onClick={()=>setSelected(null)}>Browse all</button></div>
          {propertyList()}
        </aside>
        <dialog ref={drawer} className={styles.railDrawer} aria-label="Properties" onClick={e=>{if(e.target===e.currentTarget)drawer.current?.close();}}>
          <div className={styles.railHead}><strong>Properties</strong><button autoFocus className={styles.back} onClick={()=>drawer.current?.close()}>Close</button></div>
          {propertyList()}
          <button className={styles.railBrowse} onClick={()=>{drawer.current?.close();setSelected(null);}}>Browse all properties</button>
        </dialog>
        <div className={styles.dealContent}>
        <div className={styles.dealTop}><button className={`${styles.back} ${styles.railToggle}`} onClick={()=>drawer.current?.showModal()} aria-haspopup="dialog">☰ Properties</button><div><strong>{property.address}</strong><small>{property.county} County · {property.archive?"Historical record":"Fictional demo"}</small></div><button className={styles.back} aria-pressed={tab==="Contracts"} onClick={()=>setTab("Contracts")}>Contracts</button></div>
        <div className={styles.dealFrame}>
          <div className={styles.banner}>
            {!property.archive && <svg viewBox="0 0 680 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x2="1" y2="1"><stop stopColor="#522274"/><stop offset="1" stopColor="#1c112b"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h680v140H0z"/><circle cx="540" cy="42" r="22" fill="#f37894"/><path fill="#281935" d="M0 111l116-62 103 38 135-39 158 63 168-38v67H0z"/><path fill="#120d1c" d="M0 129l97-9 120 7 139-13 123 10 201-10v26H0z"/><path fill="#b284bb" d="M229 58h225v71H229z"/><path fill="#36203e" d="M210 64l63-43h137l63 43z"/><path fill="#533960" d="M229 74h225v55H229z"/><path fill="#ffd28e" d="M251 80h32v22h-32zm150 0h32v22h-32z"/><path fill="#241831" d="M297 82h30v47h-30zm57 0h30v47h-30z"/><path stroke="#e1acd3" strokeWidth="2" d="M341 65v64"/></svg>}
            <span>{property.archive?"No verified photo":"Illustration • demo property"}</span>
          </div>
          <dl className={styles.stats}><div><dt>Motivation</dt><dd>{property.archive?"Unknown":"Not rated"}</dd></div><div><dt>Timeline</dt><dd>{property.archive?"Unknown":property.timeline}</dd></div><div><dt>Replies</dt><dd>{property.archive?"0":"1 demo"}</dd></div></dl>
          <nav className={styles.threadTabs} aria-label="Conversation tools">{tabs.slice(0,4).map(t=><button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}</button>)}</nav>
          {tab==="Conversation" ? <>
            <div className={styles.mode}><span>{property.archive?"Seller chat unavailable":draft.manual?"Manual control":"AI drafts only · approval required"}</span>{!property.archive && <button className={styles.back} disabled={draft.manual} onClick={()=>{setReview(null);update({type:"takeover"});}}>Take over</button>}</div>
            <div className={styles.thread} aria-label="Seller conversation">
              {property.archive ? <p>No verified seller conversation for this historical county record. See the official sale instructions in Research.</p> : <>
                <div className={styles.outgoing}><small>You · example</small><p>Hi! Are you still considering selling the {property.address.replace("Sample ","")}?</p></div>
                <div className={styles.incoming}><small>Seller · example</small><p>{property.reply}</p></div>
                {review===null && draft.amount && draft.message && !approvalIsCurrent(draft) && <div className={styles.outgoing}><small>Unsent draft</small><p>{draft.message}</p></div>}
                {review!==null && <div className={styles.outgoing}><small>Review · not sent</small><p>{review}</p><button className={styles.back} onClick={()=>setReview(null)}>Keep editing</button></div>}
              </>}
            </div>
            {!property.archive && <form className={styles.composer} onSubmit={e=>{e.preventDefault();if(draft.message.trim())setReview(draft.message);}}>
              <textarea aria-label="Type a message" placeholder="Type a message…" rows={1} value={draft.message} onChange={e=>{setReview(null);update({type:"edit",field:"message",value:e.target.value});}}/>
              <button className={styles.review} disabled={!draft.message.trim()}>Review</button>
            </form>}
            {!property.archive && <p className={styles.threadNote} role="status">{review!==null?"Practice review only. No message was sent.":draft.manual?"You’re in control. Prior practice approval cleared.":"Practice chat only. No messages can be sent."}</p>}
          </> : <section className={styles.panel} aria-label={tab}>
          {tab==="Why call" && <><h2>Why call</h2><p>{property.archive?"No verified private seller to contact.":"The sample seller invited a cash offer. This is not a real lead."}</p></>}
          {tab==="Next steps" && <><h2>Next steps</h2><p>{property.archive?"Check the published county sale instructions and verify disposition.":"Review the property facts, then return to the thread or prepare a cash offer draft."}</p></>}
          {tab==="Buyer outreach" && <><h2>Buyer outreach</h2><p>No buyers connected. Select recipients and review the exact message before any outreach in a future release.</p></>}
          {tab==="Research" && (property.archive?<><h2>County record and next steps</h2><dl><dt>Parcel</dt><dd>{property.id}</dd><dt>Source checked</dt><dd>December 19, 2026</dd><dt>Documented</dt><dd>The county tax foreclosure inventory lists this address and parcel together.</dd><dt>Still unknown</dt><dd>Current disposition, availability, legal access, title and market value. A county inventory entry is not an active listing.</dd><dt>Sale contact</dt><dd>Use the county’s published sale instructions. No private owner contact is included.</dd></dl><p><a href={countySource} target="_blank" rel="noreferrer">County foreclosure inventory ↗</a></p><p><a href={assessorSource} target="_blank" rel="noreferrer">County parcel map ↗</a></p></>:<><h2>Practice workspace</h2><p>This fictional property is for testing a directly negotiated deal. No statements here describe a real property or seller.</p><button className={styles.primary} onClick={()=>setTab("Cash offer")}>Open cash offer</button></>)}
          {tab==="Cash offer" && (property.archive?<><h2>Cash offer unavailable</h2><p>This historical foreclosure record is not a verified direct-sale lead. Review official sale instructions instead of messaging an assumed seller.</p><button className={styles.primary} onClick={()=>open("PRACTICE","Cash offer")}>Try a fictional cash offer</button></>:<>
            <h2>Cash offer draft</h2><p>Enter your own amount. This preview does not estimate value or send the draft.</p>
            <div className={styles.fields}><label>Cash amount ($)<input inputMode="decimal" value={draft.amount} onChange={e=>update({type:"edit",field:"amount",value:e.target.value})}/></label><label>Practice recipient<input value={draft.recipient} onChange={e=>update({type:"edit",field:"recipient",value:e.target.value})}/></label></div>
            <button className={styles.secondary} disabled={draft.manual} onClick={()=>{setReview(null);update({type:"edit",field:"message",value:suggestedText(draft.amount,property.address.toLowerCase())});}}>Prepare draft</button> <button className={styles.secondary} disabled={!draft.message.trim()} onClick={()=>{setReview(draft.message);setTab("Conversation");}}>Preview in chat</button>
            <label>Exact message<textarea rows={5} value={draft.message} onChange={e=>update({type:"edit",field:"message",value:e.target.value})}/></label>
            <button className={styles.primary} disabled={approvalIsCurrent(draft)||!draft.amount.trim()||!Number.isFinite(Number(draft.amount))||Number(draft.amount)<=0||!draft.recipient.trim()||!draft.message.trim()} onClick={()=>update({type:"approve"})}>Approve draft for practice</button>
            <p className={styles.bar} role="status">{approvalIsCurrent(draft)?"Practice approval saved. Nothing sent.":"Not approved. Editing any field requires fresh approval."}</p></>)}
          {tab==="Contracts" && <><h2>Contracts</h2><p>Separate from offers and seller replies. No live template, delivery or signature is connected.</p><ul><li>Verify parties, property and authority</li><li>Confirm price, deposit, dates and contingencies</li><li>Use a reviewed template and approve the document separately</li></ul><span className={styles.red}>Not ready to send</span></>}
        </section>}
          <div className={styles.dealTools}><button className={styles.back} aria-pressed={tab==="Research"} onClick={()=>setTab("Research")}>Research</button><button className={styles.back} aria-pressed={tab==="Cash offer"} onClick={()=>setTab("Cash offer")}>Cash offer</button></div>
        </div>
        </div>
      </div>
      </>}
    </div>
    <footer className={styles.footer}>Prototype · No external messages, offers, signatures or transactions</footer>
  </main>;
}
