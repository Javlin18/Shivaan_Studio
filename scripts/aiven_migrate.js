const fs = require('fs');
const mysql = require('mysql2/promise');

async function migrate() {
    console.log("Connecting to Aiven Cloud MySQL...");
    const conn = await mysql.createConnection({
        uri: "mysql://avnadmin:AVNS_CKgrl6j5gwPc0EJMI57@shivan-shivan.j.aivencloud.com:17505/defaultdb",
        ssl: { rejectUnauthorized: false },
        multipleStatements: true
    });
    
    console.log("Connected Successfully.");
    
    // Clear Database Request
    console.log("Clearing all existing tables on Remote Database...");
    const [rows] = await conn.query('SHOW TABLES');
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (let i = 0; i < rows.length; i++) {
        const tableName = Object.values(rows[i])[0];
        console.log(`Dropping table ${tableName}...`);
        await conn.query(`DROP TABLE IF EXISTS \`${tableName}\``);
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log("Database cleared.");
    
    console.log("Injecting Local Database into Aiven...");
    let sql = fs.readFileSync(__dirname + '/../shivaan_full_export.sql', 'utf8');
    
    try {
       await conn.query(sql);
       console.log("✅ Database deployment to Aiven Cloud 100% COMPLETE!");
    } catch(err) {
       console.error("Migration failed during SQL execution:", err);
    }
    
    await conn.end();
}

migrate().catch(e => {
   console.error("Migration Error:", e);
});
