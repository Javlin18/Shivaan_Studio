import mysql from 'mysql2/promise';

async function run() {
  console.log("Connecting to Database at 8889");
  const pool = mysql.createPool({
    host: '127.0.0.1',
    port: 8889,
    user: 'root',
    password: 'root',
    database: 'shivaan'
  });

  try {
    console.log("Injecting secure identity columns...");
    await pool.query(`ALTER TABLE users ADD COLUMN password VARCHAR(255)`);
    console.log("Password column bound.");
  } catch(e) {
    if(e.code !== 'ER_DUP_FIELDNAME') console.error(e);
  }

  try {
    await pool.query(`ALTER TABLE users ADD COLUMN otp_code VARCHAR(10)`);
    console.log("OTP Code column bound.");
  } catch(e) {
    if(e.code !== 'ER_DUP_FIELDNAME') console.error(e);
  }

  try {
    await pool.query(`ALTER TABLE users ADD COLUMN otp_expiry DATETIME`);
    console.log("OTP Expiry column bound.");
  } catch(e) {
    if(e.code !== 'ER_DUP_FIELDNAME') console.error(e);
  }
  
  console.log("Database perfectly aligned.");
  process.exit(0);
}

run();
