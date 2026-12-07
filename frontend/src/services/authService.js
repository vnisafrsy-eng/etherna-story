const TOKEN_KEY = 'etherna_auth_token';
const USER_KEY = 'etherna_auth_user';
const REGISTRY_KEY = 'etherna_users_registry_v2';

const LEGACY_KEYS = [
  'token',
  'user',
  'currentUser',
  'authUser',
  'etherna_session',
  'etherna_users_registry',
  TOKEN_KEY,
  USER_KEY,
];

const DEFAULT_USERS = [
  {
    id: 'admin-studio-1',
    name: 'Uda Admin',
    email: 'uda@ethernastory.id',
    phone: '081122334455',
    password: 'Studio123!',
    role: 'Admin',
    avatar: '',
  },
  {
    id: 'foto-studio-1',
    name: 'Arisudana',
    email: 'arisudana@ethernastory.id',
    phone: '081199887766',
    password: 'Studio123!',
    role: 'Fotografer',
    avatar: '',
  },
  {
    id: 'cust-demo-1',
    name: 'Siti Rahayu',
    email: 'siti@mahasiswa.ac.id',
    phone: '081298765432',
    password: 'Password123!',
    role: 'Pelanggan',
    avatar: '',
  },
  {
    id: 'cust-demo-2',
    name: 'Rian Saputra',
    email: 'rian.saputra@kampus.ac.id',
    phone: '085611223344',
    password: 'Password123!',
    role: 'Pelanggan',
    avatar: '',
  },
];

function getRegistry() {
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    if (!raw) {
      localStorage.setItem(REGISTRY_KEY, JSON.stringify(DEFAULT_USERS));
      return [...DEFAULT_USERS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_USERS];
  } catch {
    return [...DEFAULT_USERS];
  }
}

function saveRegistry(users) {
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(users));
}

function sanitizeUser(userRecord) {
  if (!userRecord) return null;
  return {
    id: userRecord.id,
    name: userRecord.name,
    email: userRecord.email,
    phone: userRecord.phone || '',
    role: userRecord.role || 'Pelanggan',
    avatar: userRecord.avatar || '',
  };
}

export function clearAuthStorage() {
  LEGACY_KEYS.forEach((key) => {
    if (key === 'etherna_users_registry') return;
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage access errors
    }
    try {
      sessionStorage.removeItem(key);
    } catch {
      // Ignore storage access errors
    }
  });
}

export function getStoredSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    if (!token || !rawUser) {
      return { user: null, token: null };
    }
    const parsedUser = JSON.parse(rawUser);
    if (!parsedUser || !parsedUser.email || !parsedUser.name) {
      clearAuthStorage();
      return { user: null, token: null };
    }
    return { user: sanitizeUser(parsedUser), token };
  } catch {
    clearAuthStorage();
    return { user: null, token: null };
  }
}

export function listRegisteredUsers() {
  return getRegistry().map(sanitizeUser);
}

export function updateRegisteredUserRole(userId, newRole) {
  const users = getRegistry();
  let updatedSafe = null;
  const next = users.map((u) => {
    if (u.id === userId) {
      const updated = { ...u, role: newRole };
      updatedSafe = sanitizeUser(updated);
      return updated;
    }
    return u;
  });
  saveRegistry(next);

  // Sinkronkan jika akun yang sedang login diubah perannya
  const current = getStoredSession();
  if (current.user && current.user.id === userId && updatedSafe) {
    localStorage.setItem(USER_KEY, JSON.stringify(updatedSafe));
  }

  return next.map(sanitizeUser);
}

export function deleteRegisteredUser(userId, currentUserId = null) {
  const users = getRegistry();
  const target = users.find((u) => u.id === userId);
  if (!target) {
    throw new Error('Akun pengguna tidak ditemukan.');
  }

  if (currentUserId && target.id === currentUserId) {
    throw new Error('Akun yang sedang Anda gunakan tidak dapat dihapus.');
  }

  if (String(target.role || '').toLowerCase() === 'admin') {
    const remainingAdmins = users.filter(
      (u) => u.id !== userId && String(u.role || '').toLowerCase() === 'admin'
    );
    if (remainingAdmins.length === 0) {
      throw new Error('Minimal harus ada 1 akun Admin yang tersisa.');
    }
  }

  const next = users.filter((u) => u.id !== userId);
  saveRegistry(next);
  return next.map(sanitizeUser);
}

