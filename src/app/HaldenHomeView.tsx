"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import WishlistButton from "@/components/WishlistButton";
import "./halden-home.css";

/* ── helpers ── */
const tone = ["#3a3a32","#8a9a6a","#d4b23a","#27406b","#7a4b4b","#b98c5e"];
function bgi(u: string, f: string): React.CSSProperties {
  return u
    ? { backgroundImage: `url("${u}")`, backgroundPosition:"center", backgroundSize:"cover", backgroundRepeat:"no-repeat" }
    : { backgroundColor: f };
}
const fm = (n: number | string) => "₹" + Number(n).toLocaleString("en-IN");
function on<T extends { on?: boolean }>(arr: T[] | undefined): T[] {
  return (arr || []).filter(x => x.on !== false);
}

const SEARCH_WORDS = ["Kurta Set", "Sherwani", "Bandhgala", "Nehru Jacket", "Linen Shirt"] as const;

const SVG_LOGO = (
  <svg width="0" height="0" style={{position:"absolute"}} aria-hidden="true" focusable="false">
    <symbol id="shv" viewBox="0 0 4200 4267">
      <g><path fill="#221600" d="M2130.28,116.231c-41.805,20.16 -66.18,74.557 -74.682,166.669c-7.225,78.367 4.775,479.93 15.977,534.337c4.038,19.652 89.796,94.894 109.074,95.714c8.035,0.343 -6.582,-98.185 -30.406,-205.069l-19.164,-85.945l23.42,21.998c34.112,32.046 58.124,21.914 87.565,-36.968c23.617,-47.244 25.921,-63.574 25.548,-181.669c-0.291,-93.97 -5.087,-142.294 -17.399,-175.202c-9.353,-24.988 -12.167,-40.591 -6.239,-34.663c18.167,18.167 39.282,128.051 39.448,205.359c0.156,70.997 -15.914,185.739 -28.994,206.917c-3.509,5.699 -7.309,28.195 -8.43,50.006c-1.121,21.8 -9.166,70.861 -17.886,109.022c-31.86,139.429 -31.715,140.748 20.616,178.317c25.58,18.375 49.145,30.759 52.373,27.531c9.125,-9.115 26.181,-354.453 27.77,-562.097c1.588,-206.636 -10.381,-264.687 -63.066,-306.129c-29.42,-23.139 -96.077,-27.136 -135.525,-8.128m35.503,96.16c-30.749,30.749 -43.061,92.07 -42.728,212.907c0.269,100.313 3.955,127.387 23.108,169.503c16.527,36.354 27.811,49.144 41.088,46.58c25.071,-4.827 47.318,-54.916 52.674,-118.573l4.464,-53.027l-48.386,-5.45c-53.775,-6.063 -63.294,-11.284 -52.477,-28.777c4.952,-8.014 24.437,-9.55 59.733,-4.692l52.394,7.205l-7.018,-75.461c-7.038,-75.761 -38.057,-165.693 -57.148,-165.693c-5.627,0 -17.191,6.966 -25.704,15.478m185.739,274.446c-3.56,5.772 29.846,28.849 74.391,51.376c106.615,53.92 157.866,99.836 200.45,179.563c30.292,56.722 35.669,77.983 39.437,155.945c7.776,160.544 -49.393,257.607 -151.595,257.389c-67.872,-0.135 -126.733,-30.551 -303.285,-156.703c-199.307,-142.408 -283.467,-189.216 -420.435,-233.803c-143.602,-46.757 -270.428,-55.892 -424.557,-30.594c-165.454,27.158 -295.862,87.098 -393.87,181.027c-112.521,107.828 -157.907,214.141 -149.083,349.179c2.989,45.677 13.983,105.576 24.426,133.107c30.344,79.914 114.016,181.607 195.643,237.748c65.567,45.106 251.825,141.703 434.907,225.551c370.139,169.534 638.73,324.597 747.295,431.439c122.695,120.743 171.922,223.786 172.285,360.63c0.385,139.595 28.777,115.885 59.048,-49.31c37.964,-207.186 -24.188,-407.511 -172.482,-555.982c-127.989,-128.124 -222.717,-183.725 -744.503,-436.921c-313.624,-152.187 -388.036,-196.494 -458.555,-273.002c-120.909,-131.166 -118.906,-296.091 5.055,-416.719c132.329,-128.778 397.431,-191.127 608.5,-143.125c146.198,33.251 266.878,96.108 505.945,263.535c142.429,99.742 190.141,126.505 258.158,144.827c144.422,38.888 244.548,-72.014 243.365,-269.546c-0.872,-143.695 -53.338,-248.327 -164.219,-327.451c-85.966,-61.342 -173.905,-98.237 -186.321,-78.16m-136.024,181.576c-14.46,10.579 -25.246,11.638 -39.687,3.914c-18.353,-9.831 -19.329,-7.63 -13.215,29.493c11.399,69.065 28.881,120.815 37.653,111.42c8.616,-9.239 43.081,-151.367 37.943,-156.505c-1.558,-1.558 -11.773,3.695 -22.694,11.678m-136.397,365.001c3.54,39.51 11.689,230.679 18.105,424.806c6.415,194.127 15.395,362.301 19.952,373.72c4.557,11.419 22.849,29.202 40.642,39.521l32.358,18.748l-0.124,-423.612l-0.125,-423.622l-58.622,-40.705l-58.633,-40.715l6.447,71.859m127.272,452.482l7.392,427.339l27.126,23.357c14.917,12.842 28.444,22.039 30.043,20.441c1.609,-1.589 7.287,-135.505 12.613,-297.575c5.336,-162.07 12.54,-348.515 16.018,-414.332l6.332,-119.663l-46.59,-33.458c-25.621,-18.406 -49.684,-33.459 -53.453,-33.459c-3.778,0 -3.54,192.311 0.519,427.35m1179.56,172.16c1.941,10.174 14.824,19.745 29.306,21.759c40.912,5.679 54.48,22.61 48.355,60.314c-3.011,18.551 -64.903,142.564 -137.529,275.588c-163.565,299.527 -362.395,667.185 -576.578,1066.14c-90.129,167.883 -167.936,309.305 -172.898,314.267c-5.107,5.108 -44.338,-66.491 -90.471,-165.101c-217.838,-465.635 -421.412,-888.437 -441.053,-916.03c-10.474,-14.711 -63.325,-51.211 -117.441,-81.098c-54.107,-29.897 -134.592,-77.983 -178.836,-106.873c-54.221,-35.39 -83.869,-49.093 -90.949,-42.013c-7.07,7.07 38.742,113.04 140.56,325.095c83.08,173.033 200.076,417.384 259.985,542.995c213.228,447.084 368.395,758.694 384.424,771.993c8.948,7.422 24.665,11.896 34.932,9.945c21.063,-4.007 163.586,-260.992 675.448,-1217.94c96.586,-180.59 302.62,-558.473 367.886,-674.773c22.434,-39.967 64.384,-96.742 93.233,-126.151c28.849,-29.42 49.279,-58.622 45.407,-64.882c-4.526,-7.329 -55.259,-11.399 -142.138,-11.399c-123.069,0 -134.799,1.62 -131.643,18.167m-1255.9,668.43c3.986,75.99 10.526,107.362 30.022,143.893l24.915,46.715l2.948,-117.898c3.052,-122.072 -0.841,-136.626 -42.501,-158.925c-19.879,-10.64 -20.336,-8.056 -15.384,86.215m70.508,95.922c0,118.501 2.222,133.262 28.548,189.456l28.548,60.947l2.866,-158.364c2.709,-149.561 1.588,-160.098 -20.119,-189.455c-12.644,-17.098 -26.773,-31.092 -31.413,-31.092c-4.641,0 -8.43,57.833 -8.43,128.508m-1654.44,185.521c-11.565,43.165 -6.374,188.874 9.073,254.379c43.414,184.109 159.609,325.095 348.432,422.74c206.304,106.677 467.078,130.865 732.917,67.986c147.163,-34.818 356.395,-148.159 356.395,-193.068c-0,-20.918 -4.34,-19.288 -58.114,21.759c-66.678,50.899 -201.394,113.767 -300.035,140.031c-115.199,30.676 -352.211,39.656 -467.504,17.731c-179.749,-34.196 -328.822,-112.563 -439.827,-231.24c-110.673,-118.303 -159.06,-248.939 -158.426,-427.65c0.332,-91.697 -9.478,-122.798 -22.911,-72.668m1609.36,1064.06c6.613,249.801 12.447,462.365 12.977,472.351c0.529,9.987 5.626,18.167 11.336,18.167c6.758,0 10.381,-152.135 10.381,-435.654c0,-387.091 -1.952,-439.744 -17.492,-472.341c-9.623,-20.181 -20.139,-36.687 -23.358,-36.697c-3.228,-0 -0.456,204.373 6.156,454.174m45.511,72.678c-0.249,243.292 3.499,417.84 8.98,417.84c12.592,0 20.015,-134.041 26.451,-477.531c5.035,-268.903 4.173,-287.589 -14.824,-321.815l-20.171,-36.334l-0.436,417.84"/></g>
    </symbol>
  </svg>
);

