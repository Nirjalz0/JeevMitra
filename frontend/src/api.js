// ============================================
// 🐾 JEEV MITRA - API CONFIGURATION
// ============================================

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8000/api';

const ACCESS_KEY = 'jm_access';
const REFRESH_KEY = 'jm_refresh';
const USER_KEY = 'jm_user';


// ============================================
// 🔐 TOKEN MANAGEMENT
// ============================================

export const tokens = {

  get access() {
    return localStorage.getItem(ACCESS_KEY);
  },

  get refresh() {
    return localStorage.getItem(REFRESH_KEY);
  },

  save({ access, refresh }) {
    if (access) {
      localStorage.setItem(ACCESS_KEY, access);
    }

    if (refresh) {
      localStorage.setItem(REFRESH_KEY, refresh);
    }
  },

  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  },

};


// ============================================
// 👤 USER STORAGE
// ============================================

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


// ============================================
// ❌ API ERROR HANDLING
// ============================================

export class ApiError extends Error {

  constructor(status, data) {

    super(data?.detail || 'Request failed');

    this.name = 'ApiError';
    this.status = status;
    this.data = data;

  }

}


// ============================================
// 🌐 SEND REQUEST
// Supports JSON and image uploads
// ============================================

async function send(path, options = {}) {

  const method = options.method || 'GET';
  const body = options.body;
  const auth = options.auth || false;

  const isFormData =
    typeof FormData !== 'undefined' &&
    body instanceof FormData;

  const headers = {};

  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth && tokens.access) {
    headers.Authorization = `Bearer ${tokens.access}`;
  }

  let response;

  try {

    response = await fetch(`${API_URL}${path}`, {

      method,

      headers,

      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),

    });

  } catch {

    throw new ApiError(0, {
      detail: 'Cannot reach the server. Check that Django is running.',
    });

  }

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  return { response, data };

}


// ============================================
// 🔄 REFRESH ACCESS TOKEN
// ============================================

async function refreshAccessToken() {

  if (!tokens.refresh) {
    return false;
  }

  try {

    const { response, data } = await send(
      '/token/refresh/',
      {
        method: 'POST',
        body: {
          refresh: tokens.refresh,
        },
      }
    );

    if (!response.ok || !data?.access) {
      return false;
    }

    tokens.save(data);

    return true;

  } catch {

    return false;

  }

}


// ============================================
// 📡 MAIN REQUEST FUNCTION
// ============================================

async function request(path, options = {}) {

  let result = await send(path, options);

  if (
    result.response.status === 401 &&
    options.auth &&
    tokens.refresh
  ) {

    const refreshed = await refreshAccessToken();

    if (refreshed) {

      result = await send(path, options);

    } else {

      tokens.clear();

      window.dispatchEvent(
        new Event('auth-expired')
      );

      throw new ApiError(401, {
        detail: 'Your session has expired. Please log in again.',
      });

    }

  }

  if (!result.response.ok) {

    throw new ApiError(
      result.response.status,
      result.data || {
        detail: 'An unexpected server error occurred.',
      }
    );

  }

  return result.data;

}


// ============================================
// 🔑 AUTHENTICATION
// ============================================

export const registerUser = (payload) =>

  request('/register/', {
    method: 'POST',
    body: payload,
  });


export async function loginUser(username, password) {

  const data = await request('/login/', {

    method: 'POST',

    body: {
      username,
      password,
    },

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


export async function logoutUser() {

  try {

    if (tokens.refresh) {

      await request('/logout/', {

        method: 'POST',
        auth: true,

        body: {
          refresh: tokens.refresh,
        },

      });

    }

  } catch {

    // Clear local session even if server logout fails.

  }

  tokens.clear();

}


export const fetchMe = () =>

  request('/me/', {
    auth: true,
  });


// ============================================
// ⚠️ ERROR MESSAGE PARSER
// ============================================

export function parseError(error) {

  const result = {
    fields: {},
    general: '',
  };

  const data = error?.data;

  if (!data || typeof data !== 'object') {

    result.general =
      error?.message || 'Something went wrong.';

    return result;

  }

  Object.entries(data).forEach(([key, value]) => {

    const message = Array.isArray(value)
      ? value.join(' ')
      : typeof value === 'string'
        ? value
        : JSON.stringify(value);

    if (
      key === 'detail' ||
      key === 'non_field_errors'
    ) {

      result.general = message;

    } else {

      result.fields[key] = message;

    }

  });

  return result;

}


// ============================================
// 👤 PROFILE MANAGEMENT
// ============================================

export const getProfile = () =>

  request('/me/', {
    auth: true,
  });


export const updateProfile = (payload) =>

  request('/me/', {

    method: 'PATCH',
    body: payload,
    auth: true,

  });


// ============================================
// 🔒 PASSWORD MANAGEMENT
// ============================================

export const changePassword = (payload) =>

  request('/password/change/', {

    method: 'POST',
    body: payload,
    auth: true,

  });


export const requestPasswordReset = (email) =>

  request('/password/reset/', {

    method: 'POST',

    body: {
      email,
    },

  });


export const confirmPasswordReset = (payload) =>

  request('/password/reset/confirm/', {

    method: 'POST',
    body: payload,

  });


// ============================================
// 🛡️ ADMIN DASHBOARD
// ============================================

export const getAdminDashboard = () =>

  request('/admin/dashboard/', {
    auth: true,
  });


export const getAdminUser = (id) =>

  request(`/admin-api/users/${id}/`, {
    auth: true,
  });


export const updateAdminUser = (id, payload) =>

  request(`/admin-api/users/${id}/`, {

    method: 'PATCH',
    body: payload,
    auth: true,

  });


export const toggleAdminUserStatus = (id) =>

  request(`/admin-api/users/${id}/toggle-status/`, {

    method: 'POST',
    auth: true,

  });


export const verifyUser = (id) =>

  request(`/users/${id}/verify/`, {

    method: 'POST',
    auth: true,

  });


// ============================================
// 🐕 RESCUE CASE MANAGEMENT
// ============================================

// Get all rescue cases

export const getCases = () =>

  request('/cases/', {
    auth: true,
  });


// Create rescue case
// Supports animal photo uploads

export const createCase = (formData) =>

  request('/cases/', {

    method: 'POST',
    body: formData,
    auth: true,

  });


// Get individual rescue case

export const getCaseDetails = (id) =>

  request(`/cases/${id}/`, {
    auth: true,
  });


// Accept rescue case

export const acceptCase = (id) =>

  request(`/cases/${id}/accept/`, {

    method: 'POST',
    auth: true,

  });


// Update rescue case status

export const updateCaseStatus = (id, status, note = '') =>

  request(`/cases/${id}/update_status/`, {

    method: 'POST',

    body: {
      status,
      note,
    },

    auth: true,

  });


// ============================================
// 🐾 END OF JEEV MITRA API
// ============================================