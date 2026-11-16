import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Create MySQL connection pool
export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'etherna_story_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Function to test database connectivity
export async function testDbConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database MySQL terhubung dengan sukses!');
    connection.release();
    return { success: true, message: 'MySQL Connected' };
  } catch (error) {
    console.warn('⚠️ Gagal terhubung ke MySQL:', error.message);
    return { success: false, message: error.message };
  }
}
