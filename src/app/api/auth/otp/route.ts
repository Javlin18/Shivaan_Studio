import { NextResponse } from 'next/server';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import emailValidator from 'deep-email-validator';

// Generate 64-byte salt and hash
const hashPassword = (password: string) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

// Verify passwords
const verifyPassword = (password: string, storedHash: string) => {
  const [salt, key] = storedHash.split(':');
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, 'hex');
  return crypto.timingSafeEqual(hashBuffer, keyBuffer);
};

// Email Layout Generator matching the inspired styling
function generateOTPEmail({
  otp,
  action,
  userName = "User",
}: {
  otp: string;
  action: 'register' | 'login';
  userName?: string;
}) {
  const isSignUp = action === 'register';
  const actionLabel = isSignUp ? "Sign Up" : "Sign In";
  const subject = `Shivaan Studio: Your ${actionLabel} OTP is ${otp}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #ffffff; margin: 0; padding: 0;">
    <tr>
      <td align="left" style="padding: 40px 24px;">
        <table role="presentation" width="100%" style="max-width: 520px;" cellspacing="0" cellpadding="0" border="0">
          
          <!-- Brand Header -->
          <tr>
            <td style="padding-bottom: 8px;">
              <h1 style="margin: 0; font-size: 26px; font-weight: 800; color: #E58A00; letter-spacing: 0.04em; text-transform: uppercase;">
                SHIVAAN STUDIO
              </h1>
            </td>
          </tr>
          
          <!-- Top Horizontal Line -->
          <tr>
            <td style="padding-bottom: 24px;">
              <div style="height: 3px; background-color: #f1f2f4; border-radius: 2px;"></div>
            </td>
          </tr>

          <!-- Salutation -->
          <tr>
            <td style="padding-bottom: 20px;">
              <p style="margin: 0; font-size: 16px; color: #111827; font-weight: 500;">
                Hello <strong style="font-weight: 700;">${userName}</strong>,
              </p>
            </td>
          </tr>

          <!-- Action Description -->
          <tr>
            <td style="padding-bottom: 18px;">
              <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #374151;">
                Thank you for choosing <strong style="color: #111827;">Shivaan Studio</strong>. Use this OTP to complete your <strong style="color: #111827;">${actionLabel}</strong> procedures and verify your account on <strong style="color: #111827;">Shivaan Studio</strong>.
              </p>
            </td>
          </tr>

          <!-- Security Caution -->
          <tr>
            <td style="padding-bottom: 28px;">
              <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #374151;">
                Remember, Never share this OTP with anyone, not even if <strong style="color: #111827;">Shivaan Studio</strong> asks you.
              </p>
            </td>
          </tr>

          <!-- OTP Box -->
          <tr>
            <td align="center" style="padding: 10px 0 32px 0;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto;">
                <tr>
                  <td align="center" style="background-color: #0b4f6c; border-radius: 6px; padding: 14px 34px;">
                    <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 32px; font-weight: 700; color: #ffffff; letter-spacing: 6px; display: inline-block;">
                      ${otp}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Regards -->
          <tr>
            <td style="padding-bottom: 24px;">
              <p style="margin: 0 0 6px 0; font-size: 15px; color: #374151;">Regards,</p>
              <p style="margin: 0; font-size: 15px; font-weight: 700; color: #111827;">
                Team <strong style="color: #111827;">Shivaan Studio</strong>
              </p>
            </td>
          </tr>

          <!-- Bottom Divider Line -->
          <tr>
            <td>
              <div style="height: 1px; background-color: #e5e7eb; margin-top: 10px; margin-bottom: 16px;"></div>
              <p style="margin: 0; font-size: 12px; color: #9ca3af; line-height: 1.5;">
                This OTP is valid for 15 minutes. If you did not request this, please disregard this email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `Hello ${userName},

Thank you for choosing Shivaan Studio. Use this OTP to complete your ${actionLabel} procedures and verify your account on Shivaan Studio.

Remember, Never share this OTP with anyone, not even if Shivaan Studio asks you.

OTP: ${otp}

Regards,
Team Shivaan Studio`;

  return { subject, html, text };
}

// Reusable Mailer Module
const dispatchOTP = async (
  email: string,
  otp: string,
  action: 'register' | 'login',
  userName: string = "User"
) => {
  let transporter;
  let isDevMock = false;
  let activeProvider = "LOCAL_SANDBOX";

  const { subject, html, text } = generateOTPEmail({ otp, action, userName });

  // 1. Brevo Native HTTP REST API (Priority Configuration - Anti-SMTP Blockers)
  if (process.env.BREVO_API_KEY) {
    activeProvider = "BREVO_HTTP";
    
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json"
      },
      signal: AbortSignal.timeout(3500),
      body: JSON.stringify({
        sender: { name: "Shivaan Studio", email: process.env.BREVO_SENDER_EMAIL },
        to: [{ email: email }],
        subject,
        htmlContent: html,
        textContent: text
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Brevo HTTP Engine Error: ${JSON.stringify(errorData)}`);
    }

    console.log(`\n[BREVO REST API] Live Authenticated OTP payload physically routed to -> ${email}`);
    return; // Fast exit post-dispatch
  } 
  
  // 2. Legacy SendGrid / Custom SMTP Failover
  else if (process.env.SENDGRID_API_KEY || process.env.SMTP_HOST) {
    activeProvider = "SENDGRID/CUSTOM";
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.sendgrid.net",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false, 
      auth: {
        user: process.env.SMTP_USER || "apikey", 
        pass: process.env.SENDGRID_API_KEY || process.env.SMTP_PASS,
      },
    });
  // 3. Ethereal Dynamic Dev Sandbox
  } else {
    isDevMock = true;
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }

  const info = await transporter.sendMail({
    from: process.env.BREVO_SENDER_EMAIL || process.env.FROM_EMAIL || '"Shivaan Studio" <noreply@shivaan.in>',
    to: email,
    subject,
    text,
    html,
  });

  if (isDevMock) {
    console.log("\n=============================================");
    console.log("🔒 2FA SMTP INTERCEPTED SAFELY (ETHEREAL SANDBOX)");
    console.log("Subject:", email);
    console.log("URL Preview: %s", nodemailer.getTestMessageUrl(info));
    console.log("=============================================\n");
  } else {
    console.log(`\n[${activeProvider} ENTERPRISE] Live Authenticated OTP payload physically routed to -> ${email}`);
  }
};

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: Request) {
  try {
    const { email, password, action } = await req.json();

    if (!email || !password || !action) {
       return NextResponse.json({ error: "Transmission Payload Corrupted" }, { status: 400 });
    }

    // Generate strict OTP
    const otp = crypto.randomInt(100000, 999999).toString();

    if (action === 'register') {
       // Validate rigorous parameters structurally
       const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+={}\[\]:;<>,.?~\\/-]).{8,}$/;
       if (!regex.test(password)) {
          return NextResponse.json({ error: "Password matrix lacks integrity structural minimums." }, { status: 406 });
       }

       // Deep Protocol Handshake: Abstract API Enterprise Validation Firewall
       const abstractValid = true;
       if (process.env.ABSTRACT_API_KEY) {
          try {
             // Dispatch direct synchronous query to Abstract Global Networks with 1.5s timeout
             const abstractRes = await fetch(
               `https://emailvalidation.abstractapi.com/v1/?api_key=${process.env.ABSTRACT_API_KEY}&email=${encodeURIComponent(email)}`,
               { signal: AbortSignal.timeout(1500) }
             );
             const abstractData = await abstractRes.json();
             
             // Analyze exact REST JSON payloads for harsh dead endpoints
             if (abstractData.deliverability === "UNDELIVERABLE") {
                return NextResponse.json({ error: "The requested encrypted alias literally does not exist (Abstract API)." }, { status: 406 });
             } else if (abstractData.is_disposable_email?.value === true) {
                return NextResponse.json({ error: "Burner terminal aliases strictly blocked by Abstract API." }, { status: 406 });
             }
          } catch(e) {
             console.log("Abstract API Network Timeout. Falling back to local node engines.");
          }
       }

       // Fast In-Memory Local Firewall Protocol (Syntax, Burner, Typo) — MX disabled to avoid 5-10s serverless DNS hangs
       const validation = await emailValidator({
          email: email,
          validateRegex: true,
          validateMx: false,
          validateTypo: true,
          validateDisposable: true,
          validateSMTP: false,
       });

       if (!validation.valid) {
          if (validation.reason === 'disposable') {
             return NextResponse.json({ error: "Burner terminal aliases are strictly prohibited." }, { status: 406 });
          } else if (validation.reason === 'mx') {
             return NextResponse.json({ error: "Domain structure lacks Mail Exchange topology." }, { status: 406 });
          }
          return NextResponse.json({ error: "Alias matrix logically failed syntactical verification." }, { status: 406 });
       }

       const existingUser = await client.query(api.auth.getUserForAuth, { email });
       const safeHash = hashPassword(password);
       
       if (existingUser) {
          if (existingUser.email_verified) {
             return NextResponse.json({ error: "Identity matrix already permanently sealed and active." }, { status: 409 });
          } else {
             // Validate unverified overwrite securely
             await client.mutation(api.auth.upsertRegistrationOTP, {
                email,
                passwordHash: safeHash,
                otpCode: otp,
                expirySpanSeconds: 900 // 15 mins
             });
          }
       } else {
          // Abstract Tentative Graph Nodes
          await client.mutation(api.auth.upsertRegistrationOTP, {
             email,
             passwordHash: safeHash,
             otpCode: otp,
             expirySpanSeconds: 900
          });
       }
       
       await dispatchOTP(email, otp, 'register', "User");
       return NextResponse.json({ success: true, message: 'OTP Sent successfully for Registration.' });

    } else if (action === 'login') {
       // Deep Client Sync Over WebSockets!
       const existingUser = await client.query(api.auth.getUserForAuth, { email });
       
       if (!existingUser || !existingUser.password) {
          return NextResponse.json({ error: "Identity matrix unrecognized." }, { status: 404 });
       }

       // Strict timing safe buffer comparator natively inside Vercel Edge mapping
       const isValid = verifyPassword(password, existingUser.password);
       if (!isValid) {
          return NextResponse.json({ error: "Cryptographic credentials mismatch." }, { status: 401 });
       }

       // Route physical graph update inside Convex asynchronously
       await client.mutation(api.auth.upsertLoginOTP, {
          email,
          otpCode: otp,
          expirySpanSeconds: 900
       });
       
       await dispatchOTP(email, otp, 'login', existingUser?.name || "User");
       return NextResponse.json({ success: true, message: 'OTP Sent successfully for Authorization.' });
    }

    return NextResponse.json({ error: "Invalid execution parameter." }, { status: 400 });

  } catch(e) {
    console.error("2FA Firewall Error:", e);
    return NextResponse.json({ error: "Secure node failure aborting." }, { status: 500 });
  }
}