/* ── Card component ── */
function Card({ p, rank, wa }: { p: any; rank?: number; wa: string }) {
  const name: string = p.name || "";
  const msg = encodeURIComponent("Hi, I would like to customise: " + name);
  const link = p.link && p.link !== "#" ? p.link : `/catalog/${p.slug || ""}`;
  const prodId = p.id || p.db_id || p._id || "";

  return (
    <div className="card">
      <div style={{ position: "relative" }}>
        <Link href={link} className="ph" style={{ display:"block", position: "relative", backgroundColor: tone[name.length % 6] + "22" }}>
          {p.image && (
            <Image 
              src={p.image} 
              alt={name} 
              fill 
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw" 
              loading="lazy" 
              style={{ objectFit: 'cover' }} 
            />
          )}
          {p.new && <span className="badge">NEW</span>}
          {p.rating && <span className="rate">{p.rating}</span>}
          {rank !== undefined && <span className="rank">{rank + 1}</span>}
        </Link>
        <WishlistButton productId={prodId} top="12px" right="12px" />
      </div>
      <div className="ship">Ships in {p.ships} days</div>
      <h3>{name}</h3>
      <div className="pr">{fm(p.price)}</div>
      <a className="custom" href={`https://wa.me/${wa}?text=${msg}`} target="_blank" rel="noopener">
        Customise this piece
      </a>
    </div>
  );
}

