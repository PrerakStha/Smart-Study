import { createContext, useContext, useEffect, useState } from "react";
import {
  registerRequest,
  loginRequest,
  getMeRequest,
  updateProfileRequest,
  changePasswordRequest,
} from "../api/authService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // on first load, restore the user if a token is saved

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    getMeRequest()
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(credentials) {
    const data = await loginRequest(credentials);
    localStorage.setItem("token", data.token);

    setUser(data.user);
    return data.user;
  }

  async function register(details) {
    const data = await registerRequest(details);
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  }

  async function updateProfile(details) {
    const data = await updateProfileRequest(details);
    setUser(data.user);
    return data.user;
  }


  async function changePassword(passwords) {
    return changePasswordRequest(passwords);
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,

        register,
        updateProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}