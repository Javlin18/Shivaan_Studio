"use client";

/**
 * Halden Admin CMS — faithful port of halden-admin.html
 * Every button works: Save, Import, Export, Reset, Add/Delete/Move items,
 * Collection tabs picker, Product sliders with mode-driven product picker,
 * per-item on/off toggle, window.onbeforeunload dirty guard.
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import ImageUploader from "../../../components/admin/ImageUploader";

/* ── types ── */
type Cfg = Record<string, any>;

/* ── DEFAULT exactly matches halden-admin.html DEFAULT ── */
const DEFAULT: Cfg = {
  settings: { whatsapp: "910000000000", handle: "@shivaan.studio", announce: "Every piece can be made to your measure." },
  hero: [
    { title: "Linen\nBeyond\nSummers", sub: "Effortless. Refined. Timeless.", btn: "Shop now", link: "#new", image: "", on: true },
    { title: "Festive\nEdit", sub: "Kurta sets ready to ship in 10 days.", btn: "Shop now", link: "#new", image: "", on: true },
    { title: "Made\nfor you", sub: "Love a piece? We can tailor it to your measure.", btn: "Ask about bespoke", link: "#bespoke", image: "", on: true },
  ],
  occasions: [
    { name: "Cocktail", link: "#", image: "", on: true },
    { name: "Mehendi", link: "#", image: "", on: true },
    { name: "Haldi", link: "#", image: "", on: true },
    { name: "Reception", link: "#", image: "", on: true },
    { name: "Sangeet", link: "#", image: "", on: true },
    { name: "Wedding", link: "#", image: "", on: true },
  ],
  banner: { title: "Signature style starts here", sub: "Shirts and separates, ready to wear", btn: "Shop now", link: "#", image: "", on: true },
  products: [
    { id: "p1",  name: "Black Satin Linen Embroidered Bandi Set",    price: 24500,  ships: "18-20", rating: "5.0 ★ | 1", image: "", link: "#", new: true,  on: true },
    { id: "p2",  name: "Pink Rose Silk Embroidered Kurta Set",        price: 16900,  ships: "10-12", rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "p3",  name: "Wine Satin Linen Embroidered Kurta Set",      price: 18900,  ships: "12-15", rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "p4",  name: "Rose Silk Printed Mirror Work Kurta Set",     price: 14940,  ships: "10-12", rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "p5",  name: "Ivory Chikankari Kurta Set",                  price: 12500,  ships: "10-12", rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "p6",  name: "Navy Embroidered Indo-Western Set",           price: 32000,  ships: "12-15", rating: "",          image: "", link: "#", new: false, on: true },
    { id: "p7",  name: "Charcoal Velvet Bandhgala",                   price: 41500,  ships: "18-20", rating: "4.4 ★ | 5", image: "", link: "#", new: false, on: true },
    { id: "p8",  name: "Ivory Jodhpuri Set",                          price: 27900,  ships: "10-12", rating: "",          image: "", link: "#", new: false, on: true },
    { id: "p9",  name: "Olive Linen Nehru Jacket Set",                price: 19800,  ships: "10-12", rating: "",          image: "", link: "#", new: false, on: true },
    { id: "p10", name: "Black Tuxedo Kurta Set",                      price: 35500,  ships: "12-15", rating: "",          image: "", link: "#", new: false, on: true },
    { id: "p11", name: "Cream Floral Embroidered Sherwani",           price: 94300,  ships: "20-25", rating: "5.0 ★ | 1", image: "", link: "#", new: false, on: true },
    { id: "p12", name: "Cream Lucknowi Sherwani with Zardozi",        price: 29970,  ships: "10-12", rating: "4.4 ★ | 5", image: "", link: "#", new: false, on: true },
    { id: "p13", name: "Cream Silk Sherwani with Embroidery",         price: 123000, ships: "25-30", rating: "4.3 ★ | 6", image: "", link: "#", new: false, on: true },
    { id: "p14", name: "Cream Hand-Embroidered Silk Sherwani",        price: 78535,  ships: "20-25", rating: "4.5 ★ | 2", image: "", link: "#", new: false, on: true },
    { id: "p15", name: "Gold Brocade Sherwani",                       price: 88000,  ships: "20-25", rating: "",          image: "", link: "#", new: false, on: true },
    { id: "p16", name: "Ivory Linen Kurta Set with Pintucks",         price: 9800,   ships: "10-12", rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "p17", name: "Sage Green Cotton Silk Kurta Jacket Set",     price: 17900,  ships: "10-12", rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "p18", name: "Midnight Blue Velvet Nehru Jacket",           price: 15500,  ships: "12-15", rating: "4.6 ★ | 8", image: "", link: "#", new: true,  on: true },
    { id: "p19", name: "Mustard Chanderi Kurta Set",                  price: 13200,  ships: "10-12", rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "p20", name: "Maroon Raw Silk Bandhgala",                   price: 38500,  ships: "18-20", rating: "",          image: "", link: "#", new: false, on: true },
    { id: "p21", name: "Powder Blue Linen Shirt",                     price: 6900,   ships: "7-10",  rating: "4.7 ★ | 12",image: "", link: "#", new: true,  on: true },
    { id: "p22", name: "Sand Embroidered Linen Shirt",                price: 7800,   ships: "7-10",  rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "p23", name: "Olive Camp Collar Linen Shirt",               price: 6500,   ships: "7-10",  rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "p24", name: "White Resort Linen Shirt with Bird Print",    price: 7200,   ships: "7-10",  rating: "4.5 ★ | 4", image: "", link: "#", new: true,  on: true },
    { id: "p25", name: "Grey Linen Co-ord Set",                       price: 11900,  ships: "10-12", rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "p26", name: "Tan Leather Kolhapuri Sandals",               price: 4800,   ships: "5-7",   rating: "",          image: "", link: "#", new: false, on: true },
    { id: "p27", name: "Black Velvet Embroidered Mojari",             price: 6200,   ships: "5-7",   rating: "4.8 ★ | 9", image: "", link: "#", new: false, on: true },
    { id: "p28", name: "Gold Zari Stole",                             price: 4500,   ships: "5-7",   rating: "",          image: "", link: "#", new: false, on: true },
    { id: "p29", name: "Pearl and Emerald Brooch",                    price: 2900,   ships: "5-7",   rating: "",          image: "", link: "#", new: false, on: true },
    { id: "p30", name: "Ivory Pocket Square Set",                     price: 1800,   ships: "5-7",   rating: "",          image: "", link: "#", new: false, on: true },
    { id: "p31", name: "Beige Suede Loafers",                         price: 8900,   ships: "7-10",  rating: "",          image: "", link: "#", new: false, on: true },
    { id: "prod_a8c4c69b58a1", name: "White Kurta",                   price: 3500,   ships: "10-12", rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "prod_d7007d736b3b", name: "Brown Kurta",                   price: 20000,  ships: "10-12", rating: "",          image: "", link: "#", new: true,  on: true },
    { id: "prod_01",           name: "Green Kurta",                    price: 4500,   ships: "10-12", rating: "",          image: "", link: "#", new: true,  on: true },
  ],
  tabs: [
    { name: "Folk Fusion", ids: ["p1","p2","p3","p4","p5"] },
    { name: "Milan",       ids: ["p6","p7","p8","p9","p10"] },
    { name: "Muhurtham",   ids: ["p11","p12","p13","p14","p15"] },
  ],
  reviews: [
    { name: "Customer name", stars: 5, text: "Review text goes here, for example about the fit and the compliments received.", on: true },
    { name: "Customer name", stars: 5, text: "Review text goes here, for example about the handwork and quality.", on: true },
    { name: "Customer name", stars: 5, text: "Review text goes here, for example about comfort and delivery.", on: true },
    { name: "Customer name", stars: 5, text: "Review text goes here, for example about the bespoke experience.", on: true },
  ],
  instagram: Array.from({ length: 6 }, () => ({ image: "", link: "#", on: true })),
  socials: [
    { label: "Instagram", url: "#", on: true },
    { label: "YouTube",   url: "#", on: true },
    { label: "Pinterest", url: "#", on: true },
    { label: "Facebook",  url: "#", on: true },
  ],
  sliders: [
    { title: "Trending this week",        sub: "What everyone is booking for the season",    place: "after-occasions", style: "ranked",   mode: "manual", max: 0,     limit: 0, link: "#", ids: ["p3","p12","p15","p17","p21"], on: true },
    { title: "Ready to ship",             sub: "At your door in 10 to 12 days",              place: "after-banner",    style: "standard", mode: "fast",   max: 0,     limit: 8, link: "#", ids: [], on: true },
    { title: "Under ₹20,000",             sub: "Festive looks that stay light on the budget",place: "after-tabs",      style: "wide",     mode: "price",  max: 20000, limit: 9, link: "#", ids: [], on: true },
    { title: "Linen and summer shirts",   sub: "Easy pieces for daytime",                    place: "after-tabs",      style: "compact",  mode: "manual", max: 0,     limit: 0, link: "#", ids: ["p21","p22","p23","p24","p25"], on: true },
    { title: "Finish the look",           sub: "Footwear, stoles and brooches",              place: "after-bespoke",   style: "compact",  mode: "manual", max: 0,     limit: 0, link: "#", ids: ["p26","p27","p28","p29","p30","p31"], on: true },
    { title: "New arrivals",              sub: "Just in this month",                         place: "after-bespoke",   style: "wide",     mode: "new",    max: 0,     limit: 9, link: "#", ids: [], on: true },
  ],
};

