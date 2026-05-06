const pool = require("./db");
const fs = require("fs");
const path = require("path");

const initDb = async () => {
  try {
    console.log("Initializing database tables...");
    const schemaPath = path.join(__dirname, "../../database/schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    
    const queries = schemaSql
      .split(";")
      .map(q => q.trim())
      .filter(q => q.length > 0);

    // 1. Ensure auth_users exists first
    await pool.query(`CREATE TABLE IF NOT EXISTS auth_users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    // 2. Run migrations (ALTER TABLE) to ensure columns exist
    const migrations = [
      { table: "users", column: "auth_user_id", type: "INTEGER REFERENCES auth_users(id) ON DELETE CASCADE" },
      { table: "users", column: "created_by", type: "INTEGER REFERENCES auth_users(id) ON DELETE SET NULL" },
      { table: "groups", column: "owner_id", type: "INTEGER REFERENCES auth_users(id) ON DELETE SET NULL" },
      { table: "tasks", column: "created_by", type: "INTEGER REFERENCES auth_users(id) ON DELETE SET NULL" },
      { table: "tasks", column: "group_id", type: "INTEGER REFERENCES groups(id) ON DELETE SET NULL" },
    ];

    for (const m of migrations) {
      try {
        await pool.query(`ALTER TABLE ${m.table} ADD COLUMN IF NOT EXISTS ${m.column} ${m.type}`);
      } catch (e) {
        // Ignore
      }
    }

    // 3. Run the rest of the schema queries
    for (let query of queries) {
      try {
        // Skip queries that we already handled or that might conflict
        if (query.toUpperCase().includes("CREATE TABLE IF NOT EXISTS AUTH_USERS")) continue;
        await pool.query(query);
      } catch (err) {
        // Log but don't stop (useful for duplicate seed data errors)
        if (!err.message.includes("already exists")) {
          console.log(`Note: Query skipped - ${err.message.split('\n')[0]}`);
        }
      }
    }
    
    console.log("Database tables initialized and migrated successfully.");
  } catch (err) {
    console.error("Failed to initialize database:", err.message);
  }
};

module.exports = initDb;
