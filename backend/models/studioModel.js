import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, ensureDatabaseExists } from '../config/db.js';
import { hashPassword } from '../utils/security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_PHOTOS_FILE = path.resolve(__dirname, '../data/site-photos.json');
const PORTFOLIO_FILE = path.resolve(__dirname, '../data/portfolio.json');
const FG_UNAVAILABLE_FILE = path.resolve(__dirname, '../data/fg-unavailable.json');

export const DEFAULT_PORTFOLIO = [
  {
    id: 'pf-1',
    title: 'Potret Wisuda Outdoor Kampus',
    category: 'Wisuda',
    image: '/images/hero-graduation.jpg',
    caption: 'Sesi sore dengan pencahayaan alami di area taman kampus.',
    createdBy: 'Etherna Story Studio',
  },
  {
    id: 'pf-2',
    title: 'Momen Kelulusan Bersama Keluarga',
    category: 'Wisuda',
    image: '/images/paket-wisuda.jpg',
    caption: 'Potret formal & hangat setelah upacara kelulusan.',
    createdBy: 'Etherna Story Studio',
  },
  {
    id: 'pf-3',
    title: 'Selebrasi Usai Sidang Skripsi',
    category: 'Sidang Skripsi',
    image: '/images/paket-sidang.jpg',
    caption: 'Dokumentasi candid bersama sahabat dan selempang kelulusan.',
    createdBy: 'Etherna Story Studio',
  },
];

export const DEFAULT_PACKAGES = [
  {
    id: 'wisuda',
    name: 'Paket Wisuda (Sendiri)',
    badge: 'Signature • Prestige • Personal',
    pricePerHour: 350000,
    pricingMode: 'fixed',
    variants: ['Signature', 'Prestige', 'Personal'],
    image: '/images/paket-wisuda.jpg',
    shortDesc:
      'Sesi foto wisuda personal dengan pilihan konsep Signature, Prestige, atau Personal.',
    facilities: [
      'Tersedia pilihan paket: Signature, Prestige, atau Personal',
      'Semua file foto resolusi penuh dikirim lewat Google Drive',
      'File edit pilihan terbaik per jam pemotretan',
      'Bebas bawa toga, selempang, buket bunga, dan properti wisuda',
    ],
  },
  {
    id: 'sidang',
    name: 'Paket Sidang Skripsi (Sendiri)',
    badge: 'Hasil Foto Saja',
    pricePerHour: 350000,
    pricingMode: 'fixed',
    variants: [],
    image: '/images/paket-sidang.jpg',
    shortDesc:
      'Dokumentasi momen selesai sidang skripsi untuk 1 orang (hanya mendapatkan hasil foto saja).',
    facilities: [
      'Hanya mendapatkan hasil foto saja (tanpa file edit & tanpa kolase)',
      'Semua file foto resolusi penuh dikirim lewat Google Drive',
      'Sesi foto di koridor, ruang tunggu, atau taman kampus',
    ],
  },
  {
    id: 'grup-wisuda',
    name: 'Paket Grup Wisuda',
    badge: 'Grup 1–12 Orang',
    pricePerHour: 150000,
    pricingMode: 'per_person',
    variants: [],
    image: '/images/hero-graduation.jpg',
    shortDesc:
      'Foto wisuda bareng sahabat atau satu jurusan (hitung per orang per jam).',
    facilities: [
      '1–5 orang: Rp 150.000 / orang / jam',
      '6–12 orang: Rp 120.000 / orang / jam',
      'Include: File edit pilihan terbaik',
      'Include: Kolase feed IG siap unggah',
    ],
  },
  {
    id: 'grup-sidang',
    name: 'Paket Grup Sidang',
    badge: 'Grup 1–12 Orang',
    pricePerHour: 150000,
    pricingMode: 'per_person',
    variants: [],
    image: '/images/paket-sidang.jpg',
    shortDesc:
      'Rayakan momen kelulusan sidang bersama teman sekelompok (hitung per orang per jam).',
    facilities: [
      '1–5 orang: Rp 150.000 / orang / jam',
      '6–12 orang: Rp 120.000 / orang / jam',
      'Include: File edit pilihan terbaik',
      'Include: Kolase feed IG siap unggah',
    ],
  },
];

export const DEFAULT_SITE_PHOTOS = {
  heroImage: '/images/hero-graduation.jpg',
  heroCaption: 'Etherna Story • Wisuda & Sidang Skripsi',
  brandTitle: 'Etherna Story',
  brandDescription:
    'Jasa fotografi khusus momen wisuda dan sidang skripsi. Jadwal jelas, harga transparan, dan hasil foto langsung dikirim rapi.',
  address: 'Area Kampus & Sekitarnya',
  scheduleTitle: 'Jam Operasional',
  scheduleHours: 'Setiap Hari • 08.00 – 24.00 WIB',
  scheduleNote:
    'Tersedia 16 pilihan jam foto per hari. Kamu bisa pesan 1 jam atau gabungkan beberapa jam sekaligus.',
  whatsappUrl: 'https://wa.me',
  instagramUrl: 'https://instagram.com',
  footerNote: 'Paket Sendiri & Grup • Tanpa biaya tambahan tersembunyi',
};

function dbRoleToUi(dbRole) {
  const r = String(dbRole || '').toLowerCase();
  if (r === 'admin') return 'Admin';
  if (r === 'photographer' || r === 'fotografer') return 'Fotografer';
  return 'Pelanggan';
}

function uiRoleToDb(uiRole) {
  const r = String(uiRole || '').toLowerCase();
  if (r === 'admin' || r === 'admin & fotografer') return 'admin';
  if (r === 'fotografer' || r === 'photographer') return 'photographer';
  return 'customer';
}

export function slotIdToTimes(slotId) {
  const startHour = 7 + Number(slotId); // slot 1 = 08:00, slot 16 = 23:00
  const endHour = startHour + 1;
  const pad = (h) => String(h).padStart(2, '0');
  return {
    startTime: `${pad(startHour)}:00:00`,
    endTime: endHour === 24 ? '23:59:59' : `${pad(endHour)}:00:00`,
  };
}

export function startTimeToSlotId(startTime) {
  const hour = Number(String(startTime || '08:00:00').slice(0, 2));
  return hour - 7;
}

function sanitizeUserRow(row) {
  if (!row) return null;
  return {
    id: String(row.user_id),
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    role: dbRoleToUi(row.role),
    avatar: row.avatar || '',
  };
}

function parseJsonField(val, fallback) {
  if (Array.isArray(val) || (val && typeof val === 'object')) return val;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function mapServiceRow(row) {
  const slug =
    row.slug ||
    (String(row.service_name || '').toLowerCase().includes('sidang')
      ? 'sidang'
      : 'wisuda');
  const def = DEFAULT_PACKAGES.find((p) => p.id === slug) || DEFAULT_PACKAGES[0];
  return {
    id: slug,
    serviceId: Number(row.service_id),
    name: row.service_name,
    badge: row.badge || def.badge,
    pricePerHour: Math.round(Number(row.price_per_hour) || def.pricePerHour || 350000),
    pricingMode: def.pricingMode || 'fixed',
    variants: def.variants || [],
    image: row.image || def.image,
    shortDesc: row.description || def.shortDesc,
    facilities: parseJsonField(row.facilities, def.facilities),
  };
}

function formatPaidAtLabel(dtStr) {
  if (!dtStr) return '';
  const dt = new Date(dtStr.replace(' ', 'T'));
  if (Number.isNaN(dt.getTime())) return String(dtStr);
  return (
    dt.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }) +
    ', ' +
    dt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) +
    ' WIB'
  );
}

async function ensureColumn(tableName, columnName, columnDef) {
  const [cols] = await pool.query(
    `SHOW COLUMNS FROM \`${tableName}\` LIKE ?`,
    [columnName]
  );
  if (cols.length === 0) {
    await pool.query(
      `ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` ${columnDef}`
    );
  }
}

async function ensureUniqueIndex(tableName, indexName, columnsSql) {
  const [idx] = await pool.query(
    `SHOW INDEX FROM \`${tableName}\` WHERE Key_name = ?`,
    [indexName]
  );
  if (idx.length === 0) {
    await pool.query(
      `ALTER TABLE \`${tableName}\` ADD UNIQUE KEY \`${indexName}\` (${columnsSql})`
    );
  }
}

export const StudioModel = {
  async initAll() {
    await ensureDatabaseExists();

    // Pastikan 8 tabel ERD utama ada (mengikuti skema ERD asli proyek)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        user_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(20) DEFAULT NULL,
        role ENUM('customer','admin','photographer') NOT NULL DEFAULT 'customer',
        avatar LONGTEXT NULL,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS photographers (
        photographer_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL UNIQUE,
        photographer_name VARCHAR(255) NOT NULL,
        phone VARCHAR(20) DEFAULT NULL,
        status ENUM('active','inactive') NOT NULL DEFAULT 'active',
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_photographers_user FOREIGN KEY (user_id)
          REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        service_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(40) NULL UNIQUE,
        service_name VARCHAR(255) NOT NULL,
        badge VARCHAR(80) NULL,
        description TEXT NULL,
        price_per_hour DECIMAL(12,2) NOT NULL DEFAULT 350000.00,
        image LONGTEXT NULL,
        facilities JSON NULL,
        status ENUM('active','inactive') NOT NULL DEFAULT 'active',
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS schedules (
        schedule_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        photographer_id INT DEFAULT NULL,
        schedule_date DATE NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL,
        status ENUM('available','booked','unavailable') NOT NULL DEFAULT 'available',
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_schedules_photographer FOREIGN KEY (photographer_id)
          REFERENCES photographers(photographer_id) ON DELETE SET NULL ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        booking_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        booking_code VARCHAR(50) NOT NULL UNIQUE,
        user_id INT NOT NULL,
        service_id INT NOT NULL,
        event_type ENUM('graduation','sidang') NOT NULL,
        booking_date DATE NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL,
        duration INT NOT NULL DEFAULT 1,
        price_per_hour DECIMAL(12,2) NOT NULL,
        total_price DECIMAL(12,2) NOT NULL,
        booking_status ENUM('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
        notes TEXT NULL,
        drive_link TEXT NULL,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_bookings_user FOREIGN KEY (user_id)
          REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT fk_bookings_service FOREIGN KEY (service_id)
          REFERENCES services(service_id) ON DELETE RESTRICT ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS booking_schedules (
        booking_schedule_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        booking_id INT NOT NULL,
        schedule_id INT NOT NULL,
        UNIQUE KEY uq_schedule_booking (schedule_id, booking_id),
        CONSTRAINT fk_bs_booking FOREIGN KEY (booking_id)
          REFERENCES bookings(booking_id) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT fk_bs_schedule FOREIGN KEY (schedule_id)
          REFERENCES schedules(schedule_id) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS payments (
        payment_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        booking_id INT NOT NULL,
        order_id VARCHAR(100) NOT NULL UNIQUE,
        payment_method VARCHAR(50) DEFAULT NULL,
        amount DECIMAL(12,2) NOT NULL,
        transaction_status VARCHAR(50) NOT NULL DEFAULT 'pending',
        snap_token VARCHAR(255) NULL,
        redirect_url TEXT NULL,
        paid_at DATETIME DEFAULT NULL,
        expired_at DATETIME DEFAULT NULL,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id)
          REFERENCES bookings(booking_id) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        transaction_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        payment_id INT DEFAULT NULL,
        booking_id INT NOT NULL,
        transaction_type VARCHAR(50) NOT NULL DEFAULT 'inflow',
        amount DECIMAL(12,2) NOT NULL,
        transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        description TEXT NULL,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_transactions_booking FOREIGN KEY (booking_id)
          REFERENCES bookings(booking_id) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT fk_transactions_payment FOREIGN KEY (payment_id)
          REFERENCES payments(payment_id) ON DELETE SET NULL ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Pastikan kolom pelengkap UI tersedia pada tabel ERD asli tanpa merusak kolom asli
    await ensureColumn('users', 'avatar', 'LONGTEXT NULL');
    await ensureColumn('services', 'slug', 'VARCHAR(40) NULL UNIQUE');
    await ensureColumn('services', 'badge', 'VARCHAR(80) NULL');
    await ensureColumn('services', 'image', 'LONGTEXT NULL');
    await ensureColumn('services', 'facilities', 'JSON NULL');
    await ensureColumn('bookings', 'drive_link', 'TEXT NULL');
    await ensureColumn('bookings', 'photographer_id', 'INT NULL');
    await ensureColumn('payments', 'snap_token', 'VARCHAR(255) NULL');
    await ensureColumn('payments', 'redirect_url', 'TEXT NULL');
    await ensureUniqueIndex('schedules', 'uq_schedule_date_start', '`schedule_date`, `start_time`');

    // Tidak ada seeding akun dummy: akun dikelola langsung melalui database / pendaftaran pengguna

    // Pastikan semua paket default tersedia dan sinkron di tabel services
    for (const pkg of DEFAULT_PACKAGES) {
      await pool.query(
        `INSERT INTO services
         (slug, service_name, badge, description, price_per_hour, image, facilities, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
         ON DUPLICATE KEY UPDATE
           service_name = VALUES(service_name),
           badge = VALUES(badge),
           description = VALUES(description),
           facilities = VALUES(facilities),
           status = 'active'`,
        [
          pkg.id,
          pkg.name,
          pkg.badge,
          pkg.shortDesc,
          pkg.pricePerHour,
          pkg.image,
          JSON.stringify(pkg.facilities),
        ]
      );
    }
  },

  // === USERS & PHOTOGRAPHERS ===
  async findUserById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE user_id = ? LIMIT 1',
      [Number(id)]
    );
    return sanitizeUserRow(rows[0]);
  },

  async findUserWithPasswordByEmail(email) {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1',
      [email]
    );
    if (!rows[0]) return null;
    return {
      ...rows[0],
      id: String(rows[0].user_id),
      password_hash: rows[0].password,
    };
  },

  async findUserWithPasswordById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE user_id = ? LIMIT 1',
      [Number(id)]
    );
    if (!rows[0]) return null;
    return {
      ...rows[0],
      id: String(rows[0].user_id),
      password_hash: rows[0].password,
    };
  },

  async createUser({ name, email, phone, passwordHash, role = 'Pelanggan' }) {
    const dbRole = uiRoleToDb(role);
    const [res] = await pool.query(
      `INSERT INTO users (name, email, password, phone, role, avatar)
       VALUES (?, ?, ?, ?, ?, '')`,
      [name, email, passwordHash, phone || '', dbRole]
    );
    if (dbRole === 'photographer') {
      await pool.query(
        `INSERT INTO photographers (user_id, photographer_name, phone, status)
         VALUES (?, ?, ?, 'active')`,
        [res.insertId, name, phone || '']
      );
    }
    return this.findUserById(res.insertId);
  },

  async listUsers() {
    const [rows] = await pool.query('SELECT * FROM users ORDER BY user_id ASC');
    return rows.map(sanitizeUserRow);
  },

  async updateUserProfile(userId, { name, email, phone, avatar }) {
    const uid = Number(userId);
    await pool.query(
      `UPDATE users SET name = ?, email = ?, phone = ?, avatar = ? WHERE user_id = ?`,
      [name, email, phone || '', avatar || '', uid]
    );
    await pool.query(
      `UPDATE photographers SET photographer_name = ?, phone = ? WHERE user_id = ?`,
      [name, phone || '', uid]
    );
    return this.findUserById(uid);
  },

  async updateUserPassword(userId, passwordHash) {
    await pool.query('UPDATE users SET password = ? WHERE user_id = ?', [
      passwordHash,
      Number(userId),
    ]);
  },

  async updateUserRole(userId, uiRole) {
    const uid = Number(userId);
    const dbRole = uiRoleToDb(uiRole);
    await pool.query('UPDATE users SET role = ? WHERE user_id = ?', [dbRole, uid]);

    const user = await this.findUserById(uid);
    if (user && dbRole === 'photographer') {
      await pool.query(
        `INSERT INTO photographers (user_id, photographer_name, phone, status)
         VALUES (?, ?, ?, 'active')
         ON DUPLICATE KEY UPDATE photographer_name = VALUES(photographer_name),
           phone = VALUES(phone), status = 'active'`,
        [uid, user.name, user.phone || '']
      );
    } else {
      await pool.query(
        `UPDATE photographers SET status = 'inactive' WHERE user_id = ?`,
        [uid]
      );
    }
    return this.listUsers();
  },

  async deleteUser(userId) {
    await pool.query('DELETE FROM users WHERE user_id = ?', [Number(userId)]);
    return this.listUsers();
  },

  async getActivePhotographerId() {
    const [rows] = await pool.query(
      `SELECT photographer_id FROM photographers WHERE status = 'active' ORDER BY photographer_id ASC LIMIT 1`
    );
    return rows[0]?.photographer_id || null;
  },

  async listPhotographers() {
    const [rows] = await pool.query(
      `SELECT p.photographer_id, p.user_id, p.photographer_name, p.phone, u.email
       FROM photographers p
       JOIN users u ON u.user_id = p.user_id
       WHERE p.status = 'active' AND u.role = 'photographer'
       ORDER BY p.photographer_id ASC`
    );
    return rows.map((r) => ({
      photographerId: Number(r.photographer_id),
      userId: String(r.user_id),
      name: r.photographer_name,
      email: r.email,
      phone: r.phone || '',
    }));
  },

  async getPhotographerMonthlyStats(monthStr) {
    const targetMonth = /^\d{4}-\d{2}$/.test(String(monthStr || ''))
      ? String(monthStr)
      : new Date().toISOString().slice(0, 7);

    const [rows] = await pool.query(
      `SELECT p.photographer_id, p.user_id, p.photographer_name,
              COUNT(b.booking_id) AS total_jobs,
              COALESCE(SUM(b.duration), 0) AS total_hours,
              COALESCE(SUM(CASE WHEN b.booking_status = 'completed' THEN 1 ELSE 0 END), 0) AS completed_jobs,
              COALESCE(SUM(CASE WHEN b.booking_status = 'confirmed' THEN 1 ELSE 0 END), 0) AS active_jobs
       FROM photographers p
       JOIN users u ON u.user_id = p.user_id
       LEFT JOIN bookings b
         ON b.photographer_id = p.photographer_id
        AND b.booking_status IN ('confirmed', 'completed')
        AND DATE_FORMAT(b.booking_date, '%Y-%m') = ?
       WHERE p.status = 'active' AND u.role = 'photographer'
       GROUP BY p.photographer_id, p.user_id, p.photographer_name
       ORDER BY p.photographer_id ASC`,
      [targetMonth]
    );

    return rows.map((r) => ({
      photographerId: Number(r.photographer_id),
      userId: String(r.user_id),
      name: r.photographer_name,
      month: targetMonth,
      totalJobs: Number(r.total_jobs || 0),
      totalHours: Number(r.total_hours || 0),
      completedJobs: Number(r.completed_jobs || 0),
      activeJobs: Number(r.active_jobs || 0),
    }));
  },

  // === SERVICES (PACKAGES) & SITE PHOTOS ===
  async getPackages() {
    const [rows] = await pool.query(
      `SELECT * FROM services WHERE status = 'active' ORDER BY service_id ASC`
    );
    return rows.map(mapServiceRow);
  },

  async getPackageById(slugOrId) {
    const [rows] = await pool.query(
      `SELECT * FROM services WHERE slug = ? OR service_id = ? LIMIT 1`,
      [String(slugOrId), Number(slugOrId) || 0]
    );
    return rows[0] ? mapServiceRow(rows[0]) : null;
  },

  async updatePackage(slugOrId, patch) {
    const current = await this.getPackageById(slugOrId);
    if (!current) return null;
    const next = {
      name: patch.name ?? current.name,
      badge: patch.badge ?? current.badge,
      pricePerHour:
        patch.pricePerHour !== undefined
          ? Number(patch.pricePerHour)
          : current.pricePerHour,
      image: patch.image ?? current.image,
      shortDesc: patch.shortDesc ?? current.shortDesc,
      facilities: patch.facilities ?? current.facilities,
    };
    await pool.query(
      `UPDATE services
       SET service_name = ?, badge = ?, price_per_hour = ?, image = ?, description = ?, facilities = ?
       WHERE service_id = ?`,
      [
        next.name,
        next.badge,
        next.pricePerHour,
        next.image,
        next.shortDesc,
        JSON.stringify(next.facilities),
        current.serviceId,
      ]
    );
    return this.getPackageById(current.id);
  },

  async getSitePhotos() {
    try {
      const raw = await fs.readFile(SITE_PHOTOS_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SITE_PHOTOS,
        ...parsed,
        heroImage: parsed.heroImage || DEFAULT_SITE_PHOTOS.heroImage,
        heroCaption: parsed.heroCaption || DEFAULT_SITE_PHOTOS.heroCaption,
      };
    } catch {
      return { ...DEFAULT_SITE_PHOTOS };
    }
  },

  async updateSitePhotos(patch = {}) {
    const current = await this.getSitePhotos();
    const next = {
      ...current,
      ...patch,
    };
    await fs.mkdir(path.dirname(SITE_PHOTOS_FILE), { recursive: true });
    await fs.writeFile(SITE_PHOTOS_FILE, JSON.stringify(next, null, 2), 'utf8');
    return next;
  },

  async resetSitePhotos() {
    await this.updateSitePhotos(DEFAULT_SITE_PHOTOS);
    for (const def of DEFAULT_PACKAGES) {
      await pool.query('UPDATE services SET image = ? WHERE slug = ?', [
        def.image,
        def.id,
      ]);
    }
    return {
      sitePhotos: await this.getSitePhotos(),
      packages: await this.getPackages(),
    };
  },

  // === PORTOFOLIO FOTO (DISIMPAN DI FILE JSON LOKAL) ===
  async getPortfolio() {
    try {
      const raw = await fs.readFile(PORTFOLIO_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [...DEFAULT_PORTFOLIO];
    } catch {
      return [...DEFAULT_PORTFOLIO];
    }
  },

  async savePortfolio(items) {
    await fs.mkdir(path.dirname(PORTFOLIO_FILE), { recursive: true });
    await fs.writeFile(PORTFOLIO_FILE, JSON.stringify(items, null, 2), 'utf8');
    return items;
  },

  async addPortfolioItem({ title, category, image, caption, createdBy }) {
    const current = await this.getPortfolio();
    const newItem = {
      id: `pf-${Date.now()}`,
      title: String(title || '').trim(),
      category: String(category || 'Wisuda').trim() || 'Wisuda',
      image: String(image || '').trim(),
      caption: String(caption || '').trim(),
      createdBy: String(createdBy || 'Tim Etherna Story').trim(),
      createdAt: new Date().toISOString(),
    };
    const next = [newItem, ...current];
    await this.savePortfolio(next);
    return next;
  },

  async updatePortfolioItem(id, { title, category, image, caption }) {
    const current = await this.getPortfolio();
    let found = false;
    const next = current.map((item) => {
      if (item.id !== String(id)) return item;
      found = true;
      return {
        ...item,
        title: title !== undefined ? String(title).trim() : item.title,
        category: category !== undefined ? String(category).trim() || 'Wisuda' : item.category,
        image: image !== undefined ? String(image).trim() : item.image,
        caption: caption !== undefined ? String(caption).trim() : item.caption,
        updatedAt: new Date().toISOString(),
      };
    });
    if (!found) return null;
    await this.savePortfolio(next);
    return next;
  },

  async deletePortfolioItem(id) {
    const current = await this.getPortfolio();
    const next = current.filter((item) => item.id !== String(id));
    await this.savePortfolio(next);
    return next;
  },

  // === KETERSEDIAAN PRIBADI FOTOGRAFER (PER-FG) ===
  async getFgUnavailableMap() {
    try {
      const raw = await fs.readFile(FG_UNAVAILABLE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed
        : {};
    } catch {
      return {};
    }
  },

  async toggleFgUnavailableSlot(userId, dateStr, slotId) {
    const [rows] = await pool.query(
      `SELECT photographer_id FROM photographers WHERE user_id = ? AND status = 'active' LIMIT 1`,
      [Number(userId)]
    );
    const fgId = rows[0]?.photographer_id;
    if (!fgId) {
      throw Object.assign(
        new Error('Data fotografer aktif untuk akun ini tidak ditemukan.'),
        { statusCode: 404 }
      );
    }

    const map = await this.getFgUnavailableMap();
    const fgKey = String(fgId);
    const byDate = map[fgKey] && typeof map[fgKey] === 'object' ? { ...map[fgKey] } : {};
    const list = Array.isArray(byDate[dateStr]) ? [...byDate[dateStr]] : [];
    const numSlot = Number(slotId);

    const nextList = list.includes(numSlot)
      ? list.filter((s) => s !== numSlot)
      : [...list, numSlot].sort((a, b) => a - b);

    if (nextList.length === 0) {
      delete byDate[dateStr];
    } else {
      byDate[dateStr] = nextList;
    }

    const nextMap = { ...map, [fgKey]: byDate };
    await fs.mkdir(path.dirname(FG_UNAVAILABLE_FILE), { recursive: true });
    await fs.writeFile(FG_UNAVAILABLE_FILE, JSON.stringify(nextMap, null, 2), 'utf8');
    return nextMap;
  },

  // === SCHEDULES (SLOTS) ===
  async getBlockedSlotsByDate() {
    const [rows] = await pool.query(
      `SELECT schedule_date, start_time FROM schedules
       WHERE status = 'unavailable'
       ORDER BY schedule_date ASC, start_time ASC`
    );
    const map = {};
    for (const row of rows) {
      const dateStr = String(row.schedule_date).slice(0, 10);
      const slotId = startTimeToSlotId(row.start_time);
      if (slotId >= 1 && slotId <= 16) {
        if (!map[dateStr]) map[dateStr] = [];
        if (!map[dateStr].includes(slotId)) map[dateStr].push(slotId);
      }
    }
    return map;
  },

  async getOccupiedSlotsByDate(includeCustomerName = false) {
    const [rows] = await pool.query(
      `SELECT s.schedule_date, s.start_time, b.booking_code, u.name AS customer_name
       FROM schedules s
       JOIN booking_schedules bs ON bs.schedule_id = s.schedule_id
       JOIN bookings b ON b.booking_id = bs.booking_id
       JOIN users u ON u.user_id = b.user_id
       WHERE b.booking_status <> 'cancelled' AND s.status = 'booked'`
    );
    const map = {};
    for (const row of rows) {
      const dateStr = String(row.schedule_date).slice(0, 10);
      const slotId = startTimeToSlotId(row.start_time);
      if (slotId >= 1 && slotId <= 16) {
        if (!map[dateStr]) map[dateStr] = [];
        map[dateStr].push(
          includeCustomerName
            ? {
                slotId,
                bookingId: row.booking_code,
                customerName: row.customer_name,
              }
            : { slotId }
        );
      }
    }
    return map;
  },

  async toggleBlockedSlot(dateStr, slotId) {
    const { startTime, endTime } = slotIdToTimes(slotId);
    const [existing] = await pool.query(
      `SELECT schedule_id, status FROM schedules
       WHERE schedule_date = ? AND start_time = ? LIMIT 1`,
      [dateStr, startTime]
    );

    if (existing[0]?.status === 'booked') {
      throw Object.assign(
        new Error('Jam ini sudah dipesan pelanggan dan tidak bisa diubah.'),
        { statusCode: 409 }
      );
    }

    if (existing[0]) {
      const nextStatus =
        existing[0].status === 'unavailable' ? 'available' : 'unavailable';
      await pool.query(
        `UPDATE schedules SET status = ? WHERE schedule_id = ?`,
        [nextStatus, existing[0].schedule_id]
      );
    } else {
      const fgId = await this.getActivePhotographerId();
      await pool.query(
        `INSERT INTO schedules (photographer_id, schedule_date, start_time, end_time, status)
         VALUES (?, ?, ?, ?, 'unavailable')`,
        [fgId, dateStr, startTime, endTime]
      );
    }
    return this.getBlockedSlotsByDate();
  },

  async openScheduleRange(fromDateStr, toDateStr) {
    const start = fromDateStr <= toDateStr ? fromDateStr : toDateStr;
    const end = fromDateStr <= toDateStr ? toDateStr : fromDateStr;
    const fgId = await this.getActivePhotographerId();

    const addOneDay = (dStr) => {
      const [y, m, d] = dStr.split('-').map(Number);
      const dt = new Date(y, m - 1, d + 1);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
        dt.getDate()
      ).padStart(2, '0')}`;
    };

    let cursor = start;
    let guard = 0;
    while (cursor <= end && guard < 60) {
      for (let slotId = 1; slotId <= 16; slotId += 1) {
        const { startTime, endTime } = slotIdToTimes(slotId);
        await pool.query(
          `INSERT INTO schedules (photographer_id, schedule_date, start_time, end_time, status)
           VALUES (?, ?, ?, ?, 'available')
           ON DUPLICATE KEY UPDATE
             status = IF(status = 'booked', 'booked', 'available'),
             photographer_id = COALESCE(photographer_id, VALUES(photographer_id))`,
          [fgId, cursor, startTime, endTime]
        );
      }
      cursor = addOneDay(cursor);
      guard += 1;
    }

    return this.getBlockedSlotsByDate();
  },

  // === BOOKINGS, BOOKING_SCHEDULES, PAYMENTS & TRANSACTIONS ===
  async hydrateBookings(rows) {
    if (!rows || rows.length === 0) return [];
    const bookingIds = rows.map((r) => r.booking_id);

    const [slotRows] = await pool.query(
      `SELECT bs.booking_id, s.start_time
       FROM booking_schedules bs
       JOIN schedules s ON s.schedule_id = bs.schedule_id
       WHERE bs.booking_id IN (?)
       ORDER BY s.start_time ASC`,
      [bookingIds]
    );

    const [payRows] = await pool.query(
      `SELECT * FROM payments
       WHERE booking_id IN (?)
       ORDER BY payment_id DESC`,
      [bookingIds]
    );

    const slotsByBooking = {};
    for (const sr of slotRows) {
      if (!slotsByBooking[sr.booking_id]) slotsByBooking[sr.booking_id] = [];
      const sid = startTimeToSlotId(sr.start_time);
      if (sid >= 1 && sid <= 16) slotsByBooking[sr.booking_id].push(sid);
    }

    const latestPayByBooking = {};
    for (const pr of payRows) {
      if (!latestPayByBooking[pr.booking_id]) {
        latestPayByBooking[pr.booking_id] = pr;
      }
    }

    return rows.map((row) => {
      let slotIds = slotsByBooking[row.booking_id] || [];
      if (slotIds.length === 0 && row.start_time) {
        const firstSlot = startTimeToSlotId(row.start_time);
        const dur = Math.max(1, Number(row.duration) || 1);
        slotIds = Array.from({ length: dur }, (_, i) => firstSlot + i).filter(
          (n) => n >= 1 && n <= 16
        );
      }

      const latestPay = latestPayByBooking[row.booking_id];
      let uiStatus = 'unpaid';
      if (row.booking_status === 'confirmed') uiStatus = 'confirmed';
      else if (row.booking_status === 'completed') uiStatus = 'completed';
      else if (row.booking_status === 'cancelled') uiStatus = 'cancelled';
      else if (
        latestPay &&
        ['expire', 'cancel', 'deny'].includes(
          String(latestPay.transaction_status || '').toLowerCase()
        )
      ) {
        uiStatus = 'expired';
      }

      return {
        id: row.booking_code,
        bookingId: Number(row.booking_id),
        userId: String(row.user_id),
        customerName: row.customer_name,
        customerEmail: row.customer_email,
        customerPhone: row.customer_phone || '',
        packageId: row.service_slug || (row.event_type === 'sidang' ? 'sidang' : 'wisuda'),
        packageName: row.service_name,
        date: String(row.booking_date).slice(0, 10),
        slotIds,
        totalHours: Number(row.duration) || slotIds.length || 1,
        totalPrice: Math.round(Number(row.total_price) || 0),
        notes: row.notes || '',
        status: uiStatus,
        paymentMethod: latestPay?.payment_method || '',
        paidAt: latestPay?.paid_at ? formatPaidAtLabel(String(latestPay.paid_at)) : '',
        driveLink: row.drive_link || '',
        photographerId: row.photographer_id ? Number(row.photographer_id) : null,
        photographerUserId: row.photographer_user_id ? String(row.photographer_user_id) : null,
        photographerName: row.photographer_name || '',
        createdAt: formatPaidAtLabel(String(row.created_at)) || 'Baru saja',
      };
    });
  },

  async listOrdersForUser(user) {
    if (!user) return [];
    const roleLower = String(user.role || '').toLowerCase();
    const isStaff =
      roleLower === 'admin' ||
      roleLower === 'fotografer' ||
      roleLower === 'photographer' ||
      roleLower === 'admin & fotografer';

    const baseSelect = `
      SELECT b.*, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone,
             sv.service_name, sv.slug AS service_slug,
             ph.photographer_name, ph.user_id AS photographer_user_id
      FROM bookings b
      JOIN users u ON u.user_id = b.user_id
      JOIN services sv ON sv.service_id = b.service_id
      LEFT JOIN photographers ph ON ph.photographer_id = b.photographer_id
    `;

    if (isStaff) {
      const [rows] = await pool.query(`${baseSelect} ORDER BY b.created_at DESC`);
      return this.hydrateBookings(rows);
    }

    const [rows] = await pool.query(
      `${baseSelect} WHERE b.user_id = ? ORDER BY b.created_at DESC`,
      [Number(user.id)]
    );
    return this.hydrateBookings(rows);
  },

  async getBookingById(bookingCode) {
    const [rows] = await pool.query(
      `SELECT b.*, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone,
              sv.service_name, sv.slug AS service_slug,
              ph.photographer_name, ph.user_id AS photographer_user_id
       FROM bookings b
       JOIN users u ON u.user_id = b.user_id
       JOIN services sv ON sv.service_id = b.service_id
       LEFT JOIN photographers ph ON ph.photographer_id = b.photographer_id
       WHERE b.booking_code = ? LIMIT 1`,
      [String(bookingCode)]
    );
    const hydrated = await this.hydrateBookings(rows);
    return hydrated[0] || null;
  },

  async assignPhotographer(bookingCode, photographerId) {
    const order = await this.getBookingById(bookingCode);
    if (!order) return null;

    const fgId = photographerId ? Number(photographerId) : null;
    if (fgId) {
      const [fgRows] = await pool.query(
        `SELECT photographer_id FROM photographers WHERE photographer_id = ? AND status = 'active' LIMIT 1`,
        [fgId]
      );
      if (!fgRows[0]) {
        throw Object.assign(new Error('Fotografer tidak ditemukan atau tidak aktif.'), {
          statusCode: 404,
        });
      }
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(`UPDATE bookings SET photographer_id = ? WHERE booking_id = ?`, [
        fgId,
        order.bookingId,
      ]);
      await conn.query(
        `UPDATE schedules s
         JOIN booking_schedules bs ON bs.schedule_id = s.schedule_id
         SET s.photographer_id = ?
         WHERE bs.booking_id = ?`,
        [fgId, order.bookingId]
      );
      await conn.commit();
      return this.getBookingById(bookingCode);
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  },

  async createBookingTransactional({
    user,
    packageId,
    dateStr,
    slotIds,
    notes,
    groupSize = 1,
    variant = '',
  }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Ambil layanan dari tabel services
      const [svcRows] = await conn.query(
        `SELECT * FROM services WHERE slug = ? OR service_id = ? LIMIT 1`,
        [String(packageId), Number(packageId) || 0]
      );
      if (!svcRows[0]) {
        throw Object.assign(new Error('Paket foto tidak ditemukan.'), {
          statusCode: 404,
        });
      }
      const svc = mapServiceRow(svcRows[0]);

      const [fgRows] = await conn.query(
        `SELECT photographer_id FROM photographers WHERE status = 'active' ORDER BY photographer_id ASC LIMIT 1`
      );
      const fgId = fgRows[0]?.photographer_id || null;

      // Kunci dan validasi setiap slot pada tabel schedules (FOR UPDATE mencegah race condition)
      const scheduleIds = [];
      for (const sId of slotIds) {
        const { startTime, endTime } = slotIdToTimes(sId);
        const [existing] = await conn.query(
          `SELECT schedule_id, status FROM schedules
           WHERE schedule_date = ? AND start_time = ? FOR UPDATE`,
          [dateStr, startTime]
        );

        if (existing[0]) {
          if (existing[0].status === 'unavailable') {
            throw Object.assign(
              new Error('Salah satu jam yang dipilih sedang ditutup oleh studio.'),
              { statusCode: 409 }
            );
          }
          if (existing[0].status === 'booked') {
            throw Object.assign(
              new Error('Maaf, salah satu jam yang Anda pilih baru saja dipesan orang lain.'),
              { statusCode: 409 }
            );
          }
          await conn.query(
            `UPDATE schedules SET status = 'booked', photographer_id = COALESCE(photographer_id, ?)
             WHERE schedule_id = ?`,
            [fgId, existing[0].schedule_id]
          );
          scheduleIds.push(existing[0].schedule_id);
        } else {
          const [ins] = await conn.query(
            `INSERT INTO schedules (photographer_id, schedule_date, start_time, end_time, status)
             VALUES (?, ?, ?, ?, 'booked')`,
            [fgId, dateStr, startTime, endTime]
          );
          scheduleIds.push(ins.insertId);
        }
      }

      const firstTimes = slotIdToTimes(slotIds[0]);
      const lastTimes = slotIdToTimes(slotIds[slotIds.length - 1]);
      const duration = slotIds.length;

      let effectivePricePerHour = svc.pricePerHour;
      let detailPrefix = '';
      if (svc.pricingMode === 'per_person') {
        const safeGroupSize = Math.min(12, Math.max(1, Number(groupSize) || 1));
        const ratePerPerson = safeGroupSize <= 5 ? 150000 : 120000;
        effectivePricePerHour = ratePerPerson * safeGroupSize;
        detailPrefix = `[Grup ${safeGroupSize} orang • Rp ${ratePerPerson.toLocaleString('id-ID')}/orang/jam]`;
      } else if (svc.id === 'wisuda') {
        const allowedVariants = ['Signature', 'Prestige', 'Personal'];
        const cleanVariant = allowedVariants.includes(String(variant || '').trim())
          ? String(variant).trim()
          : 'Signature';
        detailPrefix = `[Paket Wisuda: ${cleanVariant}]`;
      } else if (svc.id === 'sidang') {
        detailPrefix = '[Sidang Sendiri: Hasil Foto Saja]';
      }

      const totalPrice = duration * effectivePricePerHour;
      const eventType =
        svc.id === 'sidang' || svc.id === 'grup-sidang' ? 'sidang' : 'graduation';
      const combinedNotes = [detailPrefix, String(notes || '').trim()]
        .filter(Boolean)
        .join(' — ');
      const bookingCode = `ES-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

      const [bRes] = await conn.query(
        `INSERT INTO bookings
         (booking_code, user_id, service_id, event_type, booking_date, start_time, end_time,
          duration, price_per_hour, total_price, booking_status, notes, drive_link)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, '')`,
        [
          bookingCode,
          Number(user.id),
          svc.serviceId,
          eventType,
          dateStr,
          firstTimes.startTime,
          lastTimes.endTime,
          duration,
          effectivePricePerHour,
          totalPrice,
          combinedNotes,
        ]
      );
      const newBookingId = bRes.insertId;

      for (const schId of scheduleIds) {
        await conn.query(
          `INSERT INTO booking_schedules (booking_id, schedule_id) VALUES (?, ?)`,
          [newBookingId, schId]
        );
      }

      await conn.commit();
      return this.getBookingById(bookingCode);
    } catch (error) {
      await conn.rollback();
      if (error.code === 'ER_DUP_ENTRY') {
        throw Object.assign(
          new Error('Maaf, salah satu jam yang Anda pilih baru saja dipesan orang lain.'),
          { statusCode: 409 }
        );
      }
      throw error;
    } finally {
      conn.release();
    }
  },

  async payBooking(bookingCode, paymentMethod = 'QRIS') {
    const order = await this.getBookingById(bookingCode);
    if (!order) return null;

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        `UPDATE bookings SET booking_status = 'confirmed' WHERE booking_id = ?`,
        [order.bookingId]
      );

      const midOrderId = `${order.id}-LOCAL-${Date.now().toString().slice(-4)}`;
      const [pRes] = await conn.query(
        `INSERT INTO payments
         (booking_id, order_id, payment_method, amount, transaction_status, paid_at)
         VALUES (?, ?, ?, ?, 'settlement', NOW())`,
        [order.bookingId, midOrderId, paymentMethod, order.totalPrice]
      );

      await conn.query(
        `INSERT INTO transactions
         (payment_id, booking_id, transaction_type, amount, transaction_date, description)
         VALUES (?, ?, 'inflow', ?, NOW(), ?)`,
        [
          pRes.insertId,
          order.bookingId,
          order.totalPrice,
          `Pembayaran lunas ${order.id} (${paymentMethod})`,
        ]
      );

      await conn.commit();
      return this.getBookingById(bookingCode);
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  },

  async cancelBooking(bookingCode) {
    const order = await this.getBookingById(bookingCode);
    if (!order) return null;

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        `UPDATE schedules s
         JOIN booking_schedules bs ON bs.schedule_id = s.schedule_id
         SET s.status = 'available'
         WHERE bs.booking_id = ?`,
        [order.bookingId]
      );
      await conn.query(`DELETE FROM booking_schedules WHERE booking_id = ?`, [
        order.bookingId,
      ]);
      await conn.query(
        `UPDATE bookings SET booking_status = 'cancelled' WHERE booking_id = ?`,
        [order.bookingId]
      );
      await conn.commit();
      return this.getBookingById(bookingCode);
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  },

  async updateBookingDriveLink(bookingCode, driveLink) {
    await pool.query(`UPDATE bookings SET drive_link = ? WHERE booking_code = ?`, [
      driveLink || '',
      String(bookingCode),
    ]);
    return this.getBookingById(bookingCode);
  },

  async completeBooking(bookingCode, driveLink) {
    await pool.query(
      `UPDATE bookings SET booking_status = 'completed', drive_link = ? WHERE booking_code = ?`,
      [driveLink || '', String(bookingCode)]
    );
    return this.getBookingById(bookingCode);
  },

  // === MIDTRANS PAYMENTS (TABEL ERD `payments` & `transactions`) ===
  async countPaymentAttempts(bookingCode) {
    const order = await this.getBookingById(bookingCode);
    if (!order) return 0;
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM payments WHERE booking_id = ?',
      [order.bookingId]
    );
    return Number(rows[0]?.cnt || 0);
  },

  async createPaymentAttempt({
    bookingId: bookingCode,
    midtransOrderId,
    snapToken,
    redirectUrl,
    grossAmount,
  }) {
    const order = await this.getBookingById(bookingCode);
    if (!order) return;
    await pool.query(
      `INSERT INTO payments
       (booking_id, order_id, payment_method, amount, transaction_status, snap_token, redirect_url, expired_at)
       VALUES (?, ?, 'MIDTRANS', ?, 'pending', ?, ?, DATE_ADD(NOW(), INTERVAL 24 HOUR))`,
      [
        order.bookingId,
        midtransOrderId,
        grossAmount,
        snapToken || '',
        redirectUrl || '',
      ]
    );
  },

  async getLatestPaymentAttempt(bookingCode) {
    const order = await this.getBookingById(bookingCode);
    if (!order) return null;
    const [rows] = await pool.query(
      `SELECT *, order_id AS midtrans_order_id FROM payments
       WHERE booking_id = ? ORDER BY payment_id DESC LIMIT 1`,
      [order.bookingId]
    );
    return rows[0] || null;
  },

  async findPaymentByMidtransOrderId(midtransOrderId) {
    const [rows] = await pool.query(
      `SELECT p.*, b.booking_code
       FROM payments p
       JOIN bookings b ON b.booking_id = p.booking_id
       WHERE p.order_id = ? LIMIT 1`,
      [midtransOrderId]
    );
    if (!rows[0]) return null;
    return {
      ...rows[0],
      booking_id: rows[0].booking_code,
      numeric_booking_id: rows[0].booking_id,
    };
  },

  async updatePaymentStatus(midtransOrderId, { transactionStatus, paymentType }) {
    const isPaid = ['settlement', 'capture'].includes(
      String(transactionStatus || '').toLowerCase()
    );
    await pool.query(
      `UPDATE payments
       SET transaction_status = ?,
           payment_method = COALESCE(NULLIF(?, ''), payment_method),
           paid_at = IF(? AND paid_at IS NULL, NOW(), paid_at)
       WHERE order_id = ?`,
      [transactionStatus || 'pending', paymentType || '', isPaid ? 1 : 0, midtransOrderId]
    );
  },

  async markBookingStatusFromMidtrans(bookingCode, { bookingStatus, paymentMethod }) {
    const order = await this.getBookingById(bookingCode);
    if (!order) return null;

    if (bookingStatus === 'confirmed') {
      await pool.query(
        `UPDATE bookings
         SET booking_status = 'confirmed'
         WHERE booking_id = ? AND booking_status NOT IN ('completed', 'cancelled')`,
        [order.bookingId]
      );

      // Catat uang masuk ke tabel transactions jika belum tercatat untuk booking ini
      const [txExist] = await pool.query(
        `SELECT transaction_id FROM transactions WHERE booking_id = ? LIMIT 1`,
        [order.bookingId]
      );
      if (txExist.length === 0) {
        const latest = await this.getLatestPaymentAttempt(bookingCode);
        await pool.query(
          `INSERT INTO transactions
           (payment_id, booking_id, transaction_type, amount, transaction_date, description)
           VALUES (?, ?, 'inflow', ?, NOW(), ?)`,
          [
            latest?.payment_id || null,
            order.bookingId,
            order.totalPrice,
            `Pembayaran Midtrans ${order.id} (${paymentMethod || 'MIDTRANS'})`,
          ]
        );
      }
    }
    return this.getBookingById(bookingCode);
  },
};
