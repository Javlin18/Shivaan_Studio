import mysql from 'mysql2/promise';

// Securely pivot from MAMP local testing to Aiven Cloud integration
const pool = process.env.DATABASE_URL 
  ? mysql.createPool(process.env.DATABASE_URL)
  : mysql.createPool({
      host: process.env.MYSQL_HOST || '127.0.0.1',
      port: parseInt(process.env.MYSQL_PORT || '8889'), // MAMP native port
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || 'root',
      database: process.env.MYSQL_DATABASE || 'shivaan',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

export async function query(sql: string, values: any[] = []): Promise<any[]> {
  try {
    const [results] = await pool.query(sql, values);
    return results as any[];
  } catch (error: any) {
    if (error.code !== 'ER_DUP_FIELDNAME') {
       console.error(`[MySQL ERROR]`, error);
    }
    throw error;
  }
}

// Ensure the foundational schemas exist before operations fail locally or sequentially
export async function initializeDatabase() {
  try {
    console.log("Validating Matrix Architecture...");
    
    // Core Identity Schema
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255),
        email VARCHAR(255) UNIQUE NOT NULL,
        otp_code VARCHAR(10),
        otp_expiry DATETIME,
        email_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Core Commerce Schema
    await query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(255),
        total_amount DECIMAL(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'Pending Payment',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Core Catalog Schema
    await query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(255) PRIMARY KEY,
        sku VARCHAR(100) UNIQUE NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        price VARCHAR(100),
        base_img VARCHAR(512),
        category VARCHAR(100),
        tags JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Core Inventory/Variant Schema
    await query(`
      CREATE TABLE IF NOT EXISTS product_variants (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id VARCHAR(255),
        size VARCHAR(20),
        stock INT DEFAULT 0,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);
    
    // Seamlessly patch legacy tables precisely without disrupting live transaction data 
    try {
      await query(`ALTER TABLE orders ADD COLUMN razorpay_id VARCHAR(255)`);
    } catch (e: any) {
      if (e.code !== 'ER_DUP_FIELDNAME') console.warn("Minor Table Patch Warning [rzp_id]:", e.message);
    }

    try {
      await query(`ALTER TABLE orders ADD COLUMN referral_code VARCHAR(50)`);
    } catch (e: any) {
      if (e.code !== 'ER_DUP_FIELDNAME') console.warn("Minor Table Patch Warning [ref_code]:", e.message);
    }
    
    // Core Marketing & Attribution Schema
    await query(`
      CREATE TABLE IF NOT EXISTS referral_codes (
        code VARCHAR(50) PRIMARY KEY,
        owner_id VARCHAR(255) NULL,
        usage_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
  } catch (error) {
    console.error("Framework Initialization Exception:", error);
  }
}

export default pool;