/* ── section schema matching halden-admin.html SECS ── */
const SECS: Record<string, any> = {
  hero:      { t: "Hero slides",       hint: "Shown in a rotating slider at the top. Hidden slides stay saved.",
               f: [["title","Heading (use Enter for a new line)","area","w"],["sub","Subtext","text"],["btn","Button text","text"],["link","Button link","text"],["image","Desktop Image URL","image"],["mobileImage","Mobile Image URL (Optional)","image"],["showBtn","Show button","check"],["fullLink","Make entire slide clickable","check"]],
               n: () => ({ title:"New slide", sub:"", btn:"Shop now", link:"#", image:"", mobileImage:"", showBtn:true, fullLink:false, on:true }),
               lab: (i:any) => i.title.split("\n").join(" ") },
  occasions: { t: "Shop by occasion",  hint: "Tiles in the occasion carousel.",
               f: [["name","Name","text"],["link","Link","text"],["image","Image URL","image","w"]],
               n: () => ({ name:"New occasion", link:"#", image:"", on:true }),
               lab: (i:any) => i.name },
  products:  { t: "Products",          hint: "Your catalogue. Add products here, then place them in a collection tab.",
               f: [["db_id", "Link to Live Database Product", "db_product", "w"], ["name","Name (Overrides DB)","text","w"],["price","Price (₹)","number"],["ships","Ships in (days)","text"],["rating","Rating label","text"],["link","Product link","text"],["image","Image URL","image","w"],["new","Show NEW badge","check"]],
               n: () => ({ id:"p"+Date.now(), name:"New product", price:0, ships:"10-12", rating:"", image:"", link:"#", new:true, on:true }),
               lab: (i:any) => i.name + " · ₹" + Number(i.price).toLocaleString("en-IN") },
  reviews:   { t: "Customer reviews",  hint: "",
               f: [["name","Name","text"],["stars","Stars (1-5)","number"],["text","Review","area","w"]],
               n: () => ({ name:"Customer", stars:5, text:"", on:true }),
               lab: (i:any) => i.name + " · " + i.stars + "★" },
  instagram: { t: "Instagram grid",    hint: "Up to 6 posts show on the homepage.",
               f: [["image","Image URL","image"],["link","Post link","text"]],
               n: () => ({ image:"", link:"#", on:true }),
               lab: (i:any) => i.link || "Post" },
  socials:   { t: "Social links",      hint: "",
               f: [["label","Name","text"],["url","URL","text"]],
               n: () => ({ label:"Instagram", url:"#", on:true }),
               lab: (i:any) => i.label },
};

