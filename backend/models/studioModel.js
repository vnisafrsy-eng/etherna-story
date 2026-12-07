import { pool, ensureDatabaseExists } from '../config/db.js';
import { hashPassword } from '../utils/security.js';

export const DEFAULT_PACKAGES = [
  {
    id: 'wisuda',
    name: 'Paket Wisuda (Graduation)',
    badge: 'Favorit Wisudawan',
    pricePerHour: 350000,
    image: '/images/paket-wisuda.jpg',
    shortDesc:
      'Cocok untuk foto kelulusan sendiri, bersama orang tua, maupun teman satu fakultas.',
    facilities: [
      'Sesi foto di studio atau area kampus terdekat',
      'Semua file foto resolusi penuh dikirim lewat Google Drive',
      '10 foto edit warna & cahaya terbaik per jam pemotretan',
      'Bebas bawa toga, selempang, buket bunga, dan properti wisuda',
    ],
  },
  {
    id: 'sidang',
    name: 'Paket Sidang Skripsi',
    badge: 'Ringkas & Cepat',
    pricePerHour: 350000,
    image: '/images/paket-sidang.jpg',
    shortDesc:
      'Abadikan momen lega setelah keluar ruang sidang skripsi bersama dosen atau sahabat.',
    facilities: [
      'Foto formal & candid di koridor atau taman kampus',
      'Semua file foto resolusi penuh dikirim lewat Google Drive',
      '5 foto edit warna cepat di hari yang sama untuk media sosial',
      'Bisa dipakai sendiri maupun patungan bersama teman sejurusan',
    ],
  },
];

export const DEFAULT_SITE_PHOTOS = {
  heroImage: '/images/hero-graduation.jpg',
  heroCaption: 'Etherna Story Studio • Senopati & Area Kampus',
};

function sanitizeUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    role: row.role || 'Pelanggan',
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

function mapPackageRow(row) {
  return {
    id: row.id,
    name: row.name,
    badge: row.badge,
    pricePerHour: Number(row.price_per_hour) || 350000,
    image: row.image,
    shortDesc: row.short_desc,
    facilities: parseJsonField(row.facilities, []),
  };
}

function mapBookingRow(row) {
  return {
    id: row.id,
    userId: row.user_id || '',
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone || '',
    packageId: row.package_id,
    packageName: row.package_name,
    date: String(row.booking_date).slice(0, 10),
    slotIds: parseJsonField(row.slot_ids, []),
    totalHours: Number(row.total_hours) || 0,
    totalPrice: Number(row.total_price) || 0,
    notes: row.notes || '',
    status: row.status,
    paymentMethod: row.payment_method || '',
    paidAt: row.paid_at || '',
    driveLink: row.drive_link || '',
    createdAt: row.created_label || 'Baru saja',
  };
}

