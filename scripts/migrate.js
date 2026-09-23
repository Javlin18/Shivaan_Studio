const fs = require('fs');
const mysql = require('mysql2/promise');

async function migrate() {
    console.log("Starting Migration to Aiven...");

    // Parse .env.local natively without dotenv
    const envFile = fs.readFileSync('/Users/apple/Desktop/shivan.in/.env.local', 'utf8');
    const match = envFile.match(/CLOUD_DB_URI="?([^"\n]+)"?/);
    const uri = match ? match[1] : null;

    if (!uri) {
        console.error("No CLOUD_DB_URI found in .env.local");
        process.exit(1);
    }

    try {
        const url = new URL(uri.replace(/^mysql:\/\//i, 'mysql://'));

        const connection = await mysql.createConnection({
            host: url.hostname,
            port: url.port ? parseInt(url.port) : 3306,
            user: url.username,
            password: url.password,
            database: url.pathname.replace('/', ''),
            ssl: { rejectUnauthorized: false },
            multipleStatements: true
        });

        console.log("Secure TLS Connection Established!");

        const schemaPath = '/Users/apple/Desktop/shivan.in/database/schema.sql';
        const schema = fs.readFileSync(schemaPath, 'utf8');

        console.log("Executing schema...");
        await connection.query(schema);

        console.log("Migration Complete! Tables successfully created.");

        await connection.end();
        process.exit(0);

    } catch (err) {
        console.error("FATAL MIGRATION ERROR:", err);
        process.exit(1);
    }
}

migrate();