const SINGLE: Record<string, any> = {
  banner:   { t: "Banner",   hint: "The full-width banner under the occasion carousel.",
              f: [["title","Heading","text","w"],["sub","Subtext","text"],["btn","Button text","text"],["link","Button link","text"],["image","Desktop Image URL","image"],["mobileImage","Mobile Image URL (Optional)","image"],["on","Show banner","check"]] },
  settings: { t: "Settings", hint: "Used for every WhatsApp button, including Customise this piece.",
              f: [["whatsapp","WhatsApp number with country code, no + (e.g. 919876543210)","text"],["handle","Instagram handle","text"],["announce","Announcement bar text (leave empty to hide)","text","w"]] },
};

const ORDER = ["hero","occasions","banner","tabs","sliders","reviews","instagram","socials","settings"];
const NAMES: Record<string,string> = { tabs: "Collection tabs", sliders: "Product sliders" };

const OPT = {
  place: [["after-occasions","After occasions"],["after-banner","After banner"],["after-tabs","After collection tabs"],["after-bespoke","After bespoke section"]],
  style: [["standard","Standard cards"],["wide","Large cards"],["compact","Compact, 6 across"],["ranked","Ranked 1, 2, 3"]],
  mode:  [["manual","Pick by hand"],["price","Everything under a price"],["fast","Everything shipping in 12 days or less"],["new","Everything marked NEW"]],
};
const SL_FIELDS = [
  ["title","Title","text"],["sub","Subtitle","text"],
  ["place","Where on the homepage","select","",OPT.place],
  ["style","Look","select","",OPT.style],
  ["mode","Which products","select","",OPT.mode,"rr"],
  ["max","Price limit (₹, used by \"under a price\")","number"],
  ["limit","Max items (0 = all)","number"],
  ["link","\"View all\" link","text"],
];

