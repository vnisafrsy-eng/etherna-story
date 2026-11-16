import { pool } from '../config/db.js';

export const StoryModel = {
  // Inisialisasi tabel jika belum ada
  async initTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS stories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        author VARCHAR(100) DEFAULT 'Anonim',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    await pool.query(query);
  },

  // Mendapatkan semua cerita
  async getAll() {
    const [rows] = await pool.query('SELECT * FROM stories ORDER BY created_at DESC');
    return rows;
  },

  // Mendapatkan cerita berdasarkan ID
  async getById(id) {
    const [rows] = await pool.query('SELECT * FROM stories WHERE id = ?', [id]);
    return rows[0];
  },

  // Menambahkan cerita baru
  async create({ title, content, author }) {
    const [result] = await pool.query(
      'INSERT INTO stories (title, content, author) VALUES (?, ?, ?)',
      [title, content, author || 'Anonim']
    );
    return { id: result.insertId, title, content, author };
  },

  // Memperbarui cerita
  async update(id, { title, content, author }) {
    await pool.query(
      'UPDATE stories SET title = ?, content = ?, author = ? WHERE id = ?',
      [title, content, author, id]
    );
    return this.getById(id);
  },

  // Menghapus cerita
  async delete(id) {
    const [result] = await pool.query('DELETE FROM stories WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};
