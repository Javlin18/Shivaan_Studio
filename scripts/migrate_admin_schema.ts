import pool from '../src/lib/db';

async function migrateAdminSchema() {
  console.log("🚀 Initiating Enterprise Schema Migration...");

  try {
    // 1. PRODUCTS TABLE
    console.log("Migrating 'products'...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(255) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        fit_notes TEXT,
        fabric_care TEXT,
        base_price DECIMAL(10, 2),
        compare_at_price DECIMAL(10, 2),
        cost_price DECIMAL(10, 2),
        status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
        meta_title VARCHAR(255),
        meta_description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // 2. PRODUCT VARIANTS TABLE
    console.log("Migrating 'product_variants'...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS product_variants (
        id VARCHAR(255) PRIMARY KEY,
        product_id VARCHAR(255) NOT NULL,
        sku VARCHAR(255) UNIQUE NOT NULL,
        barcode VARCHAR(255),
        size VARCHAR(50),
        color VARCHAR(50),
        fit VARCHAR(50),
        price DECIMAL(10, 2),
        stock INT DEFAULT 0,
        low_stock_threshold INT DEFAULT 5,
        reserved_stock INT DEFAULT 0,
        expected_restock DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

    // 3. PRODUCT MEDIA TABLE
    console.log("Migrating 'product_media'...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS product_media (
        id VARCHAR(255) PRIMARY KEY,
        product_id VARCHAR(255) NOT NULL,
        url VARCHAR(500) NOT NULL,
        media_type ENUM('image', 'video') DEFAULT 'image',
        sort_order INT DEFAULT 0,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

    // 4. CATEGORIES TABLE
    console.log("Migrating 'categories'...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id VARCHAR(255) PRIMARY KEY,
        parent_id VARCHAR(255) NULL,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        size_chart_template_id VARCHAR(255) NULL,
        sort_order INT DEFAULT 0,
        FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
      )
    `);

    // 5. COLLECTIONS / DROPS TABLE
    console.log("Migrating 'collections'...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS collections (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        launch_date DATETIME,
        end_date DATETIME,
        status ENUM('active', 'inactive', 'scheduled') DEFAULT 'active'
      )
    `);

    // 6. ORDERS TABLE
    console.log("Migrating 'orders'...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(255),
        status ENUM('placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'rto') DEFAULT 'placed',
        subtotal DECIMAL(10,2) NOT NULL,
        tax DECIMAL(10,2) DEFAULT 0,
        shipping_fee DECIMAL(10,2) DEFAULT 0,
        total DECIMAL(10,2) NOT NULL,
        payment_status ENUM('unpaid', 'partially_paid', 'paid', 'refunded') DEFAULT 'unpaid',
        payment_method VARCHAR(100),
        gateway_order_id VARCHAR(255),
        cod_verified BOOLEAN DEFAULT false,
        shipping_address JSON,
        tracking_number VARCHAR(255),
        courier_partner VARCHAR(255),
        staff_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 7. ORDER ITEMS TABLE
    console.log("Migrating 'order_items'...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id VARCHAR(255) PRIMARY KEY,
        order_id VARCHAR(255) NOT NULL,
        variant_id VARCHAR(255),
        product_name VARCHAR(255),
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      )
    `);

    // 8. RETURNS QUEUE
    console.log("Migrating 'returns'...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS return_requests (
        id VARCHAR(255) PRIMARY KEY,
        order_id VARCHAR(255) NOT NULL,
        variant_id VARCHAR(255) NOT NULL,
        reason ENUM('wrong_size', 'damaged', 'not_as_described', 'other'),
        status ENUM('requested', 'approved', 'rejected', 'received', 'qc_failed', 'refunded', 'exchanged') DEFAULT 'requested',
        resolution ENUM('refund', 'store_credit', 'exchange'),
        admin_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      )
    `);

    // 9. STAFF & ROLES (RBAC)
    console.log("Migrating 'staff_roles' && 'staff_users'...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS staff_roles (
        id VARCHAR(255) PRIMARY KEY,
        role_name VARCHAR(100) UNIQUE NOT NULL,
        permissions JSON
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS staff_users (
        id VARCHAR(255) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role_id VARCHAR(255),
        name VARCHAR(255),
        status ENUM('active', 'suspended') DEFAULT 'active',
        FOREIGN KEY (role_id) REFERENCES staff_roles(id) ON DELETE SET NULL
      )
    `);

    // 10. MARKETING & PROMOTIONS
    console.log("Migrating 'promotions'...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS promotions (
        id VARCHAR(255) PRIMARY KEY,
        code VARCHAR(50) UNIQUE NOT NULL,
        discount_type ENUM('percentage', 'fixed', 'free_shipping') NOT NULL,
        discount_value DECIMAL(10,2) NOT NULL,
        min_cart_value DECIMAL(10,2) DEFAULT 0,
        usage_limit INT DEFAULT NULL,
        times_used INT DEFAULT 0,
        start_date DATETIME,
        expiry_date DATETIME,
        is_active BOOLEAN DEFAULT true
      )
    `);

    console.log("✅ Enterprise Admin Schema Migration Completed Successfully!");
  } catch (error) {
    console.error("❌ Schema Migration failed:", error);
  } finally {
    process.exit(0);
  }
}

migrateAdminSchema();
