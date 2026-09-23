import mysql from 'mysql2/promise';

let dbConfig: any = {
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

if (process.env.DATABASE_URL) {
  const parsed = new URL(process.env.DATABASE_URL);
  dbConfig.host = parsed.hostname;
  dbConfig.port = parsed.port ? parseInt(parsed.port) : 3306;
  dbConfig.user = parsed.username;
  dbConfig.password = parsed.password;
  dbConfig.database = parsed.pathname.replace('/', '');
  // Always enforce Vercel-friendly loose SSL for cloud URIs
  dbConfig.ssl = { rejectUnauthorized: false };
} else {
  dbConfig.host = process.env.MYSQL_HOST || '127.0.0.1';
  dbConfig.port = parseInt(process.env.MYSQL_PORT || '8889'); 
  dbConfig.user = process.env.MYSQL_USER || 'root';
  dbConfig.password = process.env.MYSQL_PASSWORD || 'root';
  dbConfig.database = process.env.MYSQL_DATABASE || 'shivaan';
  dbConfig.ssl = process.env.MYSQL_HOST ? { rejectUnauthorized: false } : undefined;
}

const pool = mysql.createPool(dbConfig);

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
