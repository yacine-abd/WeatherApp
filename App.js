import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';

import WeatherCard from './components/WeatherCard';
import Forecast from './components/Forecast';
import Hourly from './components/Hourly';
import TemperatureChart from './components/TemperatureChart';
import { getWeather, searchCity } from './services/weatherApi';
import { scheduleDailyWeather, sendRainAlert } from './services/notifications';
import {
  clearRecent,
  loadCache,
  loadFavorites,
  loadRecent,
  loadSettings,
  saveCache,
  saveFavorites,
  saveRecent,
  saveSettings,
} from './storage/storage';

const BLUE = '#2563EB';

const T = {
  en: { app: 'WEATHER APP', title: 'Weather', sub: 'Check the weather anywhere', search: 'Search city...', current: 'Current location', detecting: 'Detecting...', favorites: 'Favorites', recent: 'Recent searches', uv: 'UV Index', rain: 'Rain chance', visibility: 'Visibility', sunrise: 'Sunrise', sunset: 'Sunset', feels: 'Feels like', hourly: 'Hourly forecast', next24: 'Next 24 hours', forecast: 'Forecast', next5: 'Next 5 days', settings: 'Settings', language: 'Language', temperature: 'Temperature', appearance: 'Appearance', light: 'Light', dark: 'Dark', system: 'System', celsius: 'Celsius °C', fahrenheit: 'Fahrenheit °F', saved: 'Saved cities', latest: 'Latest searches', clear: 'Clear', noFav: 'No favorite cities yet.', done: 'Done', error: 'Unable to get weather data.', locationDenied: 'Location permission was denied.', locationDisabled: 'Location services are disabled.', rainAlert: 'Rain alert' },
  fr: { app: 'APPLICATION MÉTÉO', title: 'Météo', sub: 'Consultez la météo partout', search: 'Rechercher une ville...', current: 'Position actuelle', detecting: 'Détection...', favorites: 'Favoris', recent: 'Recherches récentes', uv: 'Indice UV', rain: 'Risque de pluie', visibility: 'Visibilité', sunrise: 'Lever', sunset: 'Coucher', feels: 'Ressenti', hourly: 'Prévisions horaires', next24: 'Prochaines 24 heures', forecast: 'Prévisions', next5: '5 prochains jours', settings: 'Réglages', language: 'Langue', temperature: 'Température', appearance: 'Apparence', light: 'Clair', dark: 'Sombre', system: 'Système', celsius: 'Celsius °C', fahrenheit: 'Fahrenheit °F', saved: 'Villes enregistrées', latest: 'Dernières recherches', clear: 'Effacer', noFav: 'Aucune ville favorite.', done: 'Terminé', error: 'Impossible de récupérer la météo.', locationDenied: 'Autorisation de localisation refusée.', locationDisabled: 'Les services de localisation sont désactivés.', rainAlert: 'Alerte pluie' },
  ar: { app: 'تطبيق الطقس', title: 'الطقس', sub: 'تحقق من الطقس في أي مكان', search: 'ابحث عن مدينة...', current: 'الموقع الحالي', detecting: 'جاري التحديد...', favorites: 'المفضلة', recent: 'عمليات البحث السابقة', uv: 'مؤشر الأشعة فوق البنفسجية', rain: 'احتمال المطر', visibility: 'الرؤية', sunrise: 'الشروق', sunset: 'الغروب', feels: 'يشعر كأنه', hourly: 'التوقعات بالساعة', next24: 'الساعات الـ24 القادمة', forecast: 'التوقعات', next5: 'الأيام الخمسة القادمة', settings: 'الإعدادات', language: 'اللغة', temperature: 'الحرارة', appearance: 'المظهر', light: 'فاتح', dark: 'داكن', system: 'النظام', celsius: 'مئوية °C', fahrenheit: 'فهرنهايت °F', saved: 'المدن المحفوظة', latest: 'آخر عمليات البحث', clear: 'مسح', noFav: 'لا توجد مدن مفضلة.', done: 'تم', error: 'تعذر جلب بيانات الطقس.', locationDenied: 'تم رفض إذن الموقع.', locationDisabled: 'خدمات الموقع معطلة.', rainAlert: 'تنبيه المطر' },
};

