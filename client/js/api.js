const TOKEN_KEY = 'sm.token';
const USER_KEY = 'sm.user';

const auth = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getUser: () => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  set: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  updateUser: (patch) => {
    const u = auth.getUser();
    if (!u) return;
    localStorage.setItem(USER_KEY, JSON.stringify({ ...u, ...patch }));
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  isLoggedIn: () => Boolean(localStorage.getItem(TOKEN_KEY)),
};

async function api(path, { method = 'GET', body, formData, requireAuth = false } = {}) {
  const headers = {};
  const token = auth.getToken();

  if (requireAuth && !token) throw new Error('Not authenticated');
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(`${window.APP_CONFIG.API_BASE}${path}`, {
    method,
    headers,
    body: payload,
  });

  if (res.status === 401 && token) {
    auth.clear();
    window.location.href = '/login.html';
    return;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d`;
  return new Date(iso).toLocaleDateString();
}

function avatarSrc(url) {
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;
  return `${window.APP_CONFIG.API_BASE}${url}`;
}

function avatarHtml(user, size = 'sm') {
  const cls = size === 'lg' ? 'avatar avatar-lg' : size === 'md' ? 'avatar' : 'avatar avatar-sm';
  const src = avatarSrc(user.avatarUrl);
  if (src) {
    return `<div class="${cls} avatar-img"><img src="${escapeHtml(src)}" alt="" /></div>`;
  }
  const initial = (user.username || '?')[0].toUpperCase();
  return `<div class="${cls}">${escapeHtml(initial)}</div>`;
}

window.auth = auth;
window.api = api;
window.escapeHtml = escapeHtml;
window.timeAgo = timeAgo;
window.avatarSrc = avatarSrc;
window.avatarHtml = avatarHtml;
