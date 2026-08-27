import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermission() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('weather', {
      name: 'Weather alerts',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === 'granted';
}

export async function scheduleDailyWeather(weather, language = 'en') {
  const ok = await ensureNotificationPermission();
  if (!ok || !weather) return false;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const body = language === 'ar'
    ? `طقس اليوم في ${weather.city}: ${Math.round(weather.temperature)}°C.`
    : language === 'fr'
      ? `Météo aujourd'hui à ${weather.city}: ${Math.round(weather.temperature)}°C.`
      : `Today in ${weather.city}: ${Math.round(weather.temperature)}°C.`;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'WeatherApp', body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 8,
      minute: 0,
    },
  });
  return true;
}

export async function sendRainAlert(weather) {
  if (!weather || (weather.forecast?.[0]?.rainChance ?? 0) < 60) return false;
  const ok = await ensureNotificationPermission();
  if (!ok) return false;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🌧️ Weather alert',
      body: `${weather.city}: ${Math.round(weather.forecast[0].rainChance)}% chance of rain today.`,
    },
    trigger: null,
  });
  return true;
}
