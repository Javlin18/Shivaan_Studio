import NextAuth, { AuthOptions, Session } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { query } from "@/lib/db";

export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "placeholder-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "placeholder-client-secret",
    }),
    CredentialsProvider({
      name: "Identity Vault (2FA)",
      credentials: {
        email: { label: "Vault Alias", type: "text" },
        otp: { label: "2FA Code", type: "text" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.otp) {
           throw new Error("Missing credentials parameter.");
        }

        const users: any = await query(`SELECT *, NOW() as current_db_time FROM users WHERE email = ?`, [credentials.email]);
        const user = users[0];

        if (!user) throw new Error("Identity unrecognizable.");
        
        // Strict Validation Checks
        if (user.otp_code !== credentials.otp) {
           throw new Error("OTP Access Token Invalid.");
        }

        // Compare native database expiry flag against native database local time explicitly
        if (new Date(user.otp_expiry).getTime() < new Date(user.current_db_time).getTime()) {
           throw new Error("OTP Access Token Expired.");
        }

        // Successfully authorized - Void the OTP to prevent reuse attacks AND permanently seal the Unverified Registry Identity
        await query(`UPDATE users SET otp_code = NULL, otp_expiry = NULL, email_verified = TRUE WHERE email = ?`, [credentials.email]);

        // Handshake User Session Data To Router
        return {
           id: user.id || "USR",
           email: user.email,
           name: user.name || "Bespoke Client"
        };
      }
    }),
    CredentialsProvider({
      id: "admin-login",
      name: "Admin Terminal",
      credentials: {
        email: { label: "Admin Email", type: "text" },
        password: { label: "Passphrase", type: "password" },
        totp: { label: "Google 2FA Code", type: "text" }
      },
      async authorize(credentials) {
         if (credentials?.email === "root@shivaan.in" && credentials?.password === "shivaan2026") {
            
            // Native TOTP Handshake
            if (!credentials?.totp) throw new Error("TOTP Authentication Array Missing.");
            
            let totpSecret = process.env.ADMIN_2FA_SECRET;
            if (!totpSecret) {
               // Fallback hardware read if NextJS cache fails to map new variables rapidly
               const fs = require('fs');
               const path = require('path');
               try {
                  const envBytes = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8');
                  const match = envBytes.match(/ADMIN_2FA_SECRET=(.+)/);
                  if (match) totpSecret = match[1].trim();
               } catch(e) {}
            }
            
            if (!totpSecret) throw new Error("System Architecture Error: Master 2FA Key Missing.");

            const { authenticator } = require('otplib');
            const isValid = authenticator.check(credentials.totp, totpSecret);
            
            if (!isValid) throw new Error("Google Authenticator verification denied.");

            return {
               id: "admin_root",
               email: "root@shivaan.in",
               name: "System Admin"
            };
         }
         throw new Error("Invalid clearance.");
      }
    })
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: '/login', // Bind NextAuth explicitly to our custom UI pages
  },
  callbacks: {
    async signIn({ user, account }: { user: any, account: any }) {
      if (account?.provider === 'google' && user?.email) {
        try {
          const rows: any = await query(`SELECT id FROM users WHERE email = ?`, [user.email]);
          
          if (!rows || rows.length === 0) {
             const safeId = user.id || 'usr_' + Math.random().toString(36).substring(2, 15);
             const safeName = user.name || 'Premium Client';

             await query(`INSERT INTO users (id, name, email) VALUES (?, ?, ?)`, [safeId, safeName, user.email]);
          }
        } catch(e) {
          console.error("FATAL SQL INSERT ERROR ON GOOGLE LOGIN:", e);
        }
      }
      return true;
    },
    async jwt({ token, user }: { token: any, user: any }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }: { session: any, token: any }) {
      if (token && session.user) {
        (session.user as any).id = token.id;
      }
      return session;
    }
  },
  debug: false,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
