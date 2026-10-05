import { Pool } from 'pg';

// Securely pivot to Aiven Postgres Cloud architecture
// Parse away string-appended ssl modes since pg overrides manual SSL blocks if URL params exist
const rawUrl = process.env.DATABASE_URL ? process.env.DATABASE_URL.split('?')[0] : '';
const isLocal = rawUrl.includes('localhost') || rawUrl.includes('127.0.0.1');

let pool: Pool;

if (process.env.NODE_ENV !== 'production') {
  if (!(globalThis as any)._pgPool) {
    (globalThis as any)._pgPool = new Pool({
      connectionString: rawUrl,
      ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } }),
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
  }
  pool = (globalThis as any)._pgPool;
} else {
  pool = new Pool({
    connectionString: rawUrl,
    ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } }),
    max: 15,
  });
}

export async function query(sql: string, values: any[] = []): Promise<any[]> {
  try {
    // Transparently adapt all legacy MySQL '?' syntax directly into PostgreSQL '$1', '$2' structural arrays dynamically
    let idx = 1;
    const pgSql = sql.replace(/\?/g, () => `$${idx++}`);
    
    const { rows } = await pool.query(pgSql, values);
    return rows;
  } catch (error: any) {
    if (error.code !== '42701') { // 42701 is duplicate column in Postgres (like ER_DUP_FIELDNAME)
       console.error(`[Postgres ERROR]`, error);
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
        image TEXT,
        phone VARCHAR(50),
        address TEXT,
        password VARCHAR(255),
        otp_code VARCHAR(10),
        otp_expiry TIMESTAMP,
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
        razorpay_id VARCHAR(255),
        referral_code VARCHAR(50),
        shipping_address JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Custom Hierarchy
    await query(`
      CREATE TABLE IF NOT EXISTS categories (
        id VARCHAR(255) PRIMARY KEY,
        parent_id VARCHAR(255) NULL,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        size_chart_template_id VARCHAR(255),
        sort_order INT DEFAULT 0,
        FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
      )
    `);

    // Core Catalog Schema
    await query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(255) PRIMARY KEY,
        sku VARCHAR(100) UNIQUE NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        price VARCHAR(100),
        base_img VARCHAR(512),
        category VARCHAR(100),
        tags JSON,
        is_archived BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Core Inventory/Variant Schema
    await query(`
      CREATE TABLE IF NOT EXISTS product_variants (
        id SERIAL PRIMARY KEY,
        product_id VARCHAR(255),
        size VARCHAR(20),
        stock INT DEFAULT 0,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS product_media (
        id SERIAL PRIMARY KEY,
        product_id VARCHAR(255),
        img_url VARCHAR(255),
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS cms_blocks (
        id VARCHAR(64) PRIMARY KEY,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        payload JSON NOT NULL,
        is_active BOOLEAN DEFAULT true,
        sort_order INT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS cms_navigation (
        id VARCHAR(64) PRIMARY KEY,
        label VARCHAR(255) NOT NULL,
        url VARCHAR(512) NOT NULL,
        position VARCHAR(50) NOT NULL,
        sort_order INT NOT NULL,
        is_active BOOLEAN DEFAULT true
      )
    `);

    // Marketing Matrix
    await query(`
      CREATE TABLE IF NOT EXISTS promo_codes (
        id SERIAL PRIMARY KEY,
        code VARCHAR(50) UNIQUE NOT NULL,
        discount_percentage INT NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Referral Nodes Tracking
    await query(`
      CREATE TABLE IF NOT EXISTS referral_codes (
        code VARCHAR(50) PRIMARY KEY,
        owner_id VARCHAR(255) NULL,
        usage_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Legacy Analytics Reference Nodes
    await query(`
      CREATE TABLE IF NOT EXISTS referrals (
        id SERIAL PRIMARY KEY,
        referrer_email VARCHAR(255) NOT NULL,
        referred_email VARCHAR(255) NOT NULL,
        status VARCHAR(50) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS returns (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        order_id VARCHAR(255) NOT NULL,
        reason TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'Reviewing Request',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      )
    `);

    // Wishlist Structure (Protected by strict Postgres Unique Matrix constraints)
    await query(`
      CREATE TABLE IF NOT EXISTS wishlists (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        product_id VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (user_id, product_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

    // Cart Architecture
    await query(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        product_id VARCHAR(255) NOT NULL,
        size VARCHAR(20) NOT NULL,
        quantity INT DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

    // Order Items Detail Matrix
    await query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id VARCHAR(255) NOT NULL,
        product_id VARCHAR(255) NOT NULL,
        size VARCHAR(20) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

  } catch (error) {
    console.error("Framework Initialization Exception:", error);
  }
}

export default pool;
