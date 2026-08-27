import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const iconForCode = (code) => {
  if (code === 0) return '☀️';
  if (code === 1) return '🌤️';
  if (code === 2) return '⛅';
  if (code === 3) return '☁️';
  if (code === 45 || code === 48) return '🌫️';
  if (code >= 51 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 77) return '❄️';
  if (code >= 80 && code <= 82) return '🌦️';
  if (code >= 95) return '⛈️';
  return '🌤️';
};

export const textForCode = (code, lang = 'en') => {
  const sets = {
    en: ['Clear sky', 'Mainly clear', 'Partly cloudy', 'Overcast', 'Foggy', 'Drizzle', 'Rain', 'Snow', 'Rain showers', 'Thunderstorm'],
    fr: ['Ciel dégagé', 'Plutôt dégagé', 'Partiellement nuageux', 'Couvert', 'Brouillard', 'Bruine', 'Pluie', 'Neige', 'Averses', 'Orage'],
    ar: ['سماء صافية', 'صحو غالبًا', 'غائم جزئيًا', 'غائم بالكامل', 'ضباب', 'رذاذ', 'مطر', 'ثلج', 'زخات مطر', 'عاصفة رعدية'],
  };
  let i = 0;
  if (code === 1) i = 1;
  else if (code === 2) i = 2;
  else if (code === 3) i = 3;
  else if (code === 45 || code === 48) i = 4;
  else if (code >= 51 && code <= 57) i = 5;
  else if (code >= 61 && code <= 67) i = 6;
  else if (code >= 71 && code <= 77) i = 7;
  else if (code >= 80 && code <= 82) i = 8;
  else if (code >= 95) i = 9;
  return sets[lang]?.[i] || sets.en[i];
};

export default function WeatherCard({ weather, theme, unit, language, favorite, onFavorite, isRTL }) {
  if (!weather) return null;
  const temp = (c) => unit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c);
  const labels = { en: { feels: 'Feels like', humidity: 'Humidity', wind: 'Wind', pressure: 'Pressure' }, fr: { feels: 'Ressenti', humidity: 'Humidité', wind: 'Vent', pressure: 'Pression' }, ar: { feels: 'يشعر كأنه', humidity: 'الرطوبة', wind: 'الرياح', pressure: 'الضغط' } };
  const tr = labels[language] || labels.en;
  return (
    <View style={[styles.card, theme.card, theme.border]}>
      <View style={[styles.top, isRTL && styles.rowRTL]}>
        <View>
          <Text style={[styles.city, theme.text, isRTL && styles.rtlText]}>{weather.city}</Text>
          <Text style={[styles.country, theme.secondaryText, isRTL && styles.rtlText]}>{weather.country}</Text>
        </View>
        <TouchableOpacity style={[styles.starButton, theme.soft]} onPress={onFavorite}>
          <Text style={[styles.star, favorite && styles.starActive]}>{favorite ? '★' : '☆'}</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.main, isRTL && styles.rowRTL]}>
        <View>
          <Text style={styles.icon}>{iconForCode(weather.weatherCode)}</Text>
          <Text style={[styles.condition, theme.secondaryText, isRTL && styles.rtlText]}>{textForCode(weather.weatherCode, language)}</Text>
        </View>
        <View style={[styles.tempRow, isRTL && styles.rowRTL]}>
          <Text style={[styles.temp, theme.text]}>{temp(weather.temperature)}</Text>
          <Text style={styles.degree}>°{unit}</Text>
        </View>
      </View>

      <Text style={[styles.feels, theme.secondaryText, isRTL && styles.rtlText]}>
        {tr.feels} {temp(weather.feelsLike)}°{unit}
      </Text>

      <View style={[styles.details, theme.details, isRTL && styles.rowRTL]}>
        <Cell value={`${Math.round(weather.humidity)}%`} label={tr.humidity} icon="💧" theme={theme} />
        <View style={[styles.divider, theme.divider]} />
        <Cell value={`${Math.round(weather.wind)} km/h`} label={tr.wind} icon="↗" theme={theme} />
        <View style={[styles.divider, theme.divider]} />
        <Cell value={`${Math.round(weather.pressure)} hPa`} label={tr.pressure} icon="◉" theme={theme} />
      </View>
    </View>
  );
}

function Cell({ icon, value, label, theme }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.cellIcon}>{icon}</Text>
      <Text style={[styles.cellValue, theme.text]}>{value}</Text>
      <Text style={[styles.cellLabel, theme.secondaryText]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 28, padding: 23 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  city: { fontSize: 22, fontWeight: '800' },
  country: { fontSize: 12, marginTop: 4 },
  starButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  star: { color: '#2563EB', fontSize: 24 },
  starActive: { color: '#F59E0B' },
  main: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28 },
  icon: { fontSize: 58 },
  condition: { fontSize: 15, marginTop: 4 },
  tempRow: { flexDirection: 'row', alignItems: 'flex-start' },
  temp: { fontSize: 78, fontWeight: '800', letterSpacing: -4 },
  degree: { color: '#2563EB', fontSize: 22, fontWeight: '800', marginTop: 10, marginLeft: 3 },
  feels: { textAlign: 'right', fontSize: 11, marginTop: 5 },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  rowRTL: { flexDirection: 'row-reverse' },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  details: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, paddingVertical: 15, marginTop: 20 },
  cell: { flex: 1, alignItems: 'center' },
  rowRTL: { flexDirection: 'row-reverse' },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  divider: { width: 1, height: 34 },
  cellIcon: { fontSize: 17, marginBottom: 5 },
  cellValue: { fontSize: 12, fontWeight: '800' },
  cellLabel: { fontSize: 9, marginTop: 3 },
});
