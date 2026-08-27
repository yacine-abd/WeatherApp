const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());

const cache = new Map();
const CACHE_MS = 10 * 60 * 1000;

function getCache(key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() - item.time > CACHE_MS) {
    cache.delete(key);
    return null;
  }
  return item.value;
}
function setCache(key, value) { cache.set(key, { time: Date.now(), value }); }

app.get('/health', (_req, res) => res.json({ ok: true }));

app.get('/geocode', async (req, res) => {
  try {
    const name = String(req.query.name || '').trim();
    if (!name) return res.status(400).json({ error: 'name is required' });
    const key = `g:${name.toLowerCase()}`;
    const hit = getCache(key);
    if (hit) return res.json(hit);
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`);
    if (!r.ok) return res.status(502).json({ error: 'geocoding upstream failed' });
    const data = await r.json();
    if (!data.results?.length) return res.status(404).json({ error: 'city not found' });
    const p = data.results[0];
    const value = { name: p.name, country: p.country || '', latitude: p.latitude, longitude: p.longitude };
    setCache(key, value);
    res.json(value);
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

app.get('/weather', async (req, res) => {
  try {
    const { latitude, longitude, current, hourly, daily, forecast_days, timezone } = req.query;
    if (latitude == null || longitude == null) return res.status(400).json({ error: 'latitude and longitude are required' });
    const params = new URLSearchParams({
      latitude, longitude,
      current: current || 'temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,wind_speed_10m,weather_code,visibility',
      hourly: hourly || 'temperature_2m,precipitation_probability,weather_code,relative_humidity_2m',
      daily: daily || 'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset,precipitation_probability_max',
      forecast_days: forecast_days || '7', timezone: timezone || 'auto'
    });
    const key = `w:${params.toString()}`;
    const hit = getCache(key);
    if (hit) return res.json(hit);
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    if (!r.ok) return res.status(502).json({ error: 'weather upstream failed' });
    const data = await r.json();
    setCache(key, data);
    res.json(data);
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

app.listen(PORT, '0.0.0.0', () => console.log(`WeatherApp backend listening on port ${PORT}`));
