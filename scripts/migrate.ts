import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

const rawUrl = process.env.DATABASE_URL ? process.env.DATABASE_URL.split('?')[0] : '';
const pool = new Pool({
  connectionString: rawUrl,
  ssl: { rejectUnauthorized: false },
});

async function migrateData() {
  const sqlPath = path.join(process.cwd(), 'shivaan_full_export.sql');
  const sqlRaw = fs.readFileSync(sqlPath, 'utf8');

  // Strip all comments and schema creation blocks
  const sanitizedSql = sqlRaw.replace(/#.*$/gm, '').replace(/--.*$/gm, '');
  const blocks = sanitizedSql.split(';');
  let insertStatements = blocks
    .map(b => b.trim())
    .filter(b => b.toUpperCase().startsWith('INSERT INTO'));

  // Sort statements securely to respect strict relational mapping trees
  const tableRank = ['users', 'categories', 'products', 'promo_codes', 'cms_blocks', 'cms_navigation', 'product_variants', 'product_media', 'wishlists', 'orders', 'cart_items', 'order_items', 'referral_codes', 'returns', 'referrals', 'staff_roles', 'staff_users'];
  
  insertStatements = insertStatements.sort((a, b) => {
      const aMatch = a.match(/INSERT\s+INTO\s+`?([a-zA-Z0-9_]+)`?/i);
      const bMatch = b.match(/INSERT\s+INTO\s+`?([a-zA-Z0-9_]+)`?/i);
      const aTable = aMatch ? aMatch[1] : '';
      const bTable = bMatch ? bMatch[1] : '';
      const aRank = tableRank.indexOf(aTable) !== -1 ? tableRank.indexOf(aTable) : 99;
      const bRank = tableRank.indexOf(bTable) !== -1 ? tableRank.indexOf(bTable) : 99;
      return aRank - bRank;
  });

  console.log(`Found ${insertStatements.length} data blocks... Extracting and formatting to PostgreSQL standard.`);

  const tableSequencesToReset: Set<string> = new Set();

  for (const block of insertStatements) {
    // Determine target table for later sequence resynchronization
    const tableMatch = block.match(/INSERT\s+INTO\s+`?([a-zA-Z0-9_]+)`?/i);
    if (tableMatch && tableMatch[1]) {
      const tableName = tableMatch[1];
      // Only these tables structurally use SERIAL
      if (['product_variants', 'promo_codes', 'referrals', 'returns', 'wishlists', 'cart_items', 'order_items'].includes(tableName)) {
         tableSequencesToReset.add(tableName);
      }
    }

    // Convert MySQL dialect string syntax into PostgreSQL exact syntax
    let pgBlock = block
      .replace(/`/g, '"') // Map backticks to standard SQL quotes
      .replace(/\\'/g, "''") // Escaped single quote
      .replace(/\\"/g, '"'); // Unescape double quotes where they aren't needed inside standard strings

    // Force booleans where PG throws strict type casting checks
    if (pgBlock.includes('"is_active"') || pgBlock.includes('"is_archived"') || pgBlock.includes('"email_verified"')) {
       pgBlock = pgBlock.replace(/\b1\b(?=[^)]*\))/g, "true").replace(/\b0\b(?=[^)]*\))/g, "false"); 
    }

    // Attach native idempotency hooks
    pgBlock = pgBlock + " ON CONFLICT DO NOTHING";

    try {
      await pool.query(pgBlock);
    } catch (e: any) {
       console.error(`\n[PG REJECTION] Table: ${tableMatch?.[1] || 'Unknown'} -> ${e.message}`);
       if (['products', 'users'].includes(tableMatch?.[1] || '')) {
          console.error(`Query: ${pgBlock}`);
       }
    }
  }

  // Restore POSTGRESQL Auto Increment sequences that will be desynced by manual ID insertion!
  for (const table of Array.from(tableSequencesToReset)) {
     console.log(`Resyncing serialization metrics for ${table}...`);
     try {
       await pool.query(`SELECT setval(pg_get_serial_sequence('${table}', 'id'), coalesce(max(id),0) + 1, false) FROM ${table}`);
     } catch (e: any) {
       console.warn(`Could not natively sync sequence for ${table}:`, e.message);
     }
  }

  console.log("PostgreSQL Structural Migration fully completed!");
  process.exit(0);
}

migrateData();
