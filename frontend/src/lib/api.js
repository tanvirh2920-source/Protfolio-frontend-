const API_URL = import.meta.env.VITE_API_URL || '';

async function request(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;

  const { body, headers: extraHeaders, ...rest } = options;

  const config = {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
  };

  if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, config);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || data.errors?.[0]?.message || 'Something went wrong');
  }
  return data;
}

function authHeaders() {
  const token = localStorage.getItem('admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ─── Public ──────────────────────────────────────────────────
export const getProjects   = ()     => request('/api/projects');
export const getSettings   = ()     => request('/api/settings');
export const getSkills     = ()     => request('/api/skills');
export const getEducation  = ()     => request('/api/education');
export const getExperience = ()     => request('/api/experience');
export const getServices   = ()     => request('/api/services');
export const submitMessage = (data) =>
  request('/api/messages', { method: 'POST', body: data });

// ─── Admin Auth ──────────────────────────────────────────────
export const adminLogin = (credentials) =>
  request('/api/admin/login', { method: 'POST', body: credentials });

// ─── Admin Settings ──────────────────────────────────────────
export const adminUpdateSettings = (data) =>
  request('/api/admin/settings', { method: 'PUT', body: data, headers: authHeaders() });

// ─── Upload ──────────────────────────────────────────────────
export async function adminUploadAvatar(file) {
  const token = localStorage.getItem('admin_token');
  const formData = new FormData();
  formData.append('avatar', file);
  const response = await fetch(`${API_URL}/api/upload/avatar`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,  // no Content-Type header — browser sets multipart boundary
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Upload failed');
  return data; // { success: true, url: '/uploads/avatar-xxx.jpg' }
}

// ─── Admin Account ───────────────────────────────────────────
export const adminUpdateAccount = (data) =>
  request('/api/admin/account', { method: 'PUT', body: data, headers: authHeaders() });

// ─── Admin Skills ────────────────────────────────────────────
export const adminCreateSkill = (data) =>
  request('/api/admin/skills', { method: 'POST', body: data, headers: authHeaders() });
export const adminUpdateSkill = (id, data) =>
  request(`/api/admin/skills/${id}`, { method: 'PUT', body: data, headers: authHeaders() });
export const adminDeleteSkill = (id) =>
  request(`/api/admin/skills/${id}`, { method: 'DELETE', headers: authHeaders() });

// ─── Admin Projects ──────────────────────────────────────────
export const adminGetProjects = () =>
  request('/api/admin/projects', { headers: authHeaders() });
export const adminCreateProject = (data) =>
  request('/api/admin/projects', { method: 'POST', body: data, headers: authHeaders() });
export const adminUpdateProject = (id, data) =>
  request(`/api/admin/projects/${id}`, { method: 'PUT', body: data, headers: authHeaders() });
export const adminDeleteProject = (id) =>
  request(`/api/admin/projects/${id}`, { method: 'DELETE', headers: authHeaders() });

// ─── Admin Messages ──────────────────────────────────────────
export const adminGetMessages = () =>
  request('/api/admin/messages', { headers: authHeaders() });
export const adminToggleRead = (id) =>
  request(`/api/admin/messages/${id}`, { method: 'PATCH', headers: authHeaders() });
export const adminDeleteMessage = (id) =>
  request(`/api/admin/messages/${id}`, { method: 'DELETE', headers: authHeaders() });

// ─── Admin Education ─────────────────────────────────────────
export const adminCreateEducation = (data) =>
  request('/api/admin/education', { method: 'POST', body: data, headers: authHeaders() });
export const adminUpdateEducation = (id, data) =>
  request(`/api/admin/education/${id}`, { method: 'PUT', body: data, headers: authHeaders() });
export const adminDeleteEducation = (id) =>
  request(`/api/admin/education/${id}`, { method: 'DELETE', headers: authHeaders() });

// ─── Admin Experience ────────────────────────────────────────
export const adminCreateExperience = (data) =>
  request('/api/admin/experience', { method: 'POST', body: data, headers: authHeaders() });
export const adminUpdateExperience = (id, data) =>
  request(`/api/admin/experience/${id}`, { method: 'PUT', body: data, headers: authHeaders() });
export const adminDeleteExperience = (id) =>
  request(`/api/admin/experience/${id}`, { method: 'DELETE', headers: authHeaders() });

// ─── Admin Services ──────────────────────────────────────────
export const adminCreateService = (data) =>
  request('/api/admin/services', { method: 'POST', body: data, headers: authHeaders() });
export const adminUpdateService = (id, data) =>
  request(`/api/admin/services/${id}`, { method: 'PUT', body: data, headers: authHeaders() });
export const adminDeleteService = (id) =>
  request(`/api/admin/services/${id}`, { method: 'DELETE', headers: authHeaders() });