const LIGHT = {
  bg: '#FFFFFF', text: '#111827', secondary: '#64748B', card: '#FFFFFF', border: '#E5E7EB', soft: '#EFF6FF', details: '#F8FAFC', divider: '#E2E8F0', option: '#F8FAFC', footer: '#94A3B8',
};
const DARK = {
  bg: '#080D18', text: '#FFFFFF', secondary: '#94A3B8', card: '#101827', border: '#1C2A3E', soft: '#0D1727', details: '#0B1321', divider: '#1E2B40', option: '#0B1321', footer: '#475569',
};

export default function App() {
  const system = useColorScheme();
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [recent, setRecent] = useState([]);
  const [settings, setSettings] = useState({ theme: 'light', unit: 'C', language: 'en', dailyReminder: false, rainAlerts: false });
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const isDark = settings.theme === 'system' ? system === 'dark' : settings.theme === 'dark';
  const theme = isDark ? DARK : LIGHT;
  const t = T[settings.language];
  const isRTL = settings.language === 'ar';

  useEffect(() => {
    (async () => {
      setSettings(await loadSettings());
      setFavorites(await loadFavorites());
      setRecent(await loadRecent());
      const cached = await loadCache();
      if (cached?.weather) {
        setWeather(cached.weather);
        setCity(cached.weather.city || '');
      }
    })();
  }, []);

  useEffect(() => { saveSettings(settings); }, [settings]);

  useEffect(() => {
    if (settings.dailyReminder && weather) {
      scheduleDailyWeather(weather, settings.language).catch(console.log);
    }
  }, [settings.dailyReminder, settings.language, weather]);
  useEffect(() => { getCurrentLocation(); }, []);

  const temp = (c) => settings.unit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c);

  const loadCoordinates = async (lat, lon, cityName, country) => {
    const result = await getWeather(lat, lon, cityName, country);
    setWeather(result);
    setCity(result.city);
    await saveCache(result);
    return result;
  };

  async function getCurrentLocation() {
    try {
      setLocating(true); setError('');
      const services = await Location.hasServicesEnabledAsync();
      if (!services) { setError(t.locationDisabled); return; }
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') { setError(t.locationDenied); return; }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = position.coords;
      const address = await Location.reverseGeocodeAsync({ latitude, longitude });
      const place = address?.[0] || {};
      await loadCoordinates(latitude, longitude, place.city || place.district || place.subregion || 'Current location', place.country || '');
    } catch (e) {
      console.log(e);
      const cached = await loadCache();
      if (cached?.weather) { setWeather(cached.weather); setCity(cached.weather.city); setError('Offline data'); }
      else setError(t.error);
    } finally { setLocating(false); }
  }

  async function handleSearch() {
    const value = city.trim();
    if (!value) return;
    try {
      setLoading(true); setError('');
      const location = await searchCity(value);
      const result = await loadCoordinates(location.latitude, location.longitude, location.name, location.country);
      const item = { city: result.city, country: result.country, latitude: result.latitude, longitude: result.longitude };
      const updated = [item, ...recent.filter(x => x.city.toLowerCase() !== item.city.toLowerCase())].slice(0, 8);
      setRecent(updated); await saveRecent(updated);
    } catch (e) { console.log(e); setError(t.error); }
    finally { setLoading(false); }
  }

  async function openSaved(item) {
    try { setLoading(true); setError(''); await loadCoordinates(item.latitude, item.longitude, item.city, item.country); }
    catch (e) { setError(t.error); }
    finally { setLoading(false); }
  }

  async function toggleFavorite() {
    if (!weather) return;
    const key = weather.city.toLowerCase();
    const exists = favorites.some(x => x.city.toLowerCase() === key);
    const updated = exists
      ? favorites.filter(x => x.city.toLowerCase() !== key)
      : [{ city: weather.city, country: weather.country, latitude: weather.latitude, longitude: weather.longitude }, ...favorites].slice(0, 10);
    setFavorites(updated); await saveFavorites(updated);
  }

  const favorite = weather ? favorites.some(x => x.city.toLowerCase() === weather.city.toLowerCase()) : false;

  const extra = useMemo(() => weather ? {
    uv: weather.forecast?.[0]?.uv,
    rain: weather.forecast?.[0]?.rainChance,
    visibility: weather.visibility ? `${(weather.visibility / 1000).toFixed(1)} km` : '--',
    sunrise: weather.forecast?.[0]?.sunrise ? new Date(weather.forecast[0].sunrise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--',
    sunset: weather.forecast?.[0]?.sunset ? new Date(weather.forecast[0].sunset).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--',
  } : null, [weather]);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView style={isRTL && styles.rtl} contentContainerStyle={[styles.content, isRTL && styles.rtlContent]} showsVerticalScrollIndicator={false}>
        <View style={[styles.header, isRTL && styles.rowRTL]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.kicker, { color: BLUE }]}>{t.app}</Text>
            <Text style={[styles.title, { color: theme.text }, isRTL && styles.rtlText]}>{t.title}<Text style={{ color: BLUE }}>.</Text></Text>
            <Text style={[styles.subtitle, { color: theme.secondary }, isRTL && styles.rtlText]}>{t.sub}</Text>
          </View>
          <TouchableOpacity style={[styles.iconButton, { backgroundColor: theme.soft }]} onPress={() => setSettingsOpen(true)}>
            <Text style={{ color: BLUE, fontSize: 18 }}>⚙</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.searchRow, isRTL && styles.rowRTL]}>
          <View style={[styles.searchBox, isRTL && styles.rowRTL, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.searchGlyph, { color: theme.secondary }, isRTL && styles.rtlText]}>⌕</Text>
            <TextInput textAlign={isRTL ? 'right' : 'left'} writingDirection={isRTL ? 'rtl' : 'ltr'} value={city} onChangeText={(v) => { setCity(v); setError(''); }} onSubmitEditing={handleSearch} placeholder={t.search} placeholderTextColor={theme.secondary} style={[styles.input, { color: theme.text }, isRTL && styles.rtlText]} />
          </View>
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.arrow}>→</Text>}
          </TouchableOpacity>
        </View>

        <View style={[styles.locationRow, isRTL && styles.rowRTL]}>
          <Text style={{ color: BLUE }}>●</Text>
          <Text style={[styles.locLabel, { color: theme.secondary }, isRTL && styles.rtlText]}>{t.current}</Text>
          <Text style={[styles.locName, { color: theme.text }, isRTL && styles.rtlText]} numberOfLines={1}>{weather?.city || t.detecting}</Text>
          <TouchableOpacity style={[styles.refresh, { backgroundColor: theme.soft }]} onPress={getCurrentLocation} disabled={locating}>
            {locating ? <ActivityIndicator size="small" color={BLUE} /> : <Text style={{ color: BLUE, fontSize: 21 }}>↻</Text>}
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.error}>⚠ {error}</Text> : null}

        <WeatherCard weather={weather} isRTL={isRTL} theme={{ card: { backgroundColor: theme.card }, border: { borderColor: theme.border }, text: { color: theme.text }, secondaryText: { color: theme.secondary }, soft: { backgroundColor: theme.soft }, details: { backgroundColor: theme.details }, divider: { backgroundColor: theme.divider } }} unit={settings.unit} language={settings.language} favorite={favorite} onFavorite={toggleFavorite} />

        {weather && (weather.forecast?.[0]?.rainChance ?? 0) >= 60 ? (
          <TouchableOpacity style={styles.rainAlertButton} onPress={async () => { try { await sendRainAlert(weather); } catch (e) { console.log(e); } }}>
            <Text style={[styles.rainAlertText, isRTL && styles.rtlText]}>🌧️ {t.rainAlert}</Text>
          </TouchableOpacity>
        ) : null}

        {weather && (
          <>
            <View style={[styles.infoStrip, isRTL && styles.rowRTL, { backgroundColor: theme.details }]}>
              <Info title={t.uv} value={extra?.uv == null ? '--' : Number(extra.uv).toFixed(1)} theme={theme} isRTL={isRTL} />
              <Info title={t.rain} value={`${Math.round(extra?.rain ?? 0)}%`} theme={theme} isRTL={isRTL} />
              <Info title={t.visibility} value={extra?.visibility} theme={theme} isRTL={isRTL} />
              <Info title={t.sunrise} value={extra?.sunrise} theme={theme} isRTL={isRTL} />
              <Info title={t.sunset} value={extra?.sunset} theme={theme} isRTL={isRTL} />
            </View>

            <Hourly weather={weather} language={settings.language} isRTL={isRTL} theme={{ card: { backgroundColor: theme.card }, border: { borderColor: theme.border }, text: { color: theme.text }, secondaryText: { color: theme.secondary }, blue: { color: BLUE } }} unit={settings.unit} />
            <TemperatureChart weather={weather} language={settings.language} isRTL={isRTL} theme={{ card: { backgroundColor: theme.card }, border: { borderColor: theme.border }, text: { color: theme.text }, secondaryText: { color: theme.secondary } }} unit={settings.unit} />
            <Forecast weather={weather} theme={{ card: { backgroundColor: theme.card }, border: { borderColor: theme.border }, text: { color: theme.text }, secondaryText: { color: theme.secondary }, blue: { color: BLUE } }} unit={settings.unit} language={settings.language} isRTL={isRTL} />
          </>
        )}

        {favorites.length ? <Section title={t.favorites} subtitle={t.saved} theme={theme} isRTL={isRTL} /> : null}
        {favorites.length ? <ScrollView horizontal inverted={isRTL} showsHorizontalScrollIndicator={false} style={isRTL && styles.rtl} contentContainerStyle={isRTL ? styles.rowRTL : null}>
          {favorites.map(item => <TouchableOpacity key={`${item.city}-${item.latitude}`} style={[styles.cityPill, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => openSaved(item)}><Text style={[styles.cityName, { color: theme.text }]}>{item.city}</Text><Text style={[styles.cityCountry, { color: theme.secondary }]}>{item.country}</Text></TouchableOpacity>)}
        </ScrollView> : null}

        {recent.length ? <Section title={t.recent} subtitle={t.latest} theme={theme} isRTL={isRTL} action={t.clear} onAction={async () => { setRecent([]); await clearRecent(); }} /> : null}
        {recent.map(item => <TouchableOpacity key={`${item.city}-${item.latitude}-recent`} style={[styles.recentRow, isRTL && styles.rowRTL, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => openSaved(item)}><View style={styles.recentCircle}><Text>☁</Text></View><View style={{ flex: 1 }}><Text style={[styles.cityName, { color: theme.text }]}>{item.city}</Text><Text style={[styles.cityCountry, { color: theme.secondary }]}>{item.country}</Text></View><Text style={{ color: BLUE, fontSize: 20 }}>→</Text></TouchableOpacity>)}

        <View style={styles.footer}><View style={styles.footerLine} /><Text style={[styles.footerText, { color: theme.footer }, isRTL && styles.rtlText]}>{settings.language === 'ar' ? 'الطقس' : settings.language === 'fr' ? 'MÉTÉO' : 'WEATHER'}<Text style={{ color: BLUE }}>.</Text></Text></View>
      </ScrollView>

      <Modal visible={settingsOpen} transparent animationType="slide" onRequestClose={() => setSettingsOpen(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: theme.card }]}>
            <View style={[styles.modalHeader, isRTL && styles.rowRTL]}><Text style={[styles.modalTitle, { color: theme.text }, isRTL && styles.rtlText]}>{t.settings}</Text><TouchableOpacity onPress={() => setSettingsOpen(false)}><Text style={{ color: BLUE, fontSize: 30 }}>×</Text></TouchableOpacity></View>

            <Text style={[styles.settingTitle, { color: theme.text }, isRTL && styles.rtlText]}>{t.language}</Text>
            <View style={[styles.options, isRTL && styles.rowRTL]}>{[['en','English'],['fr','Français'],['ar','العربية']].map(([code,label]) => <TouchableOpacity key={code} style={[styles.option, { backgroundColor: theme.option }, settings.language === code && styles.activeOption]} onPress={() => setSettings(s => ({ ...s, language: code }))}><Text style={settings.language === code ? styles.activeOptionText : { color: theme.text, fontSize: 12, fontWeight: '700' }}>{label}</Text></TouchableOpacity>)}</View>

            <Text style={[styles.settingTitle, { color: theme.text }, isRTL && styles.rtlText]}>{t.temperature}</Text>
            <View style={styles.options}>{[['C',t.celsius],['F',t.fahrenheit]].map(([code,label]) => <TouchableOpacity key={code} style={[styles.option, { backgroundColor: theme.option }, settings.unit === code && styles.activeOption]} onPress={() => setSettings(s => ({ ...s, unit: code }))}><Text style={settings.unit === code ? styles.activeOptionText : { color: theme.text, fontSize: 12, fontWeight: '700' }}>{label}</Text></TouchableOpacity>)}</View>

            <Text style={[styles.settingTitle, { color: theme.text }, isRTL && styles.rtlText]}>{t.appearance}</Text>
            <View style={styles.options}>{[['light',t.light],['dark',t.dark],['system',t.system]].map(([code,label]) => <TouchableOpacity key={code} style={[styles.option, { backgroundColor: theme.option }, settings.theme === code && styles.activeOption]} onPress={() => setSettings(s => ({ ...s, theme: code }))}><Text style={settings.theme === code ? styles.activeOptionText : { color: theme.text, fontSize: 12, fontWeight: '700' }}>{label}</Text></TouchableOpacity>)}</View>

            <View style={[styles.switchRow, isRTL && styles.rowRTL]}><Text style={[styles.settingTitle, { color: theme.text, flex: 1, textAlign: isRTL ? 'right' : 'left' }]}>{settings.language === 'ar' ? 'تذكير الطقس اليومي' : settings.language === 'fr' ? 'Rappel météo quotidien' : 'Daily weather reminder'}</Text><Switch value={settings.dailyReminder} onValueChange={async (value) => { setSettings(s => ({ ...s, dailyReminder: value })); if (value && weather) { await scheduleDailyWeather(weather, settings.language); } }} /></View>
            <View style={[styles.switchRow, isRTL && styles.rowRTL]}><Text style={[styles.settingTitle, { color: theme.text, flex: 1, textAlign: isRTL ? 'right' : 'left' }]}>{settings.language === 'ar' ? 'تنبيه المطر' : settings.language === 'fr' ? 'Alerte pluie' : 'Rain alert'}</Text><Switch value={settings.rainAlerts} onValueChange={async (value) => { setSettings(s => ({ ...s, rainAlerts: value })); if (value && weather) { await sendRainAlert(weather); } }} /></View>

            <TouchableOpacity style={styles.done} onPress={() => setSettingsOpen(false)}><Text style={styles.doneText}>{t.done}</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Section({ title, subtitle, theme, action, onAction, isRTL }) {
  return <View style={[styles.sectionHeader, isRTL && styles.rowRTL]}><View><Text style={[styles.sectionTitle, { color: theme.text, textAlign: isRTL ? 'right' : 'left' }]}>{title}</Text><Text style={[styles.sectionSubtitle, { color: theme.secondary, textAlign: isRTL ? 'right' : 'left' }]}>{subtitle}</Text></View>{action ? <TouchableOpacity onPress={onAction}><Text style={{ color: BLUE, fontSize: 11, fontWeight: '800' }}>{action}</Text></TouchableOpacity> : null}</View>;
}

function Info({ title, value, theme, isRTL }) {
  return <View style={styles.info}>
    <Text style={[styles.infoTitle, { color: theme.secondary }, isRTL && styles.rtlText]}>{title}</Text>
    <Text style={[styles.infoValue, { color: theme.text }, isRTL && styles.rtlText]}>{value}</Text>
  </View>;
}

const styles = StyleSheet.create({
  container: { flex: 1 }, rtl: { direction: 'rtl' }, rtlContent: { direction: 'rtl', writingDirection: 'rtl' }, rtlText: { textAlign: 'right', writingDirection: 'rtl' }, rowRTL: { flexDirection: 'row-reverse' }, content: { paddingHorizontal: 22, paddingTop: 52, paddingBottom: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }, kicker: { fontSize: 10, fontWeight: '800', letterSpacing: 2 }, title: { fontSize: 42, fontWeight: '800', letterSpacing: -1.5 }, subtitle: { fontSize: 14, marginTop: 4 }, iconButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  searchRow: { flexDirection: 'row', gap: 10 }, searchBox: { flex: 1, height: 54, borderWidth: 1, borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15 }, searchGlyph: { fontSize: 24, marginRight: 8 }, input: { flex: 1, height: 54, fontSize: 15 }, searchButton: { width: 54, height: 54, borderRadius: 16, backgroundColor: BLUE, justifyContent: 'center', alignItems: 'center' }, arrow: { color: '#fff', fontSize: 25 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 16 }, locLabel: { fontSize: 12, marginLeft: 7 }, locName: { flex: 1, fontSize: 13, fontWeight: '700', marginLeft: 6 }, refresh: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' }, error: { color: '#DC2626', backgroundColor: '#FEF2F2', padding: 10, borderRadius: 12, marginBottom: 12, fontSize: 12 },
  infoStrip: { borderRadius: 18, marginTop: 10, padding: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, info: { width: '31.8%', padding: 7 }, infoTitle: { fontSize: 9 }, infoValue: { fontSize: 12, fontWeight: '800', marginTop: 3 },
  sectionHeader: { marginTop: 28, marginBottom: 13, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }, sectionTitle: { fontSize: 22, fontWeight: '800' }, sectionSubtitle: { fontSize: 12, marginTop: 3 },
  cityPill: { width: 135, borderWidth: 1, borderRadius: 17, padding: 14, marginRight: 9 }, cityName: { fontSize: 14, fontWeight: '800' }, cityCountry: { fontSize: 10, marginTop: 4 }, recentRow: { borderWidth: 1, borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 8 }, recentCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  rainAlertButton: { marginTop: 10, backgroundColor: '#EFF6FF', borderRadius: 14, paddingVertical: 11, alignItems: 'center' },
  rainAlertText: { color: BLUE, fontSize: 12, fontWeight: '800' },
  footer: { alignItems: 'center', marginTop: 42 }, footerLine: { width: 40, height: 2, backgroundColor: BLUE, marginBottom: 12 }, footerText: { fontSize: 10, fontWeight: '800', letterSpacing: 3 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }, modal: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 34 }, modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, modalTitle: { fontSize: 24, fontWeight: '800' }, settingTitle: { fontSize: 14, fontWeight: '800', marginTop: 10, marginBottom: 9 }, options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, option: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12 }, activeOption: { backgroundColor: BLUE }, activeOptionText: { color: '#fff', fontSize: 12, fontWeight: '800' }, switchRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 }, done: { backgroundColor: BLUE, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginTop: 24 }, doneText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
