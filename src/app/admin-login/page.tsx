"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

function AdminAuth() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    <main className="min-h-screen flex items-center justify-center bg-canvas text-ink p-6 selection:bg-ink selection:text-canvas">
      <div className="w-full max-w-sm border border-line p-10 bg-white">
        
        <div className="mb-10 text-center">
          <p className="text-[10px] uppercase tracking-[0.2em] text-ink/50 mb-3">Shivaan Enterprise</p>
          <h1 className="text-xl font-display tracking-[0.15em] font-medium uppercase">Admin Terminal</h1>
        </div>

        <form onSubmit={authenticate} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase tracking-[0.1em] text-ink/60">Admin Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              disabled={loading} 
              className="p-4 bg-transparent border border-line outline-none focus:border-ink transition-colors font-mono text-xs" 
              placeholder="e.g. root@shivaan.in"
              required 
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase tracking-[0.1em] text-ink/60">Passphrase</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              disabled={loading} 
              className="p-4 bg-transparent border border-line outline-none focus:border-ink transition-colors font-mono text-xs" 
              placeholder="••••••••"
              required 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="mt-4 p-4 w-full bg-ink text-canvas text-[11px] uppercase tracking-[0.15em] font-medium hover:bg-black/80 transition-colors"
          >
            {loading ? "Authenticating..." : "Initialize Session"}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-line text-center">
          <p className="text-[9px] uppercase tracking-[0.1em] text-ink/40">Secure Node Level 4</p>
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
