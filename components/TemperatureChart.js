import React, { useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';

export default function TemperatureChart({ weather, theme, unit, language, isRTL }) {
  if (!weather?.hourly?.length) return null;
  const temp = (c) => unit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c);
  const points = weather.hourly.slice(0, 12);
  const values = points.map((p) => temp(p.temperature));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);

  return (
    <>
      <View style={styles.titleWrap}>
        <Text style={[styles.title, theme.text, isRTL && styles.rtlText]}>{language === 'ar' ? 'مخطط درجة الحرارة' : language === 'fr' ? 'Graphique de température' : 'Temperature chart'}</Text>
        <Text style={[styles.subtitle, theme.secondaryText, isRTL && styles.rtlText]}>{language === 'ar' ? 'الساعات الـ12 القادمة' : language === 'fr' ? 'Prochaines 12 heures' : 'Next 12 hours'}</Text>
      </View>
      <View style={[styles.card, theme.card, theme.border, isRTL && styles.rtl]}>
        <ScrollView horizontal inverted={isRTL} showsHorizontalScrollIndicator={false}>
          <View style={[styles.chart, isRTL && styles.rtlRow]}>
            {points.map((point, index) => {
              const value = values[index];
              const height = 20 + ((value - min) / range) * 90;
              return (
                <View key={point.time} style={styles.column}>
                  <Text style={[styles.value, theme.secondaryText]}>{value}°</Text>
                  <View style={styles.barBase}>
                    <View style={[styles.bar, { height }]} />
                  </View>
                  <Text style={[styles.time, theme.secondaryText]}>{new Date(point.time).toLocaleTimeString([], { hour: '2-digit' })}</Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  rtl: { direction: 'rtl' },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
  titleWrap: { marginTop: 28, marginBottom: 13 },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 3 },
  card: { borderWidth: 1, borderRadius: 20, padding: 14, minHeight: 190 },
  chart: { height: 155, flexDirection: 'row', alignItems: 'flex-end' },
  rtlRow: { flexDirection: 'row-reverse' },
  column: { width: 42, alignItems: 'center', justifyContent: 'flex-end' },
  value: { fontSize: 8, marginBottom: 3 },
  barBase: { height: 105, width: 18, justifyContent: 'flex-end' },
  bar: { width: 18, backgroundColor: '#2563EB', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  time: { fontSize: 8, marginTop: 5 },
});
