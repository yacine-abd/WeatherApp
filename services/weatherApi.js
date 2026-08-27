const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || '';

export async function searchCity(name) {
  const q = name.trim();
  if (!q) throw new Error('City name is empty');
  const response = await fetch(
    `${GEOCODING_URL}?name=${encodeURIComponent(q)}&count=1&language=en&format=json`
  );
  if (!response.ok) throw new Error('Geocoding request failed');
  const data = await response.json();
  if (API_BASE_URL) return data;
  if (!data.results?.length) throw new Error('City not found');
  return data.results[0];
}

export async function getWeather(latitude, longitude, city = '', country = '') {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,wind_speed_10m,weather_code,visibility',
    hourly: 'temperature_2m,precipitation_probability,weather_code,relative_humidity_2m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset,precipitation_probability_max',
    forecast_days: '7',
    timezone: 'auto',
  });

  const response = API_BASE_URL
    ? await fetch(`${API_BASE_URL}/weather?${params.toString()}`)
    : await fetch(`${WEATHER_URL}?${params.toString()}`);
  if (!response.ok) throw new Error('Weather request failed');
  const data = await response.json();
  if (!data.current || !data.daily || !data.hourly) throw new Error('Weather data unavailable');

  const now = Date.now();
  const hourly = data.hourly.time
    .map((time, index) => ({
      time,
      temperature: data.hourly.temperature_2m[index],
      rainChance: data.hourly.precipitation_probability[index],
      code: data.hourly.weather_code[index],
      humidity: data.hourly.relative_humidity_2m[index],
    }))
    .filter((item) => new Date(item.time).getTime() >= now)
    .slice(0, 24);

  const forecast = data.daily.time.slice(0, 5).map((date, index) => ({
    date,
    code: data.daily.weather_code[index],
    high: data.daily.temperature_2m_max[index],
    low: data.daily.temperature_2m_min[index],
    uv: data.daily.uv_index_max[index],
    rainChance: data.daily.precipitation_probability_max[index],
    sunrise: data.daily.sunrise[index],
    sunset: data.daily.sunset[index],
  }));

  return {
    city: city || 'Current location',
    country: country || '',
    latitude,
    longitude,
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    humidity: data.current.relative_humidity_2m,
    wind: data.current.wind_speed_10m,
    pressure: data.current.pressure_msl,
    visibility: data.current.visibility,
    weatherCode: data.current.weather_code,
    forecast,
    hourly,
    fetchedAt: Date.now(),
  };
}
