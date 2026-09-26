"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

function AdminAuth() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/command-node';
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totp, setTotp] = useState("");
  const [loading, setLoading] = useState(false);

  const authenticate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const toastId = toast.loading("Authenticating admin credentials...");

    try {
      const result = await signIn("admin-login", {
        redirect: false,
        email,
        password,
        totp,
      });

      if (result?.error) {
        toast.error("Invalid clearance.", { id: toastId });
      } else {
        toast.success("Command Access Granted.", { id: toastId });
        router.push(callbackUrl);
      }
    } catch (e) {
      toast.error("Network structural anomaly.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: 'calc(100vh / 0.9)', display: 'flex', background: 'var(--color-canvas)' }}>
      {/* Left Editorial Frame */}
      <div style={{ flex: 1.2, position: 'relative', background: 'var(--color-dark)', display: 'flex' }} className="hide-on-mobile">
        <div style={{ position: 'absolute', inset: 0, opacity: 0.6, background: "url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center', filter: 'grayscale(100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.2))' }} />
        
        <div style={{ position: 'relative', zIndex: 10, padding: '48px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
          <svg viewBox="0 0 60 70" style={{ width: '48px', height: '48px', color: 'var(--color-canvas)' }} fill="none" stroke="currentColor">
             <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="1.5" d="M10 50L30 10L50 50" />
             <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="1.5" d="M15 40H45" />
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M30 10V60" />
             <circle cx="30" cy="65" r="2" fill="currentColor" stroke="none" />
             <path strokeDasharray="2 4" strokeLinecap="round" strokeWidth="1" d="M20 25C15 25 10 30 10 35C10 40 15 45 30 45C45 45 50 50 50 55C50 60 45 65 30 65" />
          </svg>
          
          <div style={{ maxWidth: '400px' }}>
            <h2 style={{ fontSize: '32px', color: 'var(--color-canvas)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.2em', lineHeight: '1.2' }}>shivan<br/>snitch &amp; style</h2>
          </div>
        </div>
      </div>

      {/* Right Secure Gateway */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '64px 32px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '380px' }}>
        
        <h1 className="text-lg" style={{ marginBottom: '32px', textAlign: 'center' }}>
          Admin Login
        </h1>

        <form onSubmit={authenticate} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
          {/* Credentials */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)' }}>Email</label>
            <input 
               type="email" 
               value={email} 
               onChange={e => setEmail(e.target.value)} 
               disabled={loading} 
               placeholder="operator@shivaan.in"
               style={{ padding: '16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--color-lines)', outline: 'none', color: 'inherit', borderRadius: 'var(--radius-sm)' }} 
               required 
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
               <label style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)' }}>Password</label>
            </div>
            <input 
               type="password" 
               value={password} 
               onChange={e => setPassword(e.target.value)} 
               disabled={loading} 
               placeholder="••••••••"
               style={{ padding: '16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--color-lines)', outline: 'none', color: 'inherit', borderRadius: 'var(--radius-sm)' }} 
               required 
            />
          </div>

          {/* 2FA Block */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)' }}>Authenticator Code (2FA)</label>
            <input 
               type="text" 
               inputMode="numeric"
               pattern="[0-9]*"
               maxLength={6}
               value={totp} 
               onChange={e => setTotp(e.target.value)} 
               disabled={loading} 
               placeholder="000000"
               style={{ padding: '16px', background: 'rgba(0,0,0,0.03)', border: '1px solid var(--color-lines)', outline: 'none', color: 'inherit', borderRadius: 'var(--radius-sm)', letterSpacing: '0.5em', textAlign: 'center', fontWeight: 'bold' }} 
               required 
            />
          </div>

          {/* Primary Command */}
          <button type="submit" disabled={loading} className="btn-primary" style={{ padding: '16px', width: '100%', fontSize: '11px', marginTop: '8px' }}>
            {loading ? "Authenticating..." : "Login"}
          </button>
          
        </form>
        </div>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <AdminAuth />
    </Suspense>
  );
}
