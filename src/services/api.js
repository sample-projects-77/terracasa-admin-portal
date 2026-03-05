import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5002';
const ADMIN_TOKEN_KEY = 'terracasa_admin_token';

const api = axios.create({
  baseURL: `${baseURL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

// Restore token from localStorage on load so requests after refresh have the header
try {
  const stored = typeof localStorage !== 'undefined' && localStorage.getItem(ADMIN_TOKEN_KEY);
  if (stored) {
    api.defaults.headers.common['Authorization'] = `Bearer ${stored}`;
  }
} catch (_) {}

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
}

// Helper: get user-facing error from axios error or response
function getErrorMessage(err, fallback) {
  const msg = err.response?.data?.error;
  if (typeof msg === 'string' && msg.trim()) return msg;
  return fallback || err.message || 'Something went wrong';
}

// Admin login
export async function adminLogin(email, password) {
  try {
    const { data } = await api.post('/admin/login', { email, password });
    if (data.error) throw new Error(data.error);
    return data.data;
  } catch (err) {
    throw new Error(getErrorMessage(err, 'Invalid email or password'));
  }
}

// Admin: list all partners
export async function getPartners() {
  const { data } = await api.get('/admin/partners');
  if (data.error) throw new Error(data.error);
  return data.data;
}

// Admin: verify partner
export async function verifyPartner(partnerId) {
  const { data } = await api.patch(`/admin/partners/${partnerId}/verify`);
  if (data.error) throw new Error(data.error);
  return data.data;
}

// Admin: block or unblock partner
export async function blockPartner(partnerId, blocked) {
  const { data } = await api.patch(`/admin/partners/${partnerId}/block`, { blocked });
  if (data.error) throw new Error(data.error);
  return data.data;
}

// --- Auth (shared: works with admin JWT) ---
export async function getMe() {
  const { data } = await api.get('/me');
  if (data.error) throw new Error(data.error);
  return data.data;
}

export async function forgotPassword(email) {
  const { data } = await api.post('/auth/forgot-password', { email });
  if (data.error) throw new Error(data.error);
  return data.data;
}

export async function verifyResetCode(email, code) {
  const { data } = await api.post('/auth/verify-code', { email, code });
  if (data.error) throw new Error(data.error);
  return data.data;
}

export async function resetPassword(email, code, newPassword) {
  const { data } = await api.post('/auth/reset-password', { email, code, newPassword });
  if (data.error) throw new Error(data.error);
  return data.data;
}

export async function changePassword(oldPassword, newPassword) {
  const { data } = await api.put('/auth/change-password', { oldPassword, newPassword });
  if (data.error) throw new Error(data.error);
  return data.data;
}

export async function updateProfile(payload) {
  const { data } = await api.patch('/me', payload);
  if (data.error) throw new Error(data.error);
  return data.data;
}

export async function uploadProfileAvatar(file) {
  try {
    const formData = new FormData();
    formData.append('avatar', file);
    const { data } = await api.request({
      method: 'POST',
      url: '/me/avatar',
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (data.error) throw new Error(data.error);
    return data.data;
  } catch (err) {
    throw new Error(getErrorMessage(err, 'Failed to upload image.'));
  }
}

export default api;