/* ── deep-path set ── */
function setPath(obj: any, path: string, val: any): any {
  const parts = path.split(".");
  const key = parts.pop()!;
  let cur = obj;
  for (const p of parts) cur = cur[p];
  cur[key] = val;
  return { ...obj };
}
function getPath(obj: any, path: string): any {
  return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
function mv(arr: any[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const a = [...arr];
  [a[i], a[j]] = [a[j], a[i]];
  return a;
}

/* ── Field renderer ── */
function Field({ path, spec, val, onChange, allDbProducts = [] }: { path: string; spec: any[]; val: any; onChange: (p: string, v: any) => void; allDbProducts?: any[] }) {
  const [k, label, type, w, options, rr] = spec;
  const fullPath = `${path}.${k}`;
  const isWide = w === "w";

  if (type === "select") return (
    <label className={`f${isWide ? " w" : ""}`}>{label}
      <select value={val ?? ""} onChange={e => { onChange(fullPath, e.target.value); }}>
        {(options as string[][]).map(([v, l]: string[]) =>
          <option key={v} value={v}>{l}</option>
        )}
      </select>
    </label>
  );
  if (type === "check") return (
    <label className={`f${isWide ? " w" : ""}`} style={{ display:"flex", gap:8, alignItems:"center" }}>
      <input type="checkbox" checked={!!val} onChange={e => onChange(fullPath, e.target.checked)} style={{ width:"auto", margin:0 }} />
      {label}
    </label>
  );
  if (type === "area") return (
    <label className={`f${isWide ? " w" : ""}`}>{label}
      <textarea rows={k === "title" ? 3 : 2} value={val ?? ""} onChange={e => onChange(fullPath, e.target.value)} />
    </label>
  );
  if (type === "image") return (
    <div className={`f${isWide ? " w" : ""}`}>
      <span style={{ fontSize: '11px', color: 'var(--color-ink)', opacity: 0.6, marginBottom: 8, display: 'block', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</span>
      <ImageUploader value={val ?? ""} onChange={(url) => onChange(fullPath, url)} />
    </div>
  );
  if (type === "db_product") return (
    <label className={`f${isWide ? " w" : ""}`}>{label}
      <select value={val ?? ""} onChange={e => { onChange(fullPath, e.target.value); }}>
        <option value="">(None - Manual Entry)</option>
        {allDbProducts.map((p: any) => (
          <option key={p._id || p.id} value={p._id || p.id}>{p.title || p.name}</option>
        ))}
      </select>
    </label>
  );
  return (
    <label className={`f${isWide ? " w" : ""}`}>{label}
      <input type={type} value={val ?? ""} onChange={e => onChange(fullPath, type === "number" ? Number(e.target.value) : e.target.value)} />
    </label>
  );
}

/* ── Product picker for tabs & manual sliders ── */
function ProductPicker({ ids, onChange, allDbProducts }:
  { ids: string[]; onChange: (newIds: string[]) => void; allDbProducts: any[] }) {
  const P: Record<string,any> = Object.fromEntries((allDbProducts || []).map((p:any) => [p.id, p]));
  const free = (allDbProducts || []).filter((p:any) => !ids.includes(p.id));
  return (
    <div style={{ marginTop:12 }}>
      <div className="chips">
        {ids.length === 0 && <p className="hint">No products yet.</p>}
        {ids.map((id, j) => {
          const p = P[id];
          if (!p) return null;
          return (
            <div key={j} className={`chip${p.on === false ? " off" : ""}`}>
              <span>{p.title || p.name}</span>
              <button title="Move up" onClick={() => onChange(mv(ids, j, -1))} disabled={j === 0}>↑</button>
              <button title="Move down" onClick={() => onChange(mv(ids, j, 1))} disabled={j === ids.length - 1}>↓</button>
              <button className="del" onClick={() => onChange(ids.filter((_,x) => x !== j))}>Remove</button>
            </div>
          );
        })}
      </div>
      <label className="f">Add a product
        <select value="" onChange={e => { if (e.target.value) onChange([...ids, e.target.value]); }}>
          <option value="">Choose a product…</option>
          {free.map((p:any) => <option key={p.id} value={p.id}>{p.title || p.name}</option>)}
        </select>
      </label>
    </div>
  );
}

/* ── Main CMS component ── */
export default function CMSBuilder({ initialConfig, allProducts = [] }: { initialConfig: Cfg | null, allProducts?: any[] }) {
  const [S, setS] = useState<Cfg>(() => initialConfig || JSON.parse(JSON.stringify(DEFAULT)));
  const [sec, setSec] = useState<string>("hero");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(initialConfig ? "Live config loaded" : "Using defaults");
  const [justSaved, setJustSaved] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const upsertBlock = useMutation(api.admin.upsertCmsBlock);

  /* dirty guard — matches window.onbeforeunload in original */
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) { e.preventDefault(); return ""; }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  /* Keyboard shortcut: Ctrl+S / Cmd+S → save */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (dirty && !saving) save();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dirty, saving]);

  const mark = useCallback((newS: Cfg) => { setS(newS); setDirty(true); setStatus("Unsaved changes"); }, []);

  /* field change — resolves dot-path into S */
  const handleChange = useCallback((path: string, val: any) => {
    setS(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      const parts = path.split(".");
      const key = parts.pop()!;
      let cur = next;
      for (const p of parts) cur = cur[p];
      cur[key] = val;
      return next;
    });
    setDirty(true);
    setStatus("Unsaved changes");
  }, []);

  /* Save → Network Graph Node */
  const save = async () => {
    if (saving) return;
    setSaving(true);
    setStatus('Saving…');
    try {
      await upsertBlock({ uid: "halden_homepage", payload: JSON.stringify(S) });
      try { await fetch('/api/revalidate', { method: 'POST' }); } catch(err){}
      const ts = new Date().toLocaleTimeString();
      setDirty(false);
      setSavedAt(ts);
      setStatus('Live · saved at ' + ts);
      // Pulse the View homepage button for 8 seconds
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 8000);
      toast('✓ Saved and live. Open the homepage to see your changes.');
    } catch (err: any) {
      setStatus('Save failed');
      toast('Could not save: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  /* Export → download JSON */
  const exportCfg = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: "application/json" }));
    a.download = "homepage-config.json";
    a.click();
  };

  /* Import ← file picker */
  const importCfg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    f.text().then(text => {
      try {
        const parsed = JSON.parse(text);
        setS(parsed);
        setDirty(true);
        setStatus("Unsaved changes");
        toast("Imported. Review and save.");
      } catch {
        toast("That file is not valid JSON.");
      }
    });
    e.target.value = "";
  };

  /* Reset */
  const reset = () => {
    if (!confirm("Reset everything to the original homepage?")) return;
    setS(JSON.parse(JSON.stringify(DEFAULT)));
    setDirty(true);
    setStatus("Unsaved changes");
  };

  /* toast */
  const [toastMsg, setToastMsg] = useState("");
  const toastTimer = useRef<any>(null);
  const toast = (m: string) => {
    setToastMsg(m);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 2500);
  };

  /* Generic list section (hero, occasions, products, reviews, instagram, socials) */
  const ListSection = ({ secKey }: { secKey: string }) => {
    const D = SECS[secKey];
    const items: any[] = S[secKey] || [];
    return (
      <>
        <div className="hd">
          <h2>{D.t}</h2>
          <button className="pri" onClick={() => {
            const next = { ...S, [secKey]: [...items, D.n()] };
            mark(next);
          }}>+ Add</button>
        </div>
        <p className="hint">{D.hint}</p>
        {items.length === 0 && <p className="hint">Nothing here yet.</p>}
        {items.map((it, i) => (
          <div key={i} className={`row${it.on === false ? " off" : ""}`}>
            <div className="rh">
              <b>{D.lab(it) || "Untitled"}</b>
              <span className="act">
                <label className="sw">
                  <input type="checkbox" checked={it.on !== false}
                    onChange={e => handleChange(`${secKey}.${i}.on`, e.target.checked)} />
                  {" "}Show
                </label>
                <button title="Move up" onClick={() => {
                  const a = mv(items, i, -1); mark({ ...S, [secKey]: a });
                }}>↑</button>
                <button title="Move down" onClick={() => {
                  const a = mv(items, i, 1); mark({ ...S, [secKey]: a });
                }}>↓</button>
                <button className="del" onClick={() => {
                  if (!confirm("Delete this item?")) return;
                  const removed = items[i];
                  const next = { ...S, [secKey]: items.filter((_,x) => x !== i) };
                  // cascade: remove from tabs and sliders if product deleted
                  if (secKey === "products") {
                    next.tabs = (next.tabs || []).map((t:any) => ({ ...t, ids: (t.ids||[]).filter((id:string) => id !== removed.id) }));
                    next.sliders = (next.sliders || []).map((sl:any) => ({ ...sl, ids: (sl.ids||[]).filter((id:string) => id !== removed.id) }));
                  }
                  mark(next);
                }}>Delete</button>
              </span>
            </div>
            <div className="fs">
              {secKey === "products" && (
                <label className="f" style={{ marginBottom: "16px", paddingBottom: "12px", borderBottom: "1px dashed rgba(0,0,0,0.1)" }}>
                  <span style={{color: "var(--color-ink)", fontWeight: 600}}>Database Linker</span> <span style={{fontSize: "10px", color: "var(--color-subtext)"}}>(Select real asset to auto-sync)</span>
                  <select 
                     style={{ marginTop: "6px", width: "100%", padding: "8px", border: "1px solid var(--color-line)", borderRadius: "4px" }}
                     onChange={e => {
                        const match = allProducts.find(p => p.id === e.target.value);
                        if (match) {
                           // structurally hard-bind ID
                           handleChange(`${secKey}.${i}.id`, match.id);
                           handleChange(`${secKey}.${i}.name`, match.title || match.name);
                           handleChange(`${secKey}.${i}.price`, match.price);
                           handleChange(`${secKey}.${i}.link`, `/catalog/${match.slug}`);
                           if(match.base_img) handleChange(`${secKey}.${i}.image`, match.base_img);
                        }
                     }}
                     value={allProducts.find(p => p.id === it.id) ? it.id : ""}
                  >
                     <option value="">Manual Entry (Unlinked)</option>
                     {allProducts.map(p => <option key={p.id} value={p.id}>{p.title || p.name}</option>)}
                  </select>
                </label>
              )}
              {D.f.map((spec: any[]) => (
                <Field key={spec[0]} path={`${secKey}.${i}`} spec={spec}
                  val={it[spec[0]]} onChange={handleChange} allDbProducts={allProducts} />
              ))}
            </div>
          </div>
        ))}
      </>
    );
  };

  /* Single section (banner, settings) */
  const SingleSection = ({ secKey }: { secKey: string }) => {
    const D = SINGLE[secKey];
    const item = S[secKey] || {};
    return (
      <>
        <div className="hd"><h2>{D.t}</h2></div>
        <p className="hint">{D.hint}</p>
        <div className="row">
          <div className="fs">
            {D.f.map((spec: any[]) => (
              <Field key={spec[0]} path={secKey} spec={spec}
                val={item[spec[0]]} onChange={handleChange} />
            ))}
          </div>
        </div>
      </>
    );
  };

  /* Tabs section */
  const TabsSection = () => {
    const tabs: any[] = S.tabs || [];
    return (
      <>
        <div className="hd">
          <h2>Collection tabs</h2>
          <button className="pri" onClick={() => mark({ ...S, tabs: [...tabs, { name:"New tab", ids:[] }] })}>+ Add tab</button>
        </div>
        <p className="hint">The main tabbed slider. Choose which products appear in each tab and in what order.</p>
        {tabs.map((t, i) => (
          <div key={i} className="row">
            <div className="rh">
              <label className="f" style={{ flex:1 }}>Tab name
                <input value={t.name || ""} onChange={e => handleChange(`tabs.${i}.name`, e.target.value)} />
              </label>
              <span className="act">
                <button onClick={() => mark({ ...S, tabs: mv(tabs, i, -1) })}>↑</button>
                <button onClick={() => mark({ ...S, tabs: mv(tabs, i, 1) })}>↓</button>
                <button className="del" onClick={() => {
                  if (!confirm("Delete this tab?")) return;
                  mark({ ...S, tabs: tabs.filter((_,x) => x !== i) });
                }}>Delete</button>
              </span>
            </div>
            <ProductPicker ids={t.ids || []}
              onChange={newIds => handleChange(`tabs.${i}.ids`, newIds)} allDbProducts={allProducts} />
          </div>
        ))}
      </>
    );
  };

  /* Sliders section */
  const SlidersSection = () => {
    const sliders: any[] = S.sliders || [];
    return (
      <>
        <div className="hd">
          <h2>Product sliders</h2>
          <button className="pri" onClick={() => mark({ ...S, sliders: [...sliders, { title:"New slider", sub:"", place:"after-tabs", style:"standard", mode:"manual", max:20000, limit:0, link:"#", ids:[], on:true }] })}>+ Add slider</button>
        </div>
        <p className="hint">Extra sliders placed around the homepage. Pick products by hand, or let a rule fill the slider for you.</p>
        {sliders.length === 0 && <p className="hint">No sliders yet.</p>}
        {sliders.map((s, i) => (
          <div key={i} className={`row${s.on === false ? " off" : ""}`}>
            <div className="rh">
              <b>{s.title || "Untitled"}</b>
              <span className="act">
                <label className="sw">
                  <input type="checkbox" checked={s.on !== false}
                    onChange={e => handleChange(`sliders.${i}.on`, e.target.checked)} />
                  {" "}Show
                </label>
                <button onClick={() => mark({ ...S, sliders: mv(sliders, i, -1) })}>↑</button>
                <button onClick={() => mark({ ...S, sliders: mv(sliders, i, 1) })}>↓</button>
                <button className="del" onClick={() => {
                  if (!confirm("Delete this slider?")) return;
                  mark({ ...S, sliders: sliders.filter((_,x) => x !== i) });
                }}>Delete</button>
              </span>
            </div>
            <div className="fs">
              {SL_FIELDS.map((spec: any[]) => (
                <Field key={spec[0]} path={`sliders.${i}`} spec={spec}
                  val={s[spec[0]]} onChange={handleChange} />
              ))}
            </div>
            {/* Manual product picker only shown when mode = manual */}
            {s.mode === "manual" && (
              <ProductPicker ids={s.ids || []}
                onChange={newIds => handleChange(`sliders.${i}.ids`, newIds)} allDbProducts={allProducts} />
            )}
          </div>
        ))}
      </>
    );
  };

  const sidebarLabel = (k: string) => NAMES[k] || (SECS[k] || SINGLE[k]).t;
  const sidebarCount = (k: string): string | null => {
    if (SECS[k]) return String((S[k] || []).length);
    if (k === "tabs" || k === "sliders") return String((S[k] || []).length);
    return null;
  };

  return (
    <>
      <style>{`
        :root{--ink:#111;--mute:#6b6b6b;--line:#e4e4e4;--soft:#f6f6f6;--ok:#1a7f4b;--bad:#b3261e;--wa:#25d366}
        .a-wrap *{box-sizing:border-box;margin:0}
        .a-wrap{font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:#fff;min-height:100vh}
        .a-wrap button,.a-wrap input,.a-wrap select,.a-wrap textarea{font:inherit;color:inherit}
        .a-wrap button{cursor:pointer;border:1px solid var(--line);background:#fff;padding:7px 12px;border-radius:6px}
        .a-wrap button:hover{border-color:var(--ink)}
        .a-wrap button.pri{background:var(--ink);color:#fff;border-color:var(--ink)}
        .a-wrap button.pri:disabled{opacity:.5}
        .a-wrap button.del{color:var(--bad)}
        .a-wrap button:disabled{opacity:.4;cursor:default}
        .a-wrap :focus-visible{outline:2px solid var(--ink);outline-offset:2px}
        .bar{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--line);display:flex;gap:10px;align-items:center;padding:12px 20px;flex-wrap:wrap}
        .bar h1{font-size:16px;font-weight:600;margin-right:auto}
        .st{font-size:13px;color:var(--mute);display:flex;align-items:center;gap:6px}
        .st.d{color:var(--bad)}
        .st.live{color:var(--ok)}
        .live-dot{width:8px;height:8px;border-radius:50%;background:var(--ok);display:inline-block;animation:livepulse 2s infinite}
        @keyframes livepulse{0%,100%{opacity:1}50%{opacity:.3}}
        .btn-live{border-color:var(--ok)!important;color:var(--ok)!important;animation:liveglow 1s ease-in-out infinite alternate}
        @keyframes liveglow{from{box-shadow:0 0 0 0 rgba(26,127,75,.4)}to{box-shadow:0 0 0 6px rgba(26,127,75,0)}}
        .wrap{display:grid;grid-template-columns:210px 1fr;min-height:calc(100vh - 58px)}
        .side{border-right:1px solid var(--line);padding:14px 10px;display:flex;flex-direction:column;gap:2px}
        .side button{border:0;text-align:left;padding:10px 12px;border-radius:6px;background:none;width:100%}
        .side button.on{background:var(--ink);color:#fff}
        .side small{opacity:.6;float:right}
        main.amain{padding:24px;max-width:880px;width:100%}
        .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
        .hint{color:var(--mute);margin-bottom:18px;font-size:13px}
        .row{border:1px solid var(--line);border-radius:8px;padding:14px;margin-bottom:12px}
        .row.off{background:var(--soft);opacity:.75}
        .rh{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:10px;flex-wrap:wrap}
        .act{display:flex;gap:6px;align-items:center}
        .sw{display:flex;gap:6px;align-items:center;margin-right:6px}
        .fs{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        .fs .w{grid-column:1/-1}
        label.f{display:block;font-size:12px;color:var(--mute)}
        label.f input,label.f textarea,label.f select{display:block;width:100%;margin-top:3px;padding:8px 10px;border:1px solid var(--line);border-radius:6px;font-size:14px;color:var(--ink)}
        .chips{display:grid;gap:6px;margin:8px 0}
        .chip{display:flex;gap:8px;align-items:center;background:var(--soft);padding:6px 10px;border-radius:6px}
        .chip span{flex:1}.chip.off span{text-decoration:line-through;color:var(--mute)}
        .toast-box{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--ink);color:#fff;padding:10px 18px;border-radius:8px;z-index:9;font-size:14px;white-space:nowrap;pointer-events:none;transition:opacity .3s}
        .kbd{font-size:11px;opacity:.5;margin-left:4px}
        @media(max-width:760px){.wrap{grid-template-columns:1fr}.side{flex-direction:row;overflow-x:auto;border-right:0;border-bottom:1px solid var(--line)}.side button{white-space:nowrap;width:auto}.fs{grid-template-columns:1fr}main.amain{padding:16px}.kbd{display:none}}
      `}</style>

      <div className="a-wrap">
        {/* Top bar */}
        <div className="bar">
          <h1>Homepage manager</h1>
          <span className={`st${dirty ? ' d' : savedAt ? ' live' : ''}`}>
            {savedAt && !dirty && <span className="live-dot" title="Homepage is live" />}
            {status || (dirty ? 'Unsaved changes' : savedAt ? `Live · saved at ${savedAt}` : 'All changes saved')}
          </span>
          <a href="/" target="_blank" rel="noopener">
            <button type="button" className={justSaved ? 'btn-live' : ''}>
              {justSaved ? '✓ View live homepage →' : 'View homepage'}
            </button>
          </a>
          <button type="button" onClick={() => fileRef.current?.click()}>Import</button>
          <button type="button" onClick={exportCfg}>Export</button>
          <button type="button" className="del" onClick={reset}>Reset</button>
          <button type="button" className="pri" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
            <span className="kbd">{typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform) ? '⌘S' : 'Ctrl+S'}</span>
          </button>
          <input ref={fileRef} type="file" accept=".json" hidden onChange={importCfg} />
        </div>

        <div className="wrap">
          {/* Sidebar */}
          <nav className="side">
            {ORDER.map(k => (
              <button key={k} className={sec === k ? "on" : ""} onClick={() => setSec(k)}>
                {sidebarLabel(k)}
                {sidebarCount(k) !== null && <small>{sidebarCount(k)}</small>}
              </button>
            ))}
          </nav>

          {/* Main content */}
          <main className="amain">
            {sec === "tabs" && TabsSection()}
            {sec === "sliders" && SlidersSection()}
            {sec in SECS && sec !== "tabs" && sec !== "sliders" && ListSection({ secKey: sec })}
            {sec in SINGLE && SingleSection({ secKey: sec })}
          </main>
        </div>

        {toastMsg && <div className="toast-box">{toastMsg}</div>}
      </div>
    </>
  );
}
