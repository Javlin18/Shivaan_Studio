import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: parseInt(process.env.MYSQL_PORT || '8889'),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || 'root',
  database: process.env.MYSQL_DATABASE || 'shivaan',
});

async function run() {
  console.log("Connecting to MySQL Cluster...");
  try {
    // 1. Create Layout Blocks Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cms_blocks (
        id VARCHAR(64) PRIMARY KEY,
        type ENUM('ANNOUNCEMENT', 'HERO_VIDEO', 'COUNTDOWN', 'GRID', 'TEXT') NOT NULL,
        title VARCHAR(255) NOT NULL,
        payload JSON NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        sort_order INT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log("✅ cms_blocks table authenticated");

    // 2. Create Navigation Arrays Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cms_navigation (
        id VARCHAR(64) PRIMARY KEY,
        label VARCHAR(255) NOT NULL,
        url VARCHAR(512) NOT NULL,
        position ENUM('HEADER', 'FOOTER') NOT NULL,
        sort_order INT NOT NULL,
        is_active BOOLEAN DEFAULT TRUE
      )
    `);
    console.log("✅ cms_navigation table authenticated");

    // 3. Clear existing seeds to prevent duplicates on rerun
    await pool.query(`DELETE FROM cms_blocks`);
    await pool.query(`DELETE FROM cms_navigation`);

    // 4. Seed Root Layout Blocks
    const blocks = [
       { id: 'blk_1', type: 'ANNOUNCEMENT', title: 'Announcement Bar', payload: JSON.stringify({ text: "Free shipping on all bespoke suiting within India" }), is_active: true, sort_order: 10 },
       { id: 'blk_2', type: 'HERO_VIDEO', title: 'Hero Banner Array', payload: JSON.stringify({ slides: 3, video_active: true }), is_active: true, sort_order: 20 },
       { id: 'blk_3', type: 'COUNTDOWN', title: 'Flash Sale Countdown Timer', payload: JSON.stringify({ countdown_ms: 51730000, linked_collection: "Spring-26" }), is_active: true, sort_order: 30 },
       { id: 'blk_4', type: 'GRID', title: 'New Arrivals Grid', payload: JSON.stringify({ columns: 4 }), is_active: false, sort_order: 40 },
    ];

    for (const b of blocks) {
       await pool.query(`INSERT INTO cms_blocks (id, type, title, payload, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?)`, [b.id, b.type, b.title, b.payload, b.is_active, b.sort_order]);
    }
    console.log("✅ cms_blocks initial seed injected");

    // 5. Seed Root Navigation
    const navs = [
       { id: 'nav_1', label: 'BESPOKE SUITS', url: '/catalog?category=Bespoke', position: 'HEADER', sort_order: 10, is_active: true },
       { id: 'nav_2', label: 'SHERWANIS', url: '/catalog?category=Sherwani', position: 'HEADER', sort_order: 20, is_active: true },
       { id: 'nav_3', label: 'TUXEDOS', url: '/catalog?category=Tuxedo', position: 'HEADER', sort_order: 30, is_active: true },
       { id: 'nav_4', label: 'BANDHGALAS', url: '/catalog?category=Bandhgala', position: 'HEADER', sort_order: 40, is_active: true },
    ];

    for (const n of navs) {
       await pool.query(`INSERT INTO cms_navigation (id, label, url, position, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)`, [n.id, n.label, n.url, n.position, n.sort_order, n.is_active]);
    }
    console.log("✅ cms_navigation initial seed injected");

    console.log("Migration Sequence Fully Optimized.");

  } catch(e) {
    console.error("Migration Aborted:", e);
  } finally {
    process.exit();
  }
}

run();
