const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.PGHOST || "localhost",
  port: Number(process.env.PGPORT),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
});

pool
  .connect()
  .then(() => console.log("DB Connected"))
  .catch((err) => console.error("DB Error:", err.message));

module.exports = pool;
