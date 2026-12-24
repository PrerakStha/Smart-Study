import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { TOKEN_KEY } from '../api/axios';
import * as authApi from '../api/auth.api';
import * as profileApi from '../api/profile.api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check for an existing session

  // Restore the session on page refresh
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);

      return;
    }
    authApi
      .getMe()
      .then((res) => setUser(res.data.data.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = useCallback((res) => {
    const { user: u, token } = res.data.data;
    localStorage.setItem(TOKEN_KEY, token);
    setUser(u);
    return u;
  }, []);


  const login = useCallback(
    async (credentials) => saveSession(await authApi.loginUser(credentials)),
    [saveSession]
  );

  const register = useCallback(
    async (details) => saveSession(await authApi.registerUser(details)),
    [saveSession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (payload) => {

    const res = await authApi.updateProfile(payload);
    const updated = res.data.data.user;
    setUser(updated);
    return updated;
  }, []);

  const changePassword = useCallback(async (payload) => {
    await authApi.changePassword(payload);
  }, []);

  const changeEmail = useCallback(async (payload) => {
    const updated = await profileApi.changeEmail(payload);
    setUser(updated);
    return updated;
  }, []);


  const deleteAccount = useCallback(async (payload) => {
    await profileApi.deleteAccount(payload);
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      changeEmail,

      deleteAccount,
    }),
    [user, loading, login, register, logout, updateProfile, changePassword, changeEmail, deleteAccount]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}