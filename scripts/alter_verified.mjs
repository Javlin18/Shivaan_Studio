import mysql from 'mysql2/promise';

async function run() {
  const pool = mysql.createPool({
    host: '127.0.0.1',
    port: 8889,
    user: 'root',
    password: 'root',
    database: 'shivaan'
  });

  try {
    await pool.query(`ALTER TABLE users ADD COLUMN email_verified BOOLEAN DEFAULT FALSE`);
    
    // Auto-verify anyone who is already fully registered/Google SSO'd so we don't break existing accounts
    await pool.query(`UPDATE users SET email_verified = TRUE WHERE email IS NOT NULL AND (password IS NULL OR otp_code IS NULL)`);
    
    console.log("email_verified architecture injected completely.");
  } catch(e) {
    if(e.code !== 'ER_DUP_FIELDNAME') console.error(e);
  }
  process.exit(0);
}

run();
