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
    // Purge existing media cleanly just in case
    await pool.query(`DELETE FROM product_media`);

    const values = [
      ['prod_02', '/assets/menswear-sherwani.jpg'],
      ['prod_02', '/assets/menswear.png'],
      ['prod_02', '/assets/menswear-bandhgala.jpg'],
      
      ['prod_03', '/assets/menswear-tuxedo.jpg'],
      ['prod_03', '/assets/menswear.png'],
      ['prod_03', '/assets/menswear-bandhgala.jpg'],
      
      ['prod_01', '/assets/menswear-sherwani.jpg'],
      ['prod_01', '/assets/menswear-tuxedo.jpg'],
      ['prod_01', '/assets/menswear.png']
    ];

    for (const [prodId, url] of values) {
      await pool.query(`INSERT INTO product_media (product_id, img_url) VALUES (?, ?)`, [prodId, url]);
    }
    
    console.log("MySQL Structural Gallery Seeding Completed Seamlessly.");
  } catch(e) {
    console.error("Gallery Sync Database Error:", e);
  }
  process.exit(0);
}

run();
