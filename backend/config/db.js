import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ethernastory',
  port: Number(process.env.DB_PORT) || 3306,
};

// Pastikan database ada sebelum membuat pool
export async function ensureDatabaseExists() {
  const safeDbName = DB_CONFIG.database.replace(/[^a-zA-Z0-9_]/g, '');
  const conn = await mysql.createConnection({
    host: DB_CONFIG.host,
    user: DB_CONFIG.user,
    password: DB_CONFIG.password,
    port: DB_CONFIG.port,
  });
  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await conn.end();
  }
}

export const pool = mysql.createPool({
  host: DB_CONFIG.host,
  user: DB_CONFIG.user,
  password: DB_CONFIG.password,
  database: DB_CONFIG.database,
  port: DB_CONFIG.port,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
});

export async function testDbConnection() {
  try {
    await ensureDatabaseExists();
    const connection = await pool.getConnection();
    connection.release();
    return { success: true, message: 'MySQL Connected' };
  } catch (error) {
    console.warn('⚠️ Gagal terhubung ke MySQL:', error.message);
    return { success: false, message: error.message };
  }
}
