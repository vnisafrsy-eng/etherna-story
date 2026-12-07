import { createContext, useContext, useState } from 'react';
import {
  changeUserPassword,
  clearAuthStorage,
  deleteRegisteredUser,
  getStoredSession,
  listRegisteredUsers,
  loginDemoAccount,
  loginUser,
  logoutUser,
  registerUser,
  updateRegisteredUserRole,
  updateUserProfile,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initial = getStoredSession();
  const [user, setUser] = useState(initial.user);
  const [token, setToken] = useState(initial.token);
  const [authError, setAuthError] = useState('');
  const [teamUsers, setTeamUsers] = useState(() => listRegisteredUsers());

  const clearAuthError = () => setAuthError('');

  const refreshUsersList = () => {
    setTeamUsers(listRegisteredUsers());
  };

  const register = async (formData) => {
    // Reset state & storage terlebih dahulu agar akun lama tidak terbawa
    clearAuthStorage();
    setUser(null);
    setToken(null);
    setAuthError('');

    try {
      const session = await registerUser(formData);
      setUser(session.user);
      setToken(session.token);
      refreshUsersList();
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

  const loginAsDemo = (roleType = 'customer') => {
    setAuthError('');
    const session = loginDemoAccount(roleType);
    setUser(session.user);
    setToken(session.token);
    return session.user;
  };

  const changeUserRole = (userId, newRole) => {
    const nextUsers = updateRegisteredUserRole(userId, newRole);
    setTeamUsers(nextUsers);
    if (user && user.id === userId) {
      setUser((prev) => (prev ? { ...prev, role: newRole } : prev));
    }
  };

  const deleteUser = (userId) => {
    const nextUsers = deleteRegisteredUser(userId, user?.id);
    setTeamUsers(nextUsers);
    return nextUsers;
  };

  const updateProfile = async (profileData) => {
    if (!user?.id) {
      throw new Error('Silakan masuk ke akun terlebih dahulu.');
    }
    const result = await updateUserProfile(user.id, profileData);
    setUser(result.user);
    setTeamUsers(result.users);
    return result.user;
  };

  const changePassword = async (passwordData) => {
    if (!user?.id) {
      throw new Error('Silakan masuk ke akun terlebih dahulu.');
    }
    return changeUserPassword(user.id, passwordData);
  };

  const logout = () => {
    logoutUser();
    setUser(null);
    setToken(null);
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
        register,
        login,
        loginAsDemo,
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