/* ── Slider section ── */
function SliderSection({ s, idx, P, act, wa }: { s: any; idx: number; P: Record<string,any>; act: any[]; wa: string }) {
  const ref = useRef<HTMLDivElement>(null);
  if (s.on === false) return null;

  let L: any[] = [];
  if (s.mode === "price") L = act.filter(p => p.price <= s.max).sort((a,b) => a.price - b.price);
  else if (s.mode === "fast") L = act.filter(p => parseInt(p.ships) <= 12);
  else if (s.mode === "new") L = act.filter(p => p.new);
  else if (s.mode === "all") L = [...act];
  else {
     L = (s.ids || []).map((id: string) => P[id]).filter(Boolean).filter((p:any) => p.on !== false);
     // Smart auto-healing: if manual links broke due to renamed entities, forcefully backfill with live active products!
     const expectedLength = (s.ids || []).length;
     // Only backfill if they literally linked NOTHING, or if more than half of their links broke aggressively.
     if (L.length === 0 || (expectedLength > 0 && L.length < Math.min(3, expectedLength))) {
         const liveIds = new Set(L.map(x => x.id));
         const backfills = act.filter(a => !liveIds.has(a.id));
         L = [...L, ...backfills];
     }
  }
  if (s.limit > 0) L = L.slice(0, s.limit);
  if (!L.length) return null;

  const scroll = (d: number) => {
    ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <section>
      <div className="sh">
        <div>
          <h2>{s.title}</h2>
          {s.sub && <p className="sub">{s.sub}</p>}
        </div>
        <div className="ctl">
          {s.link && s.link !== "#" && <Link href={s.link}>VIEW ALL</Link>}
          <button className="track-arr" onClick={() => scroll(-1)} aria-label="Previous">‹</button>
          <button className="track-arr" onClick={() => scroll(1)} aria-label="Next">›</button>
        </div>
      </div>
      <div className={`track ${s.style || "standard"}`} ref={ref}>
        {L.map((p, k) => <Card key={p.id || k} p={p} rank={s.style === "ranked" ? k : undefined} wa={wa} />)}
      </div>
    </section>
  );
}

