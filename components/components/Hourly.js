import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { iconForCode } from './WeatherCard';

export default function Hourly({ weather, theme, unit }) {
  if (!weather?.hourly?.length) return null;
  const temp = (c) => unit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c);
  return (
    <>
      <View style={styles.titleWrap}>
        <Text style={[styles.title, theme.text]}>Hourly forecast</Text>
        <Text style={[styles.subtitle, theme.secondaryText]}>Next 24 hours</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {weather.hourly.map((item) => (
          <View key={item.time} style={[styles.card, theme.card, theme.border]}>
            <Text style={[styles.time, theme.secondaryText]}>{new Date(item.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
            <Text style={styles.icon}>{iconForCode(item.code)}</Text>
            <Text style={[styles.temp, theme.text]}>{temp(item.temperature)}°</Text>
            <Text style={[styles.rain, theme.blue]}>{Math.round(item.rainChance ?? 0)}%</Text>
          </View>
        ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  titleWrap: { marginTop: 28, marginBottom: 13 },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 3 },
  row: { paddingRight: 10 },
  card: { width: 88, borderRadius: 18, borderWidth: 1, alignItems: 'center', paddingVertical: 13, marginRight: 9 },
  time: { fontSize: 10 },
  icon: { fontSize: 27, marginVertical: 9 },
  temp: { fontSize: 15, fontWeight: '800' },
  rain: { fontSize: 10, marginTop: 5 },
});
