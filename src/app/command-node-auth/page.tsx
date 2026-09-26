"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Image from "next/image";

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
          <div style={{ position: 'relative', width: '80px', height: '80px', filter: 'brightness(0) invert(1)' }}>
            <Image src="/shivaan-logo-accurate.svg" alt="Shivaan Logo" fill style={{ objectFit: 'contain' }} priority unoptimized />
          </div>
          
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
