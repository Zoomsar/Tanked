import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

// fix type error
const databasePort = process.env.DB_PORT
    ? Number(process.env.DB_PORT)
    : undefined;

const pool = new Pool({
    host: process.env.DB_HOST,
    port: databasePort,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

pool.on("connect", () => {
    console.log("Connected to the database");
});

pool.on("error", (err) => {
    console.error("Error connecting to the database", err);
});

export default pool;
