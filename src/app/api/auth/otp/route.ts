import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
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

// Reusable Mailer Module
const dispatchEtherealOTP = async (email: string, otp: string) => {
  let transporter;
  let isDevMock = false;
  let activeProvider = "LOCAL_SANDBOX";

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
      body: JSON.stringify({
        sender: { name: "Shivaan Couture", email: process.env.BREVO_SENDER_EMAIL },
        to: [{ email: email }],
        subject: `Shivaan Security Key: ${otp}`,
        htmlContent: `<div style="background: #111; padding: 48px; font-family: sans-serif; color: #fff; text-align: center;">
             <h1 style="text-transform:uppercase; letter-spacing: 0.1em; font-size: 14px;">Shivaan Security Clearance</h1>
             <p style="color: #888;">Use the following authentication token to grant access to your Vault.</p>
             <h2 style="font-size: 48px; letter-spacing: 0.2em; margin: 32px 0;">${otp}</h2>
             <p style="color: #666; font-size: 11px;">This code will self-destruct in 15 minutes.</p>
           </div>`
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
    let testAccount = await nodemailer.createTestAccount();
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

  let info = await transporter.sendMail({
    from: process.env.BREVO_SENDER_EMAIL || process.env.FROM_EMAIL || '"Shivaan Couture Security" <noreply@shivaan.in>',
    to: email,
    subject: `Shivaan Security Key: ${otp}`,
    text: `Your 2FA access token is: ${otp}. Do not share this securely.`,
    html: `<div style="background: #111; padding: 48px; font-family: sans-serif; color: #fff; text-align: center;">
             <h1 style="text-transform:uppercase; letter-spacing: 0.1em; font-size: 14px;">Shivaan Security Clearance</h1>
             <p style="color: #888;">Use the following authentication token to grant access to your Vault.</p>
             <h2 style="font-size: 48px; letter-spacing: 0.2em; margin: 32px 0;">${otp}</h2>
             <p style="color: #666; font-size: 11px;">This code will self-destruct in 15 minutes.</p>
           </div>`,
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
       let abstractValid = true;
       if (process.env.ABSTRACT_API_KEY) {
          try {
             // Dispatch direct synchronous query to Abstract Global Networks
             const abstractRes = await fetch(`https://emailvalidation.abstractapi.com/v1/?api_key=${process.env.ABSTRACT_API_KEY}&email=${encodeURIComponent(email)}`);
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

       // Synchronous 4-Point Local Firewall Protocol (Syntax, Burner, Typo, MX) operates identically
       // Note: validateSMTP intentionally disabled to prevent Google's anti-harvesting false-negative blocks on valid emails
       const validation = await emailValidator({
          email: email,
          validateRegex: true,
          validateMx: true,
          validateTypo: true,
          validateDisposable: true,
          validateSMTP: false, // Physical Telnet Intercept Disabled
       });

       if (!validation.valid) {
          if (validation.reason === 'disposable') {
             return NextResponse.json({ error: "Burner terminal aliases are strictly prohibited." }, { status: 406 });
          } else if (validation.reason === 'mx') {
             return NextResponse.json({ error: "Domain structure lacks Mail Exchange topology." }, { status: 406 });
          }
          return NextResponse.json({ error: "Alias matrix logically failed syntactical verification." }, { status: 406 });
       }

       const existing: any = await query(`SELECT id, email_verified FROM users WHERE email = ?`, [email]);
       
       const safeHash = hashPassword(password);
       
       if (existing.length > 0) {
          if (existing[0].email_verified) {
             return NextResponse.json({ error: "Identity matrix already permanently sealed and active." }, { status: 409 });
          } else {
             // The user attempted to register but never finished the OTP verify in the past. 
             // We can safely overwrite the temporary unverified shell.
             await query(
               `UPDATE users SET password = ?, otp_code = ?, otp_expiry = CURRENT_TIMESTAMP + INTERVAL '15 minutes' WHERE email = ?`,
               [safeHash, otp, email]
             );
          }
       } else {
          // Create completely fresh tentative shell
          const tempId = 'usr_' + crypto.randomBytes(8).toString('hex');
          await query(
            `INSERT INTO users (id, email, password, otp_code, otp_expiry, email_verified) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP + INTERVAL '15 minutes', FALSE)`,
            [tempId, email, safeHash, otp]
          );
       }
       
       await dispatchEtherealOTP(email, otp);
       return NextResponse.json({ success: true, message: 'OTP Sent successfully for Registration.' });

    } else if (action === 'login') {
       // Verify against stored keys
       const users: any = await query(`SELECT password FROM users WHERE email = ?`, [email]);
       if (users.length === 0 || !users[0].password) {
          return NextResponse.json({ error: "Identity matrix unrecognized." }, { status: 404 });
       }

       // Strict timing safe buffer comparator
       const isValid = verifyPassword(password, users[0].password);
       if (!isValid) {
          return NextResponse.json({ error: "Cryptographic credentials mismatch." }, { status: 401 });
       }

       // Update DB with fresh OTP internally routed through MySQL NOW
       await query(`UPDATE users SET otp_code = ?, otp_expiry = CURRENT_TIMESTAMP + INTERVAL '15 minutes' WHERE email = ?`, [otp, email]);
       
       await dispatchEtherealOTP(email, otp);
       return NextResponse.json({ success: true, message: 'OTP Sent successfully for Authorization.' });
    }

    return NextResponse.json({ error: "Invalid execution parameter." }, { status: 400 });

  } catch(e) {
    console.error("2FA Firewall Error:", e);
    return NextResponse.json({ error: "Secure node failure aborting." }, { status: 500 });
  }
}
