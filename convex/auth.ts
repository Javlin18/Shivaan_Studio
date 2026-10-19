import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// 1. Transactional Native OTP System
export const verifyOTP = mutation({
  args: { email: v.string(), otp: v.string() },
  handler: async (ctx, args) => {
     const user = await ctx.db.query("users").withIndex("by_email", q => q.eq("email", args.email)).first();
     if (!user) throw new Error("Identity unrecognizable in identity matrix.");
     
     if (user.otp_code !== args.otp) {
        throw new Error("OTP Access Token Invalid.");
     }

     const expiryTime = user.otp_expiry ? user.otp_expiry : 0;
     const currentTime = Date.now();

     if (expiryTime < currentTime) {
        throw new Error("OTP Access Token Expired.");
     }

     // Auth Passed. Scrub security codes natively.
     await ctx.db.patch(user._id, {
        otp_code: undefined,
        otp_expiry: undefined,
        email_verified: true
     });

     return {
        id: user._id,
        email: user.email,
        name: user.name || "Bespoke Client"
     };
  }
});

// 2. Google OAuth Subsystem Injection Sync
export const syncGoogleUser = mutation({
  args: { email: v.string(), name: v.optional(v.string()) },
  handler: async (ctx, args) => {
     const user = await ctx.db.query("users").withIndex("by_email", q => q.eq("email", args.email)).first();
     
     if (!user) {
        const _id = await ctx.db.insert("users", {
           email: args.email,
           name: args.name || "Premium Client",
           email_verified: true
        });
        return _id; // Return the new ID directly
     }
     
     return user._id; // Existing ID mapped natively
  }
});

// 3. Admin Data Extraction Layer
export const getUserForAuth = query({
   args: { email: v.string() },
   handler: async (ctx, args) => {
      const user = await ctx.db.query("users").withIndex("by_email", q => q.eq("email", args.email)).first();
      return user;
   }
});

// 4. Registration Sync Mutator
export const upsertRegistrationOTP = mutation({
   args: { email: v.string(), passwordHash: v.string(), otpCode: v.string(), expirySpanSeconds: v.number() },
   handler: async (ctx, args) => {
      const user = await ctx.db.query("users").withIndex("by_email", q => q.eq("email", args.email)).first();
      const expiryTime = Date.now() + args.expirySpanSeconds * 1000;

      if (!user) {
         await ctx.db.insert("users", {
            email: args.email,
            password: args.passwordHash,
            otp_code: args.otpCode,
            otp_expiry: expiryTime,
            email_verified: false
         });
      } else {
         await ctx.db.patch(user._id, {
            password: args.passwordHash,
            otp_code: args.otpCode,
            otp_expiry: expiryTime
         });
      }
      return true;
   }
});

// 5. Login Sync Mutator
export const upsertLoginOTP = mutation({
   args: { email: v.string(), otpCode: v.string(), expirySpanSeconds: v.number() },
   handler: async (ctx, args) => {
      const user = await ctx.db.query("users").withIndex("by_email", q => q.eq("email", args.email)).first();
      if (!user) throw new Error("Identity unrecognizable in identity matrix.");
      
      const expiryTime = Date.now() + args.expirySpanSeconds * 1000;
      await ctx.db.patch(user._id, {
         otp_code: args.otpCode,
         otp_expiry: expiryTime
      });
      return true;
   }
});
