import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Dimensions, RefreshControl,
} from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { statsApi } from '../../src/services/api';
import { Colors, MOOD_OPTIONS, Spacing } from '../../src/types/theme';
import { StatsOverview } from '../../src/types';

const SCREEN_WIDTH = Dimensions.get('window').width;

const PERIOD_OPTIONS = [
  { label: '7 дней', value: 7 },
  { label: '30 дней', value: 30 },
  { label: '90 дней', value: 90 },
];

export default function StatsScreen() {
  const [overview, setOverview] = useState<StatsOverview | null>(null);
  const [streak, setStreak] = useState<{ streak: number; totalDays: number } | null>(null);
  const [period, setPeriod] = useState(30);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async (days = period) => {
    try {
      const [ovRes, stRes] = await Promise.all([statsApi.overview(days), statsApi.streak()]);
      setOverview(ovRes.data);
      setStreak(stRes.data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadStats(period); }, [period]);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>;
  }

  const chartData = overview?.dailyChart.slice(-14) || [];
  const lineData = {
    labels: chartData.map((d) => d.date.slice(5)), // MM-DD
    datasets: [{ data: chartData.map((d) => d.average), strokeWidth: 2.5, color: () => Colors.primary }],
  };

  const distEntries = Object.entries(overview?.distribution || {});
  const barData = {
    labels: distEntries.map(([k]) => k.slice(0, 7)),
    datasets: [{ data: distEntries.map(([, v]) => v) }],
  };

  const avgMoodOption = overview?.summary.avgScore
    ? MOOD_OPTIONS.find((o) => o.score === Math.round(overview.summary.avgScore!)) || MOOD_OPTIONS[4]
    : null;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadStats(); }} tintColor={Colors.primary} />}
    >
      {/* Period selector */}
      <View style={styles.periodRow}>
        {PERIOD_OPTIONS.map((o) => (
          <TouchableOpacity
            key={o.value}
            style={[styles.periodBtn, period === o.value && styles.periodBtnActive]}
            onPress={() => setPeriod(o.value)}
          >
            <Text style={[styles.periodText, period === o.value && styles.periodTextActive]}>{o.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Summary cards */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNum}>{streak?.streak || 0}</Text>
          <Text style={styles.summaryLabel}>🔥 Серия дней</Text>
        </View>
        <View style={styles.summaryCard}>
          {avgMoodOption
            ? <>
                <Text style={styles.summaryEmoji}>{avgMoodOption.emoji}</Text>
                <Text style={[styles.summaryLabel, { color: avgMoodOption.color }]}>{overview?.summary.avgScore?.toFixed(1)}/10</Text>
              </>
            : <Text style={styles.summaryLabel}>Нет данных</Text>
          }
          <Text style={styles.summarySubLabel}>Средний балл</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNum}>{streak?.totalDays || 0}</Text>
          <Text style={styles.summaryLabel}>📅 Всего дней</Text>
        </View>
      </View>

      {/* Line chart */}
      {chartData.length > 1 && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Динамика настроения</Text>
          <LineChart
            data={lineData}
            width={SCREEN_WIDTH - Spacing.md * 2 - Spacing.md * 2}
            height={180}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
            withDots={false}
            withInnerLines={false}
          />
        </View>
      )}

      {/* Bar chart distribution */}
      {distEntries.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Распределение настроений</Text>
          <BarChart
            data={barData}
            width={SCREEN_WIDTH - Spacing.md * 2 - Spacing.md * 2}
            height={160}
            chartConfig={{ ...chartConfig, color: (opacity = 1) => `rgba(236, 72, 153, ${opacity})` }}
            style={styles.chart}
            showValuesOnTopOfBars
            yAxisLabel=""
            yAxisSuffix=""
          />
        </View>
      )}

      {/* Top factors */}
      {(overview?.topFactors?.length || 0) > 0 && (
        <View style={styles.factorsCard}>
          <Text style={styles.chartTitle}>Частые факторы</Text>
          {overview!.topFactors.map(({ factor, count }) => (
            <View key={factor} style={styles.factorRow}>
              <Text style={styles.factorName}>{factor}</Text>
              <View style={styles.factorBar}>
                <View
                  style={[
                    styles.factorFill,
                    { width: `${(count / (overview!.topFactors[0]?.count || 1)) * 100}%` },
                  ]}
                />
              </View>
              <Text style={styles.factorCount}>{count}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const chartConfig = {
  backgroundColor: Colors.surface,
  backgroundGradientFrom: Colors.surface,
  backgroundGradientTo: Colors.surface,
  decimalPlaces: 1,
  color: (opacity = 1) => `rgba(124, 58, 237, ${opacity})`,
  labelColor: () => Colors.textSecondary,
  propsForDots: { r: '4', strokeWidth: '2', stroke: Colors.primary },
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  container: { padding: Spacing.md, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  periodRow: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 14, padding: 4, marginBottom: Spacing.md },
  periodBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  periodBtnActive: { backgroundColor: Colors.primary },
  periodText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  periodTextActive: { color: '#fff', fontWeight: '700' },
  summaryRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  summaryCard: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: 16, padding: Spacing.md, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  summaryNum: { fontSize: 28, fontWeight: '800', color: Colors.primary },
  summaryEmoji: { fontSize: 28 },
  summaryLabel: { fontSize: 12, color: Colors.textMuted, textAlign: 'center', marginTop: 2 },
  summarySubLabel: { fontSize: 11, color: Colors.textMuted },
  chartCard: {
    backgroundColor: Colors.surface, borderRadius: 20, padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  chartTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  chart: { borderRadius: 12 },
  factorsCard: {
    backgroundColor: Colors.surface, borderRadius: 20, padding: Spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  factorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  factorName: { width: 90, fontSize: 13, color: Colors.text },
  factorBar: { flex: 1, height: 8, backgroundColor: Colors.surfaceAlt, borderRadius: 4, marginHorizontal: 8, overflow: 'hidden' },
  factorFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 4 },
  factorCount: { width: 24, fontSize: 13, color: Colors.textMuted, textAlign: 'right' },
});
