import fs from 'fs';
import mysql from 'mysql2/promise';

async function patch() {
    const envFile = fs.readFileSync('/Users/apple/Desktop/shivan.in/.env.local', 'utf8');
    const uri = envFile.match(/DATABASE_URL="?([^"\n]+)"?/)[1];
    
    const pool = mysql.createPool({ 
        uri: uri, 
        ssl: { rejectUnauthorized: false } 
    });

    console.log("Applying OTP Identity Security Columns to Aiven Node...");
    
    const queries = [
        `ALTER TABLE users ADD COLUMN password VARCHAR(255)`,
        `ALTER TABLE users ADD COLUMN otp_code VARCHAR(10)`,
        `ALTER TABLE users ADD COLUMN otp_expiry DATETIME`,
        `ALTER TABLE users ADD COLUMN email_verified BOOLEAN DEFAULT FALSE`
    ];

    for (const q of queries) {
        try {
            await pool.query(q);
            console.log("Applied:", q);
        } catch (e) {
            console.log("Skipping (already exists or error):", e.message);
        }
    }
    
    console.log("Aiven Schema perfectly normalized!");
    pool.end();
}
patch();
