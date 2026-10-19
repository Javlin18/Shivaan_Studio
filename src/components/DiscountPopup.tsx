'use client';
// Next.js version. Add <DiscountPopup /> once in app/layout.tsx, inside <body>.
import { useEffect, useRef, useState } from 'react';

const KEY = 'ss_discount_popup';
type Props = { endpoint?: string; code?: string; delayMs?: number; exitIntent?: boolean; snoozeDays?: number; skipPaths?: string[] };

const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
const write = (v: unknown) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };

export default function DiscountPopup({
  endpoint = '/api/subscribe', code = 'WELCOME10', delayMs = 6000, exitIntent = true, snoozeDays = 7,
  skipPaths = ['/admin', '/checkout', '/cart'],
}: Props) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const shown = useRef(false);
  const card = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // when to show
  useEffect(() => {
    const st = read();
    if (st && (st.s === 'subscribed' || (st.s === 'dismissed' && Date.now() - st.t < snoozeDays * 864e5))) return;
    if (skipPaths.some((p) => location.pathname.startsWith(p))) return;
    const show = () => { if (!shown.current) { shown.current = true; setOpen(true); } };
    const timer = setTimeout(show, delayMs);
    const leave = (e: MouseEvent) => { if (e.clientY <= 0 && !e.relatedTarget) show(); };
    if (exitIntent && matchMedia('(hover:hover)').matches) document.addEventListener('mouseout', leave);
    return () => { clearTimeout(timer); document.removeEventListener('mouseout', leave); };
  }, [delayMs, exitIntent, snoozeDays, skipPaths]);

  const close = () => {
    setOpen(false);
    if (read()?.s !== 'subscribed') write({ s: 'dismissed', t: Date.now() });
  };

  // scroll lock, focus, Esc, focus trap
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => input.current?.focus(), 120);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab' || !card.current) return;
      const f = Array.from(card.current.querySelectorAll<HTMLElement>('button,input:not(.dp-hp)')).filter((x) => x.offsetParent);
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => { document.documentElement.style.overflow = ''; document.removeEventListener('keydown', key); prev?.focus?.(); };
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setErr('Please enter a valid email address.'); input.current?.focus(); return; }
    setBusy(true);
    try {
      if (endpoint) {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: v, website: trap, source: 'popup' }) });
        if (!r.ok) throw new Error();
      }
      write({ s: 'subscribed', t: Date.now() });
      setDone(true);
    } catch {
      setErr('Something went wrong. Please try again.');
    } finally { setBusy(false); }
  }

  if (!open) return null;
  return (
    <>
      <style>{CSS}</style>
      <div className="dp-ov dp-on dp-show" role="dialog" aria-modal="true" aria-labelledby="dp-t"
           onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="dp-card" ref={card}>
          <button className="dp-x" type="button" aria-label="Close" onClick={close}>&times;</button>
          {!done ? (
            <>
              <div className="dp-eye">Shivaan Studio</div>
              <h2 className="dp-h" id="dp-t">Get 10% off</h2>
              <p className="dp-p">Join our list and unlock your welcome discount.</p>
              <form onSubmit={submit} noValidate>
                <input className="dp-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} />
                <input ref={input} className="dp-in" type="email" placeholder="Email address" aria-label="Email address"
                       autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <div className="dp-err" role="alert" aria-live="polite">{err}</div>
                <button className="dp-btn" type="submit" disabled={busy}>{busy ? 'Please wait…' : 'Get it now'}</button>
              </form>
              <button className="dp-no" type="button" onClick={close}>No thanks</button>
              <p className="dp-fine">By signing up you agree to receive emails from us. You can unsubscribe at any time.</p>
            </>
          ) : (
            <>
              <div className="dp-eye">Welcome</div>
              <h2 className="dp-h" id="dp-t">You&apos;re in</h2>
              <p className="dp-p">Use this code at checkout for 10% off your first order.</p>
              <div className="dp-code"><span>{code}</span>
                <button type="button" onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); }}>{copied ? 'Copied' : 'Copy'}</button></div>
              <button className="dp-btn" type="button" onClick={close}>Start shopping</button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

const CSS = `
.dp-ov{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));background:rgba(17,17,17,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:dp-fade .25s}
@keyframes dp-fade{from{opacity:0}}@keyframes dp-rise{from{transform:translateY(12px)}}
.dp-card{position:relative;width:min(100%,460px);max-height:100%;overflow:auto;background:#fff;color:#111;text-align:center;padding:52px 40px 30px;font:400 15px/1.5 var(--font-poppins),Poppins,system-ui,sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.25);animation:dp-rise .25s}
.dp-x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;background:none;font-size:28px;line-height:1;color:#6b6b6b;cursor:pointer}.dp-x:hover{color:#111}
.dp-eye{font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#6b6b6b;margin-bottom:14px}
.dp-h{font:500 clamp(30px,7vw,42px)/1.1 var(--font-bodoni),var(--font-instrument),"Bodoni Moda","Instrument Serif",Georgia,serif;letter-spacing:.02em;margin:0 0 12px}
.dp-p{color:#6b6b6b;margin:0 0 24px}
.dp-in{display:block;width:100%;padding:14px 16px;border:1px solid #d8d8d8;border-radius:0;font:inherit;font-size:16px;color:#111;background:#fff;margin-bottom:12px}.dp-in:focus{outline:0;border-color:#221600}
.dp-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;border:0;background:#111;color:#fff;font:500 13px var(--font-poppins),Poppins,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}.dp-btn:hover{background:#333}.dp-btn:disabled{opacity:.6;cursor:default}
.dp-no{margin-top:14px;background:none;border:0;color:#9a9a9a;font:inherit;font-size:14px;cursor:pointer;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:0 12px}.dp-no:hover{color:#111}
.dp-fine{font-size:12px;color:#9a9a9a;margin:10px 0 0}
.dp-err{color:#b3261e;font-size:13px;min-height:20px;margin:-2px 0 8px;text-align:left}
.dp-code{display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px dashed #221600;padding:14px 16px;margin:0 0 16px;font-weight:500;letter-spacing:.2em}
.dp-code button{border:0;background:none;font:inherit;font-size:12px;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.dp-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.dp-card button:focus-visible,.dp-card input:focus-visible{outline:2px solid #111;outline-offset:2px}
@media(max-width:480px){.dp-card{padding:48px 22px 22px}}
@media(prefers-reduced-motion:reduce){.dp-ov,.dp-card{animation:none}}
`;
