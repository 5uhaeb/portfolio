export const API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const TOKEN_KEY = 'portfolio_token';
let client;

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* Storage is unavailable. */ }
  }
  window.dispatchEvent(new Event('portfolio-auth-changed'));
}

async function getClient() {
  if (!API_URL) throw new Error('Set VITE_API_URL to use the portfolio editor.');
  client ??= import('axios').then(({ default: axios }) => {
    const instance = axios.create({ baseURL: `${API_URL}/api`, timeout: 8000 });
    instance.interceptors.request.use(config => {
      const token = getToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });
    instance.interceptors.response.use(response => response, error => {
      if (error?.response?.status === 401) setToken(null);
      return Promise.reject(error);
    });
    return instance;
  }).catch(error => {
    client = undefined;
    throw error;
  });
  return client;
}

export const api = {
  get: (...args) => getClient().then(instance => instance.get(...args)),
  post: (...args) => getClient().then(instance => instance.post(...args)),
  put: (...args) => getClient().then(instance => instance.put(...args)),
  delete: (...args) => getClient().then(instance => instance.delete(...args)),
};
