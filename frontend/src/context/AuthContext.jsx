import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  changeUserPassword,
  clearAuthStorage,
  deleteRegisteredUser,
  fetchCurrentUser,
  getStoredSession,
  listRegisteredUsers,
  loginUser,
  logoutUser,
  registerUser,
  updateRegisteredUserRole,
  updateUserProfile,
} from '../services/authService';
import { showSuccessPopup } from '../utils/successPopup';

const AuthContext = createContext(null);

function isAdminOnly(role) {
  const r = String(role || '').toLowerCase();
  return r === 'admin' || r === 'admin & fotografer';
}

export function AuthProvider({ children }) {
  const initial = getStoredSession();
  const [user, setUser] = useState(initial.user);
  const [token, setToken] = useState(initial.token);
  const [authError, setAuthError] = useState('');
  const [teamUsers, setTeamUsers] = useState([]);

  const clearAuthError = () => setAuthError('');

  const refreshUsersList = useCallback(async () => {
    if (!user || !isAdminOnly(user.role)) {
      setTeamUsers([]);
      return [];
    }
    try {
      const list = await listRegisteredUsers();
      setTeamUsers(list);
      return list;
    } catch {
      return [];
    }
  }, [user]);

  // Verifikasi token tersimpan terhadap server saat aplikasi dibuka & saat tab fokus kembali
  useEffect(() => {
    if (!token) return;
    let active = true;
    const syncSession = () => {
      fetchCurrentUser()
        .then((freshUser) => {
          if (active) setUser(freshUser);
        })
        .catch((err) => {
          if (active && (err?.status === 401 || err?.status === 403)) {
            clearAuthStorage();
            setUser(null);
            setToken(null);
          }
        });
    };
    syncSession();
    window.addEventListener('focus', syncSession);
    return () => {
      active = false;
      window.removeEventListener('focus', syncSession);
    };
  }, [token]);

  useEffect(() => {
    if (user && isAdminOnly(user.role)) {
      let active = true;
      listRegisteredUsers()
        .then((list) => {
          if (active) setTeamUsers(list);
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }
    return undefined;
  }, [user]);

  const register = async (formData) => {
    clearAuthStorage();
    setUser(null);
    setToken(null);
    setTeamUsers([]);
    setAuthError('');

    try {
      const session = await registerUser(formData);
      setUser(session.user);
      setToken(session.token);
      return session.user;
    } catch (error) {
      const message = error?.message || 'Pendaftaran gagal. Silakan coba lagi.';
      setAuthError(message);
      setUser(null);
      setToken(null);
      throw error;
    }
  };

  const login = async (credentials) => {
    clearAuthStorage();
    setUser(null);
    setToken(null);
    setTeamUsers([]);
    setAuthError('');

    try {
      const session = await loginUser(credentials);
      setUser(session.user);
      setToken(session.token);
      return session.user;
    } catch (error) {
      const message = error?.message || 'Gagal masuk ke akun.';
      setAuthError(message);
      setUser(null);
      setToken(null);
      throw error;
    }
  };

  const changeUserRole = async (userId, newRole) => {
    const nextUsers = await updateRegisteredUserRole(userId, newRole);
    setTeamUsers(nextUsers);
    if (user && user.id === userId) {
      setUser((prev) => (prev ? { ...prev, role: newRole } : prev));
    }
    showSuccessPopup('Peran akun berhasil diperbarui.');
    return nextUsers;
  };

  const deleteUser = async (userId) => {
    const nextUsers = await deleteRegisteredUser(userId);
    setTeamUsers(nextUsers);
    showSuccessPopup('Akun berhasil dihapus.');
    return nextUsers;
  };

  const updateProfile = async (profileData) => {
    if (!user?.id) {
      throw new Error('Silakan masuk ke akun terlebih dahulu.');
    }
    const result = await updateUserProfile(profileData);
    setUser(result.user);
    if (isAdminOnly(result.user.role)) {
      refreshUsersList();
    }
    showSuccessPopup('Profil berhasil diperbarui.');
    return result.user;
  };

  const changePassword = async (passwordData) => {
    if (!user?.id) {
      throw new Error('Silakan masuk ke akun terlebih dahulu.');
    }
    const result = await changeUserPassword(passwordData);
    showSuccessPopup('Kata sandi berhasil diperbarui.');
    return result;
  };

  const logout = () => {
    logoutUser();
    setUser(null);
    setToken(null);
    setTeamUsers([]);
    setAuthError('');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        authError,
        teamUsers,
        clearAuthError,
        refreshUsersList,
        register,
        login,
        changeUserRole,
        deleteUser,
        updateProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}
