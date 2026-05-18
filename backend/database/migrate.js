require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const run = async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });

  console.log("Connected to MySQL");

  // ✅ Step 1: Create DB if not exists
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`);

  // ✅ Step 2: Use DB
  await conn.query(`USE \`${process.env.DB_NAME}\`;`);

  // ✅ Step 3: Run schema
  const schema = fs.readFileSync(
    path.join(__dirname, 'schema.sql'),
    'utf8'
  );

  await conn.query(schema);

  console.log('✅ Database schema applied');

  await conn.end();
};

run().catch((err) => {
  console.error('❌ Migration failed:', err.message);
  process.exit(1);
});