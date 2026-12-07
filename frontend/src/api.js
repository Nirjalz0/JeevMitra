
 const API_URL =
  (import.meta.env && import.meta.env.VITE_API_URL) ||
  'http://127.0.0.1:8000/api';

const ACCESS_KEY = 'jm_access';
const REFRESH_KEY = 'jm_refresh';
const USER_KEY = 'jm_user';

export const tokens = {
  get access() {
    return localStorage.getItem(ACCESS_KEY);
  },
  get refresh() {
    return localStorage.getItem(REFRESH_KEY);
  },
  save({ access, refresh }) {
    if (access) localStorage.setItem(ACCESS_KEY, access);
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export class ApiError extends Error {
  constructor(status, data) {
    super((data && data.detail) || 'Request failed');
    this.status = status; // 0 means the server could not be reached
    this.data = data;
  }
}

async function send(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && tokens.access) headers.Authorization = `Bearer ${tokens.access}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, {
      detail: 'Cannot reach the server. Check that the backend is running.',
    });
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // some responses have no body
  }
  return { response, data };
}

async function refreshAccessToken() {
  if (!tokens.refresh) return false;
  const { response, data } = await send('/token/refresh/', {
    method: 'POST',
    body: { refresh: tokens.refresh },
  });
  if (!response.ok) return false;
  tokens.save(data);
  return true;
}


async function request(path, options = {}) {

  let { response, data } = await send(path, options);

  // If access token expires, try refreshing it.
  if (
    response.status === 401 &&
    options.auth &&
    tokens.refresh
  ) {

    const refreshed = await refreshAccessToken();

    if (refreshed) {

      // Retry the original request once.
      ({ response, data } = await send(path, options));

    } else {

      // Both tokens are invalid or expired.
      tokens.clear();

      window.dispatchEvent(
        new Event('auth-expired')
      );

      throw new ApiError(401, {
        detail: 'Your session has expired. Please log in again.',
      });

    }
  }

  if (!response.ok) {

    throw new ApiError(
      response.status,
      data || {
        detail: 'An unexpected server error occurred.',
      }
    );

  }

  return data;
}
// ---------- API calls ----------

export const registerUser = (payload) =>
  request('/register/', { method: 'POST', body: payload });

export async function loginUser(username, password) {
  const data = await request('/login/', {
    method: 'POST',
    body: { username, password },
  });
  tokens.save(data);
  const user = {
    id: data.id,
    username: data.username,
    role: data.role,
    is_verified: data.is_verified,
  };
  saveUser(user);
  return user;
}

export const fetchMe = () => request('/me/', { auth: true });

export async function logoutUser() {
  try {
    if (tokens.refresh) {
      await request('/logout/', {
        method: 'POST',
        auth: true,
        body: { refresh: tokens.refresh },
      });
    }
  } catch {
    // even if the server call fails, the user must be logged out locally
  }
  tokens.clear();
}

// Turns a Django REST Framework error into { fields: {...}, general: '...' }
export function parseError(error) {
  const result = { fields: {}, general: '' };
  const data = error && error.data;

  if (!data || typeof data !== 'object') {
    result.general = (error && error.message) || 'Something went wrong.';
    return result;
  }

  for (const [key, value] of Object.entries(data)) {
    const text = Array.isArray(value) ? value.join(' ') : String(value);
    if (key === 'detail' || key === 'non_field_errors') result.general = text;
    else result.fields[key] = text;
  }
  return result;
}
// Change Password
export const changePassword = (payload) =>
  request('/password/change/', {
    method: 'POST',
    body: payload,
    auth: true,
  });
// View Profile
export const getProfile = () =>
  request('/me/', {
    auth: true,
  });

// Update Profile
export const updateProfile = (payload) =>
  request('/me/', {
    method: 'PATCH',
    body: payload,
    auth: true,
  });
  // Request password reset email
export const requestPasswordReset = (email) =>
  request('/password/reset/', {
    method: 'POST',
    body: { email },
  });

// Confirm password reset
export const confirmPasswordReset = (payload) =>
  request('/password/reset/confirm/', {
    method: 'POST',
    body: payload,
  });

 // Admin Dashboard

export const getAdminDashboard = () =>
  request('/admin/dashboard/', {
    auth: true,
  });

// View individual user

export const getAdminUser = (id) =>
  request(`/admin-api/users/${id}/`, {
    auth: true,
  });


// Update user

export const updateAdminUser = (id, payload) =>
  request(`/admin-api/users/${id}/`, {
    method: 'PATCH',
    body: payload,
    auth: true,
  });


// Activate / Deactivate user

export const toggleAdminUserStatus = (id) =>
  request(`/admin-api/users/${id}/toggle-status/`, {
    method: 'POST',
    auth: true,
  }); 

// Get all rescue cases
export const getCases = () =>
  request('/cases/', {
    auth: true,
  });

// Accept a rescue case
export const acceptCase = (id) =>
  request(`/api/cases/${id}/accept/`, {
    method: 'POST',
    auth: true,
  });

// Update rescue status
export const updateCaseStatus = (id, status) =>
  request(`/api/cases/${id}/update_status/`, {
    method: 'PATCH',
    body: { status },
    auth: true,
  });

// Get individual case
export const getCaseDetails = (id) =>
  request(`/api/cases/${id}/`, {
    auth: true,
  });
export const verifyUser = (id) =>
  request(`/users/${id}/verify/`, {
    method: 'POST',
    auth: true,
  });