/* ── Main component ── */
export default function HaldenHomeView({ config, products }: { config: any; products: any[] }) {
  const router = useRouter();

  /* hero */
  const heroOn = on(config.hero);
  const [hIdx, setHIdx] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback((d: number) => {
    setHIdx(prev => (prev + d + heroOn.length) % heroOn.length);
  }, [heroOn.length]);

  useEffect(() => {
    if (heroOn.length <= 1) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    timerRef.current = setInterval(() => go(1), 6000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [heroOn.length, go]);

  /* tabs and id bridging */
  const legacyToConvexIdMap: Record<string, string> = {};
  const dbProductsByName: Record<string, any> = {};
  const allProducts: Record<string, any> = {};

  products.forEach((p, idx) => { 
    const rawPrice = p.price || "";
    const numPrice = typeof rawPrice === 'string' ? parseFloat(rawPrice.replace(/[^\d.]/g, '')) || 0 : rawPrice;
    
    const dbP = { 
      ...p,
      name: p.title || p.name,
      price: numPrice,
      image: p.base_img || p.image || null,
      link: p.slug ? `/catalog/${p.slug}` : (p.link || "#"),
      new: p.is_new_badge !== undefined ? p.is_new_badge : (idx < 10), 
      ships: p.ships_in || 7, 
      rating: p.rating || null
    }; 
    allProducts[p.id] = dbP;
    if (dbP.name) dbProductsByName[dbP.name.toLowerCase().trim()] = dbP;
  });

  (config.products || []).forEach((cp: any) => {
    const cpName = (cp.name || "").toLowerCase().trim();
    // Prioritize rigid db_id direct mapping, fallback to legacy internal cp.id, then fallback to unreliable name matching
    // Make sure we strip any 'prod_' prefix if cp.id was stored weirdly
    const liveMatch = (cp.db_id ? allProducts[cp.db_id] : null) || allProducts[cp.id] || dbProductsByName[cpName];

    if (liveMatch) {
      legacyToConvexIdMap[cp.id] = liveMatch.id;
      allProducts[liveMatch.id] = { 
        ...cp, 
        ...liveMatch, 
        name: liveMatch.name,
        price: liveMatch.price || cp.price,
        image: liveMatch.image || cp.image,
        link: liveMatch.link,
        ships: liveMatch.ships || cp.ships || 7, 
        rating: liveMatch.rating || cp.rating, 
        new: liveMatch.new !== undefined ? liveMatch.new : cp.new, 
        on: cp.on 
      };
    }
  });

  const safeConfigTabs = (config.tabs || []).map((t:any) => ({
    ...t,
    ids: (t.ids || []).map((l: string) => legacyToConvexIdMap[l] || l)
  }));
  const safeConfigSliders = (config.sliders || []).map((s:any) => ({
    ...s,
    ids: (s.ids || []).map((l: string) => legacyToConvexIdMap[l] || l)
  }));

  const configTabs = safeConfigTabs.filter((t: any) =>
    (t.ids || []).some((id: string) => allProducts[id] && allProducts[id].on !== false)
  );
  const [tIdx, setTIdx] = useState(0);

  /* search placeholder cycling */
  const [wi, setWi] = useState(0);
  const [searchVal, setSearchVal] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setInterval(() => setWi(i => (i + 1) % SEARCH_WORDS.length), 2500);
    return () => clearInterval(t);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) router.push(`/catalog?q=${encodeURIComponent(searchVal.trim())}`);
  };

  /* menu */
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    document.body.classList.toggle("lock", menuOpen);
    return () => document.body.classList.remove("lock");
  }, [menuOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    addEventListener("keydown", handler);
    return () => removeEventListener("keydown", handler);
  }, []);

  /* scroll shadow */
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onS = () => setScrolled(scrollY > 8);
    addEventListener("scroll", onS, { passive: true });
    onS();
    return () => removeEventListener("scroll", onS);
  }, []);

  const wa = (config.settings?.whatsapp || "").replace(/\D/g, "");
  const waLink = `https://wa.me/${wa}`;
  const waBespoke = `${waLink}?text=${encodeURIComponent("Hi, I would like a bespoke piece.")}`;
  const ann = config.settings?.announce;

  /* slider slot helper */
  const activeConfigProducts = Object.values(allProducts).filter((p: any) => p && p.on !== false);
  const sliderSlot = (place: string) =>
    on<any>(safeConfigSliders)
      .filter((s: any) => s.place === place)
      .map((s: any, i: number) => (
        <SliderSection key={i} s={s} idx={i} P={allProducts} act={activeConfigProducts} wa={wa} />
      ));

  /* track arrow scroll */
  const trackRef = (id: string) => (el: HTMLDivElement | null) => { if (el) (el as any).__trackId = id; };
  const scrollTrack = (id: string, d: number) => {
    const el = document.getElementById(id);
    if (el) el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="hr">
      <style>{`
        .hr .hero { display: grid; grid-template-columns: 1fr; border: none; }
        .hr .hslide { 
           position: relative !important; grid-row: 1; grid-column: 1; 
           display: grid !important; padding: 0 !important;
        }
        .hr .hslide > * { grid-row: 1; grid-column: 1; }
        
        .hero-img { width: 100%; height: auto; display: block; }
        .hero-img.mobile-bg { display: none; }
        .hero-img.desktop-bg { display: block; height: 100%; object-fit: cover; }
        
        .hslide-content { 
           display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
           padding: 0 7vw; z-index: 10;
        }

        @media (max-width: 768px) {
          .hero-img.desktop-bg { display: none !important; }
          .hero-img.mobile-bg { display: block !important; }
        }
      `}</style>
      {SVG_LOGO}

      {/* Embedded Halden Header/Announcement Removed to prevent duplication with global Layout */}

      {/* Hero */}
      <div className="hero" id="hero">

        {heroOn.map((h: any, i: number) => (
          <div key={i} className={`hslide ${i === hIdx ? "on" : ""}`} style={{ cursor: h.fullLink ? 'pointer' : undefined }} onClick={() => { if (h.fullLink && h.link) { router.push(h.link); } }}>
            
             {/* Render intrinsic structure via Grid layers */}
             {h.image && !h.mobileImage ? (
                <img src={h.image} className="hero-img desktop-bg" style={{height: 'auto'}} alt="bg" />
             ) : h.mobileImage ? (
                <>
                  <img src={h.image} className="hero-img desktop-bg" alt="bg" />
                  <img src={h.mobileImage} className="hero-img mobile-bg" alt="bg mobile" />
                </>
             ) : null}

            <div className="hslide-content" style={{ zIndex: 5 }}>
              <h1 dangerouslySetInnerHTML={{ __html: (h.title || "").replace(/\n/g, "<br>") }} />
              <p>{h.sub}</p>
              {h.showBtn !== false && <a className="pill" href={h.link || "#"}>{h.btn}</a>}
            </div>
          </div>
        ))}
        <button className="harr l" aria-label="Previous slide" onClick={() => go(-1)}
          style={{ display: heroOn.length > 1 ? undefined : "none", zIndex: 10 }}>‹</button>
        <button className="harr r" aria-label="Next slide" onClick={() => go(1)}
          style={{ display: heroOn.length > 1 ? undefined : "none", zIndex: 10 }}>›</button>
      </div>

      {/* Occasions */}
      <section>
        <div className="sh">
          <h2>Shop by <i className="s">Occasion</i></h2>
          <div className="ctl">
            <Link href="/catalog">EXPLORE ALL</Link>
            <button className="track-arr" onClick={() => scrollTrack("occ", -1)} aria-label="Previous">‹</button>
            <button className="track-arr" onClick={() => scrollTrack("occ", 1)} aria-label="Next">›</button>
          </div>
        </div>
        <div className="track" id="occ">
          {on<any>(config.occasions).map((o: any, i: number) => (
            <a key={i} href={o.link || "#"} className="occ ph" style={bgi(o.image, tone[i % 6])}>
              <span>{o.name}</span>
            </a>
          ))}
        </div>
      </section>

      {sliderSlot("after-occasions")}

      {/* Banner */}
      {config.banner && config.banner.on !== false && (
        <div className="banner" style={{ position: 'relative', display: "flex", overflow: 'hidden' }}>
          
          {config.banner.image && !config.banner.mobileImage && (
             <Image src={config.banner.image} alt="Banner Graphic" fill style={{ objectFit: 'cover' }} priority />
          )}

          {config.banner.mobileImage && (
             <>
               <div className="hero-bg desktop-bg" style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                 <Image src={config.banner.image} alt="Banner Graphic" fill style={{ objectFit: 'cover' }} priority />
               </div>
               <div className="hero-bg mobile-bg" style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                 <Image src={config.banner.mobileImage} alt="Banner Graphic Mobile" fill style={{ objectFit: 'cover' }} priority />
               </div>
             </>
          )}

          <div style={{ position: 'relative', zIndex: 10 }}>
            <h2>{config.banner.title}</h2>
            <p>{config.banner.sub}</p>
            <a className="btn" href={config.banner.link || "#"}>{config.banner.btn}</a>
          </div>
        </div>
      )}

      {sliderSlot("after-banner")}

      {/* Bespoke */}
      <section id="bespoke" style={{ padding: 0 }}>
        <div className="bespoke">
          <div>
            <h2>Want it made <i className="s">your way?</i></h2>
            <p>Every piece here is ready to ship. If you love a design but want a different fit, fabric or colour, message our team and we will make it for you.</p>
            <a className="wabtn" href={waBespoke} target="_blank" rel="noopener">
              Talk to our team on WhatsApp
            </a>
          </div>
          <ul>
            <li><b>Pick a piece</b><span>Tap &ldquo;Customise&rdquo; on any product and the message is pre-filled for you.</span></li>
            <li><b>Chat with management</b><span>Share your measurements, fabric and timeline directly.</span></li>
            <li><b>Approve and wait</b><span>We confirm price and date before we cut.</span></li>
          </ul>
        </div>
      </section>

      {/* Collection tabs */}
      {configTabs.length > 0 && (
        <section id="new">
          <div className="tabs" role="tablist">
            {configTabs.map((t: any, i: number) => (
              <button key={i} className={tIdx === i ? "on" : ""} role="tab"
                aria-selected={tIdx === i}
                onClick={() => setTIdx(i)}>
                {t.name}
              </button>
            ))}
          </div>
          <div className="track" id="prod">
            {(configTabs[tIdx]?.ids || [])
              .map((id: string) => allProducts[id])
              .filter((p: any) => p && p.on !== false)
              .map((p: any, k: number) => <Card key={p.id || k} p={p} wa={wa} />)
            }
          </div>
        </section>
      )}

      {sliderSlot("after-tabs")}

      {sliderSlot("after-bespoke")}

      {/* Reviews */}
      {on<any>(config.reviews).length > 0 && (
        <div className="rev" id="revs">
          <h2>What customers <i className="s">say</i></h2>
          <div className="track" id="rtrack">
            {([...on<any>(config.reviews), ...on<any>(config.reviews), ...on<any>(config.reviews), ...on<any>(config.reviews)]).map((r: any, i: number) => (
              <div key={i} className="rc">
                <header>
                  <b>{r.name}</b>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="18px" height="18px">
                    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
                    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
                    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
                    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571.001-.001.002-.001.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
                  </svg>
                </header>
                <em>{"★".repeat(r.stars)}{"☆".repeat(Math.max(0, 5 - r.stars))}</em>
                <p style={{ margin: 0, lineHeight: 1.6, color: 'var(--mute)' }}>{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instagram */}
      {on<any>(config.instagram).length > 0 && (
        <section id="igs" style={{ textAlign:"center" }}>
          <h2 style={{ fontWeight:500, fontSize:"clamp(26px,3.5vw,40px)", marginBottom: "48px" }}>FIND US ON INSTAGRAM</h2>
          <div className="ig" id="ig">
            {on<any>(config.instagram).slice(0, 6).map((x: any, i: number) => (
              <a key={i} href={x.link || "#"} target="_blank" rel="noopener"
                aria-label="Instagram post" style={bgi(x.image, "")} />
            ))}
          </div>
          <div className="soc" id="soc">
            {on<any>(config.socials).map((x: any, i: number) => (
              <a key={i} href={x.url || "#"} target="_blank" rel="noopener">{x.label}</a>
            ))}
          </div>
        </section>
      )}

      {/* Embedded Halden Footer/FAB Removed to prevent duplication with global Layout */}
    </div>
  );
}
