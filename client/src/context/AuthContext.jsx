import { createContext, useEffect, useState } from "react";
import {
  registerRequest,
  loginRequest,
  getMeRequest,
  updateProfileRequest,
  changePasswordRequest,
} from "../api/authService.js";
import { TOKEN_KEY } from "../api/axios.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // on first load, restore the user if a token is saved
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false);
      return;
    }

    getMeRequest()
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  // shared by login and register
  function saveSession(data) {
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  }

  async function login(credentials) {
    return saveSession(await loginRequest(credentials));
  }

  async function register(details) {
    return saveSession(await registerRequest(details));
  }

  async function updateProfile(details) {
    const data = await updateProfileRequest(details);
    setUser(data.user);
    return data.user;
  }

  function changePassword(passwords) {
    return changePasswordRequest(passwords);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  const value = {
    user,
    loading,
    login,
    register,
    updateProfile,
    changePassword,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { useAuth } from "../hooks/useAuth.js";