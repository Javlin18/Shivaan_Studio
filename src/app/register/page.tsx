"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import toast from "react-hot-toast";
import Link from "next/link";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  
  const [loading, setLoading] = useState(false);

  const isValidPassword = (pwd: string) => {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+={}\[\]:;<>,.?~\\/-]).{8,}$/.test(pwd);
  };
  
  const isValidEmail = (em: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
  };

  const transmitOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) return toast.error("Invalid email strictly prohibited.");
    
    if (!isValidPassword(password)) {
      return toast.error("Password must contain 8+ characters, uppercase, lowercase, number, and a special character.");
    }
    if (!password) return toast.error("Password required.");

    setLoading(true);
    const toastId = toast.loading("Intercepting SMTP Networks...");
    
    try {
       const res = await fetch('/api/auth/otp', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         signal: AbortSignal.timeout(6000),
         body: JSON.stringify({ email, password, action: 'register' })
       });
       
       const data = await res.json();
       if (res.ok) {
         toast.success("2FA Transmitted. Check terminal for Preview URL.", { id: toastId, duration: 5000 });
         setStep('otp');
       } else {
         toast.error(data.error || "Action Aborted.", { id: toastId });
       }
    } catch(e) {
       toast.error("Network structural error.", { id: toastId });
    } finally {
       setLoading(false);
    }
  };

  const authenticateOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) return toast.error("Tokens strictly require 6 sequential digits.");

    setLoading(true);
    const toastId = toast.loading("Verifying cryptographic signature...");

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email,
        otp,
      });

      if (result?.error) {
        toast.error(result.error, { id: toastId });
      } else {
        toast.success("Vault Unlocked.", { id: toastId });
        router.push(callbackUrl);
      }
    } catch (e) {
      toast.error("Unknown structural anomaly.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: 'calc((100vh / 0.9) - 56px)', display: 'flex', background: 'var(--color-canvas)' }}>
      
      <div style={{ flex: 1.2, position: 'relative', background: 'var(--color-studio)', display: 'flex' }} className="hide-on-mobile">
        <Image src="/assets/menswear-sherwani.jpg" alt="Editorial Fashion" fill style={{ objectFit: 'cover', objectPosition: 'top' }} priority />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(0,0,0,0.05), rgba(0,0,0,0.6))' }} />
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '64px 32px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '380px' }}>
        
        <h1 className="text-lg" style={{ marginBottom: '8px', textAlign: 'center' }}>
          {step === 'otp' ? 'Secure Verification' : 'Create an Account'}
        </h1>
        <p className="text-secondary" style={{ textAlign: 'center', marginBottom: '32px', fontSize: '11px', lineHeight: '1.6' }}>
          {step === 'otp' ? 'Please enter the access code sent to your email.' : 'Register to curate your bespoke aesthetic and proceed to checkout.'}
        </p>

        {step === 'credentials' ? (
          <form onSubmit={transmitOTP} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Top SaaS Identity OAuth */}
            <button 
              type="button"
              onClick={() => signIn("google", { callbackUrl })}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', width: '100%', padding: '16px 24px', border: '1px solid var(--color-lines)', background: 'rgba(0,0,0,0.03)', cursor: 'pointer', borderRadius: 'var(--radius-sm)' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)' }}>Sign in with Google</span>
            </button>

            {/* Splitter */}
            <div style={{ display: 'flex', alignItems: 'center', margin: '0', gap: '16px' }}>
              <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--color-lines)' }} />
              <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)' }}>or</span>
              <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--color-lines)' }} />
            </div>

            {/* Credentials */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)' }}>Email address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} disabled={loading} style={{ padding: '16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--color-lines)', outline: 'none', color: 'inherit', borderRadius: 'var(--radius-sm)' }} required />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)' }}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} disabled={loading} style={{ padding: '16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--color-lines)', outline: 'none', color: 'inherit', borderRadius: 'var(--radius-sm)' }} required />
              
              <ul style={{ fontSize: '9px', paddingLeft: '0', listStyle: 'none', marginTop: '8px', lineHeight: '1.6' }}>
                <li style={{ color: password.length >= 8 ? '#4ade80' : 'var(--color-text-secondary)', transition: 'color 0.2s' }}>
                  {password.length >= 8 ? '✓' : '○'} Minimum 8 characters
                </li>
                <li style={{ color: /(?=.*[a-z])(?=.*[A-Z])/.test(password) ? '#4ade80' : 'var(--color-text-secondary)', transition: 'color 0.2s' }}>
                  {/(?=.*[a-z])(?=.*[A-Z])/.test(password) ? '✓' : '○'} Upper & Lowercase matrix
                </li>
                <li style={{ color: /(?=.*\d)/.test(password) ? '#4ade80' : 'var(--color-text-secondary)', transition: 'color 0.2s' }}>
                  {/(?=.*\d)/.test(password) ? '✓' : '○'} Numeric digit (0-9)
                </li>
                <li style={{ color: /(?=.*[!@#$%^&*()_+={}\[\]:;<>,.?~\\/-])/.test(password) ? '#4ade80' : 'var(--color-text-secondary)', transition: 'color 0.2s' }}>
                  {/(?=.*[!@#$%^&*()_+={}\[\]:;<>,.?~\\/-])/.test(password) ? '✓' : '○'} Symbolic character (!@#$%)
                </li>
              </ul>
            </div>

            {/* Primary Command */}
            <button type="submit" disabled={loading} className="btn-primary" style={{ padding: '16px', width: '100%', fontSize: '11px', marginTop: '8px' }}>
              {loading ? "Transmitting..." : "Continue"}
            </button>
            
            <p style={{ fontSize: '10px', color: 'var(--color-text-secondary)', textAlign: 'center', marginTop: '-8px' }}>
              By signing up, you agree to our <a href="#" style={{ color: 'var(--color-dark)', textDecoration: 'underline' }}>Terms of Service</a>.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', margin: '8px 0', gap: '16px' }}>
              <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--color-lines)' }} />
              <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)' }}>or</span>
              <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--color-lines)' }} />
            </div>

            <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`} style={{ display: 'block', textAlign: 'center', width: '100%', padding: '16px 24px', border: '1px solid var(--color-lines)', background: 'transparent', cursor: 'pointer', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'var(--color-dark)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500 }}>
              Login
            </Link>

          </form>
        ) : (
          <form onSubmit={authenticateOTP} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)', textAlign: 'center' }}>Enter 6-Digit Access Token</label>
              <input type="text" maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))} disabled={loading} style={{ padding: '24px', background: 'var(--color-studio)', border: 'none', outline: 'none', color: 'var(--color-dark)', textAlign: 'center', fontSize: '24px', letterSpacing: '0.2em' }} required />
            </div>

            <button type="submit" disabled={loading || otp.length !== 6} className="btn-primary" style={{ padding: '16px', width: '100%', fontSize: '11px', marginTop: '8px' }}>
              {loading ? "Authorizing..." : "Authenticate"}
            </button>
            
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <button type="button" onClick={() => setStep('credentials')} style={{ background: 'none', border: 'none', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', cursor: 'pointer', borderBottom: '1px solid var(--color-dark)', paddingBottom: '2px' }}>
                Abort Sequence
              </button>
            </div>
          </form>
        )}
      </div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--color-canvas)' }} />}>
      <RegisterContent />
    </Suspense>
  );
}
