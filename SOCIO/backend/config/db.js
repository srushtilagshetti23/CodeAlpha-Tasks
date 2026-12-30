
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

// Check database and users table
pool.query(`
    SELECT
        current_database(),
        current_schema(),
        to_regclass('public.users') AS users_table
`)
.then(result => {
    console.log("Backend database:", result.rows[0]);
})
.catch(err => {
    console.error("Database check failed:", err.message);
});

// Check PostgreSQL connection
pool.connect()
    .then(client => {
        console.log("PostgreSQL connected successfully!");
        client.release();
    })
    .catch(err => {
        console.error("Database connection failed:", err.message);
    });

module.exports = pool;
