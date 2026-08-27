import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  settings: '@weather_settings_v3',
  favorites: '@weather_favorites_v3',
  recent: '@weather_recent_v3',
  cache: '@weather_cache_v3',
};

const read = async (key, fallback) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = async (key, value) => {
  await AsyncStorage.setItem(key, JSON.stringify(value));
};

export const loadSettings = () => read(KEYS.settings, { theme: 'light', unit: 'C', language: 'en', dailyReminder: false, rainAlerts: false });
export const saveSettings = (value) => write(KEYS.settings, value);
export const loadFavorites = () => read(KEYS.favorites, []);
export const saveFavorites = (value) => write(KEYS.favorites, value);
export const loadRecent = () => read(KEYS.recent, []);
export const saveRecent = (value) => write(KEYS.recent, value);
export const clearRecent = () => AsyncStorage.removeItem(KEYS.recent);
export const loadCache = () => read(KEYS.cache, null);
export const saveCache = (weather) => write(KEYS.cache, { weather, savedAt: Date.now() });
