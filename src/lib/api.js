const API_BASE_URL = 'http://localhost:8080/api';

async function parseJson(response) {
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export async function apiRequest(path, options = {}) {
  // Grab token from localStorage if user is logged in
  let token = null;
  const userJson = localStorage.getItem('user');
  if (userJson) {
    try {
      const user = JSON.parse(userJson);
      token = user.token;
    } catch(e) {}
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await parseJson(response);

  if (!response.ok) {
    if (response.status === 401) {
      // Optional: Handle token expiration globally, e.g. clear localStorage and redirect
      // localStorage.removeItem('user');
      // window.location.href = '/login';
    }
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export { API_BASE_URL };