export const StudioModel = {
  async initAll() {
    await ensureDatabaseExists();

    await pool.query(`
      CREATE TABLE IF NOT EXISTS app_users (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL UNIQUE,
        phone VARCHAR(30) DEFAULT '',
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(40) NOT NULL DEFAULT 'Pelanggan',
        avatar LONGTEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS studio_packages (
        id VARCHAR(40) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        badge VARCHAR(80) NOT NULL,
        price_per_hour INT NOT NULL,
        image LONGTEXT NOT NULL,
        short_desc TEXT NOT NULL,
        facilities JSON NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        setting_key VARCHAR(64) PRIMARY KEY,
        hero_image LONGTEXT NOT NULL,
        hero_caption VARCHAR(255) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS blocked_slots (
        booking_date DATE NOT NULL,
        slot_id TINYINT NOT NULL,
        PRIMARY KEY (booking_date, slot_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS studio_bookings (
        id VARCHAR(40) PRIMARY KEY,
        user_id VARCHAR(64) NULL,
        customer_name VARCHAR(120) NOT NULL,
        customer_email VARCHAR(160) NOT NULL,
        customer_phone VARCHAR(30) DEFAULT '',
        package_id VARCHAR(40) NOT NULL,
        package_name VARCHAR(120) NOT NULL,
        booking_date DATE NOT NULL,
        slot_ids JSON NOT NULL,
        total_hours INT NOT NULL,
        total_price INT NOT NULL,
        notes TEXT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'unpaid',
        payment_method VARCHAR(60) DEFAULT '',
        paid_at VARCHAR(80) DEFAULT '',
        drive_link TEXT NULL,
        created_label VARCHAR(80) DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_studio_bookings_user_email (customer_email),
        INDEX idx_studio_bookings_date (booking_date)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS studio_booking_slots (
        booking_date DATE NOT NULL,
        slot_id TINYINT NOT NULL,
        booking_id VARCHAR(40) NOT NULL,
        PRIMARY KEY (booking_date, slot_id),
        CONSTRAINT fk_sbs_booking_id FOREIGN KEY (booking_id)
          REFERENCES studio_bookings(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Seed default users hanya jika tabel masih kosong
    const [userCountRows] = await pool.query('SELECT COUNT(*) AS cnt FROM app_users');
    if (Number(userCountRows[0]?.cnt || 0) === 0) {
      const seedUsers = [
        {
          id: 'admin-studio-1',
          name: 'Uda Admin',
          email: 'uda@ethernastory.id',
          phone: '081122334455',
          password: 'Studio123!',
          role: 'Admin',
        },
        {
          id: 'foto-studio-1',
          name: 'Arisudana',
          email: 'arisudana@ethernastory.id',
          phone: '081199887766',
          password: 'Studio123!',
          role: 'Fotografer',
        },
        {
          id: 'cust-demo-1',
          name: 'Siti Rahayu',
          email: 'siti@mahasiswa.ac.id',
          phone: '081298765432',
          password: 'Password123!',
          role: 'Pelanggan',
        },
        {
          id: 'cust-demo-2',
          name: 'Rian Saputra',
          email: 'rian.saputra@kampus.ac.id',
          phone: '085611223344',
          password: 'Password123!',
          role: 'Pelanggan',
        },
      ];

      for (const u of seedUsers) {
        await pool.query(
          `INSERT INTO app_users (id, name, email, phone, password_hash, role, avatar)
           VALUES (?, ?, ?, ?, ?, ?, '')`,
          [u.id, u.name, u.email, u.phone, hashPassword(u.password), u.role]
        );
      }
    }

    // Seed default packages jika kosong
    const [pkgCountRows] = await pool.query('SELECT COUNT(*) AS cnt FROM studio_packages');
    if (Number(pkgCountRows[0]?.cnt || 0) === 0) {
      for (const pkg of DEFAULT_PACKAGES) {
        await pool.query(
          `INSERT INTO studio_packages (id, name, badge, price_per_hour, image, short_desc, facilities)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            pkg.id,
            pkg.name,
            pkg.badge,
            pkg.pricePerHour,
            pkg.image,
            pkg.shortDesc,
            JSON.stringify(pkg.facilities),
          ]
        );
      }
    }

    // Seed site_settings jika kosong
    const [siteCountRows] = await pool.query('SELECT COUNT(*) AS cnt FROM site_settings');
    if (Number(siteCountRows[0]?.cnt || 0) === 0) {
      await pool.query(
        `INSERT INTO site_settings (setting_key, hero_image, hero_caption)
         VALUES ('default', ?, ?)`,
        [DEFAULT_SITE_PHOTOS.heroImage, DEFAULT_SITE_PHOTOS.heroCaption]
      );
    }
  },

  // === USERS ===
  async findUserById(id) {
    const [rows] = await pool.query('SELECT * FROM app_users WHERE id = ? LIMIT 1', [id]);
    return sanitizeUserRow(rows[0]);
  },

  async findUserWithPasswordByEmail(email) {
    const [rows] = await pool.query(
      'SELECT * FROM app_users WHERE LOWER(email) = LOWER(?) LIMIT 1',
      [email]
    );
    return rows[0] || null;
  },

  async findUserWithPasswordById(id) {
    const [rows] = await pool.query('SELECT * FROM app_users WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  },

  async createUser({ id, name, email, phone, passwordHash, role = 'Pelanggan' }) {
    await pool.query(
      `INSERT INTO app_users (id, name, email, phone, password_hash, role, avatar)
       VALUES (?, ?, ?, ?, ?, ?, '')`,
      [id, name, email, phone || '', passwordHash, role]
    );
    return this.findUserById(id);
  },

  async listUsers() {
    const [rows] = await pool.query('SELECT * FROM app_users ORDER BY created_at ASC');
    return rows.map(sanitizeUserRow);
  },

  async updateUserProfile(userId, { name, email, phone, avatar }) {
    await pool.query(
      `UPDATE app_users SET name = ?, email = ?, phone = ?, avatar = ? WHERE id = ?`,
      [name, email, phone || '', avatar || '', userId]
    );
    return this.findUserById(userId);
  },

  async updateUserPassword(userId, passwordHash) {
    await pool.query('UPDATE app_users SET password_hash = ? WHERE id = ?', [
      passwordHash,
      userId,
    ]);
  },

  async updateUserRole(userId, role) {
    await pool.query('UPDATE app_users SET role = ? WHERE id = ?', [role, userId]);
    return this.listUsers();
  },

  async deleteUser(userId) {
    await pool.query('DELETE FROM app_users WHERE id = ?', [userId]);
    return this.listUsers();
  },

  // === PACKAGES & SITE PHOTOS ===
  async getPackages() {
    const [rows] = await pool.query(
      'SELECT * FROM studio_packages ORDER BY FIELD(id, "wisuda", "sidang"), id ASC'
    );
    return rows.map(mapPackageRow);
  },

  async getPackageById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM studio_packages WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] ? mapPackageRow(rows[0]) : null;
  },

  async updatePackage(id, patch) {
    const current = await this.getPackageById(id);
    if (!current) return null;
    const next = {
      name: patch.name ?? current.name,
      badge: patch.badge ?? current.badge,
      pricePerHour:
        patch.pricePerHour !== undefined ? Number(patch.pricePerHour) : current.pricePerHour,
      image: patch.image ?? current.image,
      shortDesc: patch.shortDesc ?? current.shortDesc,
      facilities: patch.facilities ?? current.facilities,
    };
    await pool.query(
      `UPDATE studio_packages
       SET name = ?, badge = ?, price_per_hour = ?, image = ?, short_desc = ?, facilities = ?
       WHERE id = ?`,
      [
        next.name,
        next.badge,
        next.pricePerHour,
        next.image,
        next.shortDesc,
        JSON.stringify(next.facilities),
        id,
      ]
    );
    return this.getPackageById(id);
  },

  async getSitePhotos() {
    const [rows] = await pool.query(
      `SELECT hero_image, hero_caption FROM site_settings WHERE setting_key = 'default' LIMIT 1`
    );
    if (!rows[0]) return { ...DEFAULT_SITE_PHOTOS };
    return {
      heroImage: rows[0].hero_image,
      heroCaption: rows[0].hero_caption,
    };
  },

  async updateSitePhotos({ heroImage, heroCaption }) {
    const current = await this.getSitePhotos();
    const nextImg = heroImage ?? current.heroImage;
    const nextCaption = heroCaption ?? current.heroCaption;
    await pool.query(
      `INSERT INTO site_settings (setting_key, hero_image, hero_caption)
       VALUES ('default', ?, ?)
       ON DUPLICATE KEY UPDATE hero_image = VALUES(hero_image), hero_caption = VALUES(hero_caption)`,
      [nextImg, nextCaption]
    );
    return this.getSitePhotos();
  },

  async resetSitePhotos() {
    await pool.query(
      `INSERT INTO site_settings (setting_key, hero_image, hero_caption)
       VALUES ('default', ?, ?)
       ON DUPLICATE KEY UPDATE hero_image = VALUES(hero_image), hero_caption = VALUES(hero_caption)`,
      [DEFAULT_SITE_PHOTOS.heroImage, DEFAULT_SITE_PHOTOS.heroCaption]
    );
    for (const def of DEFAULT_PACKAGES) {
      await pool.query('UPDATE studio_packages SET image = ? WHERE id = ?', [
        def.image,
        def.id,
      ]);
    }
    return {
      sitePhotos: await this.getSitePhotos(),
      packages: await this.getPackages(),
    };
  },

  // === SLOTS & BOOKINGS ===
  async getBlockedSlotsByDate() {
    const [rows] = await pool.query(
      'SELECT booking_date, slot_id FROM blocked_slots ORDER BY booking_date ASC, slot_id ASC'
    );
    const map = {};
    for (const row of rows) {
      const dateStr = String(row.booking_date).slice(0, 10);
      if (!map[dateStr]) map[dateStr] = [];
      map[dateStr].push(Number(row.slot_id));
    }
    return map;
  },

  async getOccupiedSlotsByDate(includeCustomerName = false) {
    const [rows] = await pool.query(
      `SELECT bs.booking_date, bs.slot_id, bs.booking_id, b.customer_name
       FROM studio_booking_slots bs
       JOIN studio_bookings b ON b.id = bs.booking_id
       WHERE b.status <> 'cancelled'`
    );
    const map = {};
    for (const row of rows) {
      const dateStr = String(row.booking_date).slice(0, 10);
      if (!map[dateStr]) map[dateStr] = [];
      map[dateStr].push(
        includeCustomerName
          ? {
              slotId: Number(row.slot_id),
              bookingId: row.booking_id,
              customerName: row.customer_name,
            }
          : { slotId: Number(row.slot_id) }
      );
    }
    return map;
  },

  async toggleBlockedSlot(dateStr, slotId) {
    const [booked] = await pool.query(
      `SELECT 1 FROM studio_booking_slots WHERE booking_date = ? AND slot_id = ? LIMIT 1`,
      [dateStr, slotId]
    );
    if (booked.length > 0) {
      throw Object.assign(new Error('Jam ini sudah dipesan pelanggan dan tidak bisa diubah.'), {
        statusCode: 409,
      });
    }

    const [existing] = await pool.query(
      `SELECT 1 FROM blocked_slots WHERE booking_date = ? AND slot_id = ? LIMIT 1`,
      [dateStr, slotId]
    );
    if (existing.length > 0) {
      await pool.query(
        `DELETE FROM blocked_slots WHERE booking_date = ? AND slot_id = ?`,
        [dateStr, slotId]
      );
    } else {
      await pool.query(
        `INSERT INTO blocked_slots (booking_date, slot_id) VALUES (?, ?)`,
        [dateStr, slotId]
      );
    }
    return this.getBlockedSlotsByDate();
  },

  async openScheduleRange(fromDateStr, toDateStr) {
    const start = fromDateStr <= toDateStr ? fromDateStr : toDateStr;
    const end = fromDateStr <= toDateStr ? toDateStr : fromDateStr;
    await pool.query(
      `DELETE FROM blocked_slots WHERE booking_date >= ? AND booking_date <= ?`,
      [start, end]
    );
    return this.getBlockedSlotsByDate();
  },

  async listOrdersForUser(user) {
    if (!user) return [];
    const roleLower = String(user.role || '').toLowerCase();
    const isStaff =
      roleLower === 'admin' ||
      roleLower === 'fotografer' ||
      roleLower === 'photographer' ||
      roleLower === 'admin & fotografer';

    if (isStaff) {
      const [rows] = await pool.query(
        'SELECT * FROM studio_bookings ORDER BY created_at DESC'
      );
      return rows.map(mapBookingRow);
    }

    const [rows] = await pool.query(
      `SELECT * FROM studio_bookings
       WHERE user_id = ? OR LOWER(customer_email) = LOWER(?)
       ORDER BY created_at DESC`,
      [user.id, user.email]
    );
    return rows.map(mapBookingRow);
  },

  async getBookingById(id) {
    const [rows] = await pool.query('SELECT * FROM studio_bookings WHERE id = ? LIMIT 1', [id]);
    return rows[0] ? mapBookingRow(rows[0]) : null;
  },

  async createBookingTransactional({ user, packageId, dateStr, slotIds, notes }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Cek blocked slots
      const [blocked] = await conn.query(
        `SELECT slot_id FROM blocked_slots WHERE booking_date = ? AND slot_id IN (?)`,
        [dateStr, slotIds]
      );
      if (blocked.length > 0) {
        throw Object.assign(
          new Error('Salah satu jam yang dipilih sedang ditutup oleh studio.'),
          { statusCode: 409 }
        );
      }

      // Ambil harga resmi dari DB (anti manipulasi harga client)
      const [pkgRows] = await conn.query(
        'SELECT * FROM studio_packages WHERE id = ? LIMIT 1',
        [packageId]
      );
      if (!pkgRows[0]) {
        throw Object.assign(new Error('Paket foto tidak ditemukan.'), { statusCode: 404 });
      }
      const pkg = mapPackageRow(pkgRows[0]);
      const totalHours = slotIds.length;
      const totalPrice = totalHours * pkg.pricePerHour;

      const orderId = `ES-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      const createdLabel = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      });

      await conn.query(
        `INSERT INTO studio_bookings
         (id, user_id, customer_name, customer_email, customer_phone, package_id, package_name,
          booking_date, slot_ids, total_hours, total_price, notes, status, payment_method, paid_at, drive_link, created_label)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unpaid', '', '', '', ?)`,
        [
          orderId,
          user.id,
          user.name,
          user.email,
          user.phone || '',
          pkg.id,
          pkg.name,
          dateStr,
          JSON.stringify(slotIds),
          totalHours,
          totalPrice,
          notes || '',
          `Hari ini, ${createdLabel} WIB`,
        ]
      );

      // Kunci setiap slot di studio_booking_slots (PRIMARY KEY mencegah double-booking)
      for (const sId of slotIds) {
        await conn.query(
          `INSERT INTO studio_booking_slots (booking_date, slot_id, booking_id) VALUES (?, ?, ?)`,
          [dateStr, sId, orderId]
        );
      }

      await conn.commit();
      return this.getBookingById(orderId);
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

  async payBooking(orderId, paymentMethod) {
    const paidLabel = `Hari ini, ${new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    })} WIB`;
    await pool.query(
      `UPDATE studio_bookings SET status = 'confirmed', payment_method = ?, paid_at = ? WHERE id = ?`,
      [paymentMethod || 'QRIS', paidLabel, orderId]
    );
    return this.getBookingById(orderId);
  },

  async cancelBooking(orderId) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(`UPDATE studio_bookings SET status = 'cancelled' WHERE id = ?`, [
        orderId,
      ]);
      await conn.query(`DELETE FROM studio_booking_slots WHERE booking_id = ?`, [orderId]);
      await conn.commit();
      return this.getBookingById(orderId);
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  },

  async updateBookingDriveLink(orderId, driveLink) {
    await pool.query(`UPDATE studio_bookings SET drive_link = ? WHERE id = ?`, [
      driveLink || '',
      orderId,
    ]);
    return this.getBookingById(orderId);
  },

  async completeBooking(orderId, driveLink) {
    await pool.query(
      `UPDATE studio_bookings SET status = 'completed', drive_link = ? WHERE id = ?`,
      [driveLink || '', orderId]
    );
    return this.getBookingById(orderId);
  },
};
