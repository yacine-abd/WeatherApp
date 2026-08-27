import * as SecureStore from 'expo-secure-store';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  'http://192.168.1.68:3000';

const TOKEN_KEY = 'weatherapp_auth_token';

async function request(path, options = {}) {
  const token =
    await SecureStore.getItemAsync(TOKEN_KEY);

  const response = await fetch(
    `${API_URL}${path}`,
    {
      ...options,

      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
        ...(token
          ? {
              Authorization:
                `Bearer ${token}`,
            }
          : {}),
      },
    }
  );

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(
      data?.error ||
      `Request failed: ${response.status}`
    );
  }

  return data;
}


/* ================================
   AUTH
================================ */

export async function register(
  name,
  email,
  password
) {
  const data = await request(
    '/api/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    }
  );

  await SecureStore.setItemAsync(
    TOKEN_KEY,
    data.token
  );

  return data.user;
}


export async function login(
  email,
  password
) {
  const data = await request(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  await SecureStore.setItemAsync(
    TOKEN_KEY,
    data.token
  );

  return data.user;
}


export async function logout() {
  await SecureStore.deleteItemAsync(
    TOKEN_KEY
  );
}


export async function getMe() {
  const data =
    await request('/api/me');

  return data.user;
}


/* ================================
   CLOUD DATA
================================ */

export async function syncData() {
  return request('/api/sync');
}


export async function syncFavorites(
  favorites
) {
  return request(
    '/api/favorites',
    {
      method: 'PUT',
      body: JSON.stringify({
        favorites,
      }),
    }
  );
}


export async function syncRecent(
  recent
) {
  return request(
    '/api/recent',
    {
      method: 'PUT',
      body: JSON.stringify({
        recent,
      }),
    }
  );
}


export async function syncSettings(
  settings
) {
  return request(
    '/api/settings',
    {
      method: 'PUT',
      body: JSON.stringify(
        settings
      ),
    }
  );
}


export async function updateProfile(
  name
) {
  const data =
    await request(
      '/api/profile',
      {
        method: 'PUT',
        body: JSON.stringify({
          name,
        }),
      }
    );

  return data.user;
}


export async function backendGeocode(
  name
) {
  return request(
    `/api/geocode?name=${encodeURIComponent(
      name
    )}`
  );
}


export async function backendWeather(
  latitude,
  longitude
) {
  return request(
    `/api/weather?latitude=${latitude}&longitude=${longitude}`
  );
}