const { authenticator } = require('otplib');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

// 1. Generate a mathematically secure 64-char block base32 secret
const secret = authenticator.generateSecret(32);
const user = 'root@shivaan.in';
const service = 'Shivaan Admin';

// 2. Wrap it into the Google Auth secure URI architecture
const otpauth = authenticator.keyuri(user, service, secret);

console.log("\n=============================================");
console.log("    SHIVAAN ADMIN GRID: SECURE 2FA PAIRING   ");
console.log("=============================================\n");
console.log("1. Open the Google Authenticator App on your phone.");
console.log("2. Tap the '+' button and select 'Scan a QR code'.\n");

// 3. Print QR perfectly mapped for Unix environments
qrcode.generate(otpauth, { small: true }, function (qrcodeText) {
  console.log(qrcodeText);
  
  console.log("\n--- OR ENTER THIS MANUAL CODE ---");
  console.log("Code: ", secret);
  console.log("---------------------------------\n");
  
  const envPath = path.join(__dirname, '../.env.local');
  let envData = '';
  try {
     envData = fs.readFileSync(envPath, 'utf8');
  } catch(e) {}
  
  if (envData.includes("ADMIN_2FA_SECRET")) {
      envData = envData.replace(/ADMIN_2FA_SECRET=.*/g, `ADMIN_2FA_SECRET=${secret}`);
  } else {
      envData += `\nADMIN_2FA_SECRET=${secret}\n`;
  }
  
  fs.writeFileSync(envPath, envData);
  console.log("✅ SECRET SECURELY INJECTED INTO .env.local VAULT AS 'ADMIN_2FA_SECRET'\n");
});
