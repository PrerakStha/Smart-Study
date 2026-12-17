export async function updateProfileRequest(data) {
  const res = await api.put("/auth/profile", data);
  return res.data;
}

export async function changePasswordRequest(data) {
  const res = await api.put("/auth/password", data);
  return res.data;
}