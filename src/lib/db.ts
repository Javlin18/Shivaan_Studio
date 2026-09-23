import mysql from 'mysql2/promise';

// MAMP MySQL defaults: localhost:8889 or 3306, user 'root', pass 'root'.
// Automatically enforce SSL tunneling if routing to a cloud provider
const isCloudHost = process.env.MYSQL_HOST && process.env.MYSQL_HOST.includes('aivencloud');

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: parseInt(process.env.MYSQL_PORT || '8889'),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || 'root',
  database: process.env.MYSQL_DATABASE || 'shivaan',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: isCloudHost ? { rejectUnauthorized: false } : undefined
});

export async function query(sql: string, values: any[] = []) {
  try {
    const [results] = await pool.query(sql, values);
    return results;
  } catch (error) {
    console.error(`[MySQL ERROR]`, error);
    throw error;
  }
}

export default pool;
