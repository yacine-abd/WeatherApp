import React, { useEffect, useRef } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { iconForCode } from './WeatherCard';

const dayName = (date, index, lang) => {
  if (index === 0) return lang === 'ar' ? 'اليوم' : lang === 'fr' ? "Aujourd'hui" : 'Today';
  if (index === 1) return lang === 'ar' ? 'غدًا' : lang === 'fr' ? 'Demain' : 'Tomorrow';
  return new Date(`${date}T12:00:00`).toLocaleDateString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'short' });
};

export default function Forecast({ weather, theme, unit, language, isRTL }) {
  if (!weather) return null;
  const temp = (c) => unit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c);
  return (
    <>
      <View style={styles.titleWrap}>
        <Text style={[styles.title, theme.text, isRTL && styles.rtlText]}>{language === 'ar' ? 'التوقعات' : language === 'fr' ? 'Prévisions' : 'Forecast'}</Text>
        <Text style={[styles.subtitle, theme.secondaryText, isRTL && styles.rtlText]}>{language === 'ar' ? 'الأيام الخمسة القادمة' : language === 'fr' ? '5 prochains jours' : 'Next 5 days'}</Text>
      </View>
      <ScrollView horizontal inverted={isRTL} showsHorizontalScrollIndicator={false} style={isRTL && styles.rtl} contentContainerStyle={[styles.row, isRTL && styles.rtlRow]}>
        {weather.forecast.map((item, index) => <ForecastCard key={item.date} item={item} index={index} unit={unit} language={language} theme={theme} temp={temp} />)}
      </ScrollView>
    </>
  );
}

function ForecastCard({ item, index, unit, language, theme, temp }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: index * 70, useNativeDriver: true }).start();
  }, [anim, index]);
  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [15, 0] }) }] }}>
      <View style={[styles.card, theme.card, theme.border, index === 0 && styles.active]}>
        <Text style={[styles.day, index === 0 ? styles.white : theme.secondaryText]}>{dayName(item.date, index, language)}</Text>
        <Text style={styles.icon}>{iconForCode(item.code)}</Text>
        <Text style={[styles.high, index === 0 ? styles.white : theme.text]}>{temp(item.high)}°</Text>
        <Text style={[styles.low, index === 0 ? styles.lowActive : theme.secondaryText]}>{temp(item.low)}°</Text>
        <Text style={[styles.rain, index === 0 ? styles.lowActive : theme.blue]}>{Math.round(item.rainChance ?? 0)}%</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  rtlRow: { flexDirection: 'row-reverse' },
  rtl: { direction: 'rtl' },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  titleWrap: { marginTop: 28, marginBottom: 13 },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 3 },
  row: { paddingRight: 10 },
  card: { width: 104, minHeight: 158, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  active: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  day: { fontSize: 12, fontWeight: '800', marginBottom: 10 },
  icon: { fontSize: 28, marginBottom: 9 },
  high: { fontSize: 16, fontWeight: '800' },
  low: { fontSize: 12, marginTop: 4 },
  rain: { fontSize: 9, marginTop: 7 },
  white: { color: '#FFFFFF' },
  lowActive: { color: '#DBEAFE' },
});