export async function registerUser({ name, email, phone, password }) {
  // Bersihkan seluruh sisa sesi lama sebelum mendaftarkan akun baru
  clearAuthStorage();

  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPhone = (phone || '').trim();

  if (!cleanName) {
    throw new Error('Nama lengkap wajib diisi.');
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Masukkan alamat email yang valid.');
  }
  if (!password || password.length < 6) {
    throw new Error('Kata sandi minimal 6 karakter.');
  }

  const users = getRegistry();
  const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    throw new Error('Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.');
  }

  const newUserRecord = {
    id: `user-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    password,
    role: 'Pelanggan',
    avatar: '',
  };

  saveRegistry([...users, newUserRecord]);

  const safeUser = sanitizeUser(newUserRecord);
  const newToken = `eth_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

  localStorage.setItem(TOKEN_KEY, newToken);
  localStorage.setItem(USER_KEY, JSON.stringify(safeUser));

  return { user: safeUser, token: newToken };
}

export async function loginUser({ email, password }) {
  // Bersihkan sisa sesi lama sebelum login
  clearAuthStorage();

  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Email dan kata sandi wajib diisi.');
  }

  const users = getRegistry();
  const matched = users.find((u) => u.email.toLowerCase() === cleanEmail);

  if (!matched || matched.password !== password) {
    throw new Error('Email atau kata sandi salah. Silakan periksa kembali.');
  }

  const safeUser = sanitizeUser(matched);
  const newToken = `eth_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

  localStorage.setItem(TOKEN_KEY, newToken);
  localStorage.setItem(USER_KEY, JSON.stringify(safeUser));

  return { user: safeUser, token: newToken };
}

export function loginDemoAccount(roleType = 'customer') {
  clearAuthStorage();
  const users = getRegistry();
  const targetEmail =
    roleType === 'admin'
      ? 'uda@ethernastory.id'
      : roleType === 'fotografer'
        ? 'arisudana@ethernastory.id'
        : 'siti@mahasiswa.ac.id';
  const matched = users.find((u) => u.email === targetEmail) || DEFAULT_USERS[0];

  const safeUser = sanitizeUser(matched);
  const newToken = `eth_demo_${Date.now()}`;
  localStorage.setItem(TOKEN_KEY, newToken);
  localStorage.setItem(USER_KEY, JSON.stringify(safeUser));
  return { user: safeUser, token: newToken };
}

export function logoutUser() {
  clearAuthStorage();
}

export async function updateUserProfile(userId, { name, email, phone, avatar }) {
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPhone = (phone || '').trim();
  const cleanAvatar = (avatar || '').trim();

  if (!cleanName) {
    throw new Error('Nama lengkap wajib diisi.');
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Masukkan alamat email yang valid.');
  }

  const users = getRegistry();
  const currentIndex = users.findIndex((u) => u.id === userId);
  if (currentIndex === -1) {
    throw new Error('Akun tidak ditemukan.');
  }

  const duplicate = users.find(
    (u) => u.id !== userId && u.email.toLowerCase() === cleanEmail
  );
  if (duplicate) {
    throw new Error('Email tersebut sudah dipakai akun lain.');
  }

  const updatedRecord = {
    ...users[currentIndex],
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    avatar: cleanAvatar,
  };

  const nextUsers = [...users];
  nextUsers[currentIndex] = updatedRecord;
  saveRegistry(nextUsers);

  const safeUser = sanitizeUser(updatedRecord);
  const current = getStoredSession();
  if (current.user && current.user.id === userId) {
    localStorage.setItem(USER_KEY, JSON.stringify(safeUser));
  }

  return { user: safeUser, users: nextUsers.map(sanitizeUser) };
}

export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  if (!currentPassword) {
    throw new Error('Masukkan kata sandi saat ini terlebih dahulu.');
  }
  if (!newPassword || newPassword.length < 6) {
    throw new Error('Kata sandi baru minimal 6 karakter.');
  }
  if (currentPassword === newPassword) {
    throw new Error('Kata sandi baru harus berbeda dari kata sandi saat ini.');
  }

  const users = getRegistry();
  const currentIndex = users.findIndex((u) => u.id === userId);
  if (currentIndex === -1) {
    throw new Error('Akun tidak ditemukan.');
  }

  if (users[currentIndex].password !== currentPassword) {
    throw new Error('Kata sandi saat ini tidak sesuai.');
  }

  const nextUsers = [...users];
  nextUsers[currentIndex] = {
    ...users[currentIndex],
    password: newPassword,
  };
  saveRegistry(nextUsers);

  return true;
}
