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

// Email Layout Generator matching the Shivaan Studio Luxury Theme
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
<body style="margin: 0; padding: 0; background-color: #f7f5f0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1c1917; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f7f5f0; width: 100%; table-layout: fixed; margin: 0; padding: 0;">
    <tr>
      <td align="center" style="padding: 48px 16px;">
        <table role="presentation" width="100%" style="max-width: 540px; background-color: #ffffff; border-radius: 12px; border: 1px solid #e7e2d8; box-shadow: 0 4px 24px rgba(34, 22, 0, 0.04); overflow: hidden;" cellspacing="0" cellpadding="0" border="0">
          
          <!-- Top Fine Gold Accent Line -->
          <tr>
            <td style="height: 3px; background: linear-gradient(90deg, #9c7a4a 0%, #d4af37 50%, #9c7a4a 100%); font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Brand Logo & Header -->
          <tr>
            <td align="center" style="padding: 36px 32px 24px 32px; border-bottom: 1px solid #f0ece3;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto;">
                <tr>
                  <td align="center" style="padding-bottom: 12px;">
                    <img 
                      src="https://pub-5824410bb8114005a0a1501a7b1ec22f.r2.dev/branding/shivaan-logo.png" 
                      alt="Shivaan Studio" 
                      width="54" 
                      height="54" 
                      style="display: block; width: 54px; height: 54px; object-fit: contain; margin: 0 auto; border: 0;"
                    />
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <h1 style="margin: 0; font-family: 'Playfair Display', Georgia, 'Times New Roman', serif; font-size: 21px; font-weight: 500; letter-spacing: 0.22em; text-transform: uppercase; color: #1c1917;">
                      SHIVAAN STUDIO
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-top: 6px;">
                    <p style="margin: 0; font-size: 10px; font-weight: 500; letter-spacing: 0.25em; text-transform: uppercase; color: #9c7a4a;">
                      HAUTE COUTURE &bull; NEW DELHI
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 36px 40px 24px 40px;">
              
              <!-- Salutation -->
              <p style="margin: 0 0 18px 0; font-size: 15px; color: #1c1917; font-weight: 600;">
                Hello <span style="color: #1c1917;">${userName}</span>,
              </p>

              <!-- Body Message -->
              <p style="margin: 0 0 16px 0; font-size: 14px; line-height: 1.75; color: #44403c;">
                Thank you for choosing <strong style="color: #1c1917;">Shivaan Studio</strong>. Use this OTP to complete your <strong style="color: #1c1917;">${actionLabel}</strong> procedures and verify your account on <strong style="color: #1c1917;">Shivaan Studio</strong>.
              </p>

              <!-- Warning -->
              <p style="margin: 0 0 28px 0; font-size: 13px; line-height: 1.7; color: #78716c;">
                Remember, Never share this OTP with anyone, not even if <strong style="color: #44403c;">Shivaan Studio</strong> asks you.
              </p>

              <!-- Luxury OTP Box -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 28px 0;">
                <tr>
                  <td align="center">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td align="center" style="background-color: #1c1917; border: 1px solid #b38e5d; border-radius: 8px; padding: 16px 36px; box-shadow: 0 4px 16px rgba(0,0,0,0.08);">
                          <div style="font-size: 10px; font-weight: 500; letter-spacing: 0.25em; text-transform: uppercase; color: #c5a880; margin-bottom: 6px;">
                            ONE-TIME PASSWORD
                          </div>
                          <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 34px; font-weight: 700; color: #ffffff; letter-spacing: 8px; display: inline-block; padding-left: 8px;">
                            ${otp}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Expiry Note -->
              <p style="margin: 0 0 28px 0; font-size: 12px; color: #a8a29e; text-align: center; letter-spacing: 0.02em;">
                &#9201; This OTP is valid for <strong style="color: #78716c;">15 minutes</strong>.
              </p>

              <!-- Sign-off -->
              <div style="border-top: 1px solid #f0ece3; padding-top: 24px; margin-top: 24px;">
                <p style="margin: 0 0 4px 0; font-size: 14px; color: #78716c;">Regards,</p>
                <p style="margin: 0; font-family: 'Playfair Display', Georgia, serif; font-size: 15px; font-weight: 600; letter-spacing: 0.04em; color: #1c1917;">
                  Team Shivaan Studio
                </p>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color: #faf8f5; border-top: 1px solid #f0ece3; padding: 22px 32px;">
              <p style="margin: 0 0 6px 0; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: #78716c;">
                Shivaan Studio &bull; Sculptural Avant-Garde Commerce
              </p>
              <p style="margin: 0; font-size: 11px; color: #a8a29e; line-height: 1.5;">
                If you did not initiate this request, you can safely disregard this email.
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
