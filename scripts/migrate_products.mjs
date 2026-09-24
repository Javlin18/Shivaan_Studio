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
    console.log("Altering Products matrix natively...");
    // Since we can't easily rely on IF NOT EXISTS for columns in native raw queries, 
    // we use a try/catch specifically for the alter failure (in case it already ran).
    try {
        await pool.query(`ALTER TABLE products ADD COLUMN sku VARCHAR(100) UNIQUE AFTER id`);
        console.log("✅ Attached `sku` block to products");
    } catch(e) { console.log("SKU Column exists physically or blocked:", e.message); }

    try {
        await pool.query(`ALTER TABLE products ADD COLUMN tags JSON AFTER category`);
        console.log("✅ Attached `tags` block to products");
    } catch(e) { console.log("Tags Column exists physically or blocked:", e.message); }

    console.log("Validating Legacy Nodes...");
    await pool.query(`UPDATE products SET tags = '[]' WHERE tags IS NULL`);
    
    // Auto-generate generic SKUs for legacy nodes to ensure DB integrity
    const [rows] = await pool.query('SELECT id, category FROM products WHERE sku IS NULL');
    for(const r of rows) {
       const catTrim = (r.category || 'NA').substring(0, 3).toUpperCase();
       const rSku = 'SHV-' + catTrim + '-' + Math.floor(1000 + Math.random() * 9000);
       await pool.query('UPDATE products SET sku = ? WHERE id = ?', [rSku, r.id]);
    }
    console.log("✅ Legacy node SKUs instantiated linearly");

    console.log("Database Topology Mutated Completely.");
  } catch(e) {
    console.error("Critical Exception in Topology Shift:", e);
  } finally {
    process.exit();
  }
}

run();
