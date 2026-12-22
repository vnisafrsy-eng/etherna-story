export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const TOKEN_KEY = 'etherna_auth_token';

export async function apiRequest(path, options = {}) {
  const token = sessionStorage.getItem(TOKEN_KEY);
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke server backend. Pastikan server berjalan di port 5000.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Abaikan jika respons bukan JSON
  }

  if (!response.ok) {
    const err = new Error(
      data?.message || `Permintaan gagal dengan status ${response.status}`
    );
    err.status = response.status;
    throw err;
  }

  return data;
}

export const apiService = {
  checkHealth() {
    return apiRequest('/health');
  },
  getStories() {
    return apiRequest('/stories');
  },
};
