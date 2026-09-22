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
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cart_items (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id VARCHAR(255) NOT NULL,
          product_id VARCHAR(255) NOT NULL,
          size VARCHAR(50) NOT NULL,
          quantity INT DEFAULT 1,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
          UNIQUE(user_id, product_id, size)
      )
    `);
    
    console.log("MySQL Cloud Cart schema formally established.");
  } catch(e) {
    console.error("Fatal Schema Matrix Error:", e);
  }
  process.exit(0);
}

run();
