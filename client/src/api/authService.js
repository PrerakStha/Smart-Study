import api from "./axios.js";

export async function registerRequest(details) {
  const res = await api.post("/auth/register", {
    ...details,
    // the backend requires this; the form has already checked they match
    confirmPassword: details.confirmPassword ?? details.password,
  });
  return res.data;
}

export async function loginRequest(credentials) {
  const res = await api.post("/auth/login", credentials);
  return res.data;
}

export async function getMeRequest() {
  const res = await api.get("/auth/me");
  return res.data;
}

export async function updateProfileRequest(details) {
  const res = await api.put("/auth/profile", details);
  return res.data;
}

export async function changePasswordRequest(passwords) {
  const res = await api.put("/auth/password", passwords);
  return res.data;
}