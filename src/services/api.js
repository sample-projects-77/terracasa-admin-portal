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

// Admin login
export async function adminLogin(email, password) {
  const { data } = await api.post('/admin/login', { email, password });
  if (data.error) throw new Error(data.error);
  return data.data;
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

export default api;
