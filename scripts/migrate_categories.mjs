import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: parseInt(process.env.MYSQL_PORT || '8889'),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || 'root',
  database: process.env.MYSQL_DATABASE || 'shivaan',
});

async function run() {
  console.log("Connecting to core database...");
  try {
    console.log("Constructing Global Categories Matrix...");
    await pool.query(`
       CREATE TABLE IF NOT EXISTS categories (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL UNIQUE,
          slug VARCHAR(255) NOT NULL UNIQUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
       )
    `);

    console.log("Seeding Initial Requested Taxonomy...");
    const initialCategories = ['Suits', 'Blazers', 'Sherwani', 'Jodhpuri', 'Kurta Paizama', 'Shirts', 'Pants'];
    
    for (const cat of initialCategories) {
       const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
       await pool.query(`INSERT IGNORE INTO categories (name, slug) VALUES (?, ?)`, [cat, slug]);
    }
    
    console.log("✅ Category Engine Initialized & Seeded.");
  } catch(e) {
    console.error("Critical Exception in Topology Shift:", e);
  } finally {
    process.exit();
  }
}

run();
