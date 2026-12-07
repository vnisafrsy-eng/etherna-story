import { apiRequest } from './api';

const TOKEN_KEY = 'etherna_auth_token';
const USER_KEY = 'etherna_auth_user';

const LEGACY_KEYS = [
  'token',
  'user',
  'currentUser',
  'authUser',
  'etherna_session',
  'etherna_users_registry',
  'etherna_users_registry_v2',
  TOKEN_KEY,
  USER_KEY,
];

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

function saveSession(token, user) {
  const safeUser = sanitizeUser(user);
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export async function fetchCurrentUser() {
  const res = await apiRequest('/auth/me');
  const token = localStorage.getItem(TOKEN_KEY);
  const safeUser = saveSession(token, res.user);
  return safeUser;
}

export async function registerUser({ name, email, phone, password }) {
  // Bersihkan seluruh sisa sesi lama sebelum mendaftarkan akun baru
  clearAuthStorage();

  const res = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, password }),
  });

  const safeUser = saveSession(res.token, res.user);
  return { user: safeUser, token: res.token };
}

export async function loginUser({ email, password }) {
  clearAuthStorage();

  const res = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  const safeUser = saveSession(res.token, res.user);
  return { user: safeUser, token: res.token };
}

export async function loginDemoAccount(roleType = 'customer') {
  const credentials =
    roleType === 'admin'
      ? { email: 'uda@ethernastory.id', password: 'Studio123!' }
      : roleType === 'fotografer'
        ? { email: 'arisudana@ethernastory.id', password: 'Studio123!' }
        : { email: 'siti@mahasiswa.ac.id', password: 'Password123!' };

  return loginUser(credentials);
}

export function logoutUser() {
  clearAuthStorage();
}

export async function updateUserProfile({ name, email, phone, avatar }) {
  const res = await apiRequest('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify({ name, email, phone, avatar }),
  });
  const token = localStorage.getItem(TOKEN_KEY);
  const safeUser = saveSession(token, res.user);
  return { user: safeUser };
}

export async function changeUserPassword({ currentPassword, newPassword }) {
  await apiRequest('/auth/password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  return true;
}

export async function listRegisteredUsers() {
  const res = await apiRequest('/users');
  return (res.users || []).map(sanitizeUser);
}

export async function updateRegisteredUserRole(userId, newRole) {
  const res = await apiRequest(`/users/${encodeURIComponent(userId)}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role: newRole }),
  });
  return (res.users || []).map(sanitizeUser);
}

export async function deleteRegisteredUser(userId) {
  const res = await apiRequest(`/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
  return (res.users || []).map(sanitizeUser);
}
