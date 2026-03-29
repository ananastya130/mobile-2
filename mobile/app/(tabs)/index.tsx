import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { moodsApi, notesApi, statsApi } from '../../src/services/api';
import { useAuthStore, useMoodStore, useNoteStore } from '../../src/services/store';
import MoodCard from '../../src/components/MoodCard';
import NoteCard from '../../src/components/NoteCard';
import { Colors, MOOD_OPTIONS, Spacing } from '../../src/types/theme';
import { StatsOverview } from '../../src/types';

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { moods, setMoods } = useMoodStore();
  const { notes, setNotes } = useNoteStore();
  const [stats, setStats] = useState<{ streak: number; avgScore: number | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [moodsRes, notesRes, streakRes, overviewRes] = await Promise.all([
        moodsApi.list({ limit: 5 }),
        notesApi.list({ limit: 3 }),
        statsApi.streak(),
        statsApi.overview(7),
      ]);
      setMoods(moodsRes.data.data);
      setNotes(notesRes.data.data);
      const overview = overviewRes.data as StatsOverview;
      setStats({ streak: streakRes.data.streak, avgScore: overview.summary.avgScore });
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const todayMood = MOOD_OPTIONS.find((o) => o.score === Math.round(stats?.avgScore || 0));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={Colors.primary} />}
    >
      {/* Greeting banner */}
      <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.banner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View>
          <Text style={styles.greeting}>{greeting}, {user?.name?.split(' ')[0]} 👋</Text>
          <Text style={styles.bannerDate}>{format(new Date(), 'EEEE, d MMMM', { locale: ru })}</Text>
        </View>
        {stats && (
          <View style={styles.streakBadge}>
            <Text style={styles.streakNum}>{stats.streak}</Text>
            <Text style={styles.streakLabel}>🔥 дней</Text>
          </View>
        )}
      </LinearGradient>

      {/* Quick add mood button */}
      <TouchableOpacity style={styles.addMoodBtn} onPress={() => router.push('/mood/new')} activeOpacity={0.85}>
        <Text style={styles.addMoodEmoji}>{todayMood?.emoji || '😐'}</Text>
        <View style={styles.addMoodText}>
          <Text style={styles.addMoodTitle}>Как ваше настроение?</Text>
          <Text style={styles.addMoodSub}>Нажмите, чтобы отметить</Text>
        </View>
        <Text style={styles.addMoodArrow}>+</Text>
      </TouchableOpacity>

      {/* Weekly avg */}
      {stats?.avgScore !== null && stats?.avgScore !== undefined && (
        <View style={styles.avgRow}>
          <View style={styles.avgCard}>
            <Text style={styles.avgNum}>{stats.avgScore.toFixed(1)}</Text>
            <Text style={styles.avgLabel}>Средний балл за неделю</Text>
          </View>
          <View style={styles.avgCard}>
            <Text style={styles.avgNum}>{moods.length}</Text>
            <Text style={styles.avgLabel}>Записей настроения</Text>
          </View>
          <View style={styles.avgCard}>
            <Text style={styles.avgNum}>{notes.length}</Text>
            <Text style={styles.avgLabel}>Заметок всего</Text>
          </View>
        </View>
      )}

      {/* Recent moods */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Последние записи</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/moods')}>
            <Text style={styles.seeAll}>Все →</Text>
          </TouchableOpacity>
        </View>
        {moods.slice(0, 3).map((mood) => (
          <MoodCard key={mood.id} mood={mood} onPress={() => router.push(`/mood/${mood.id}`)} />
        ))}
        {moods.length === 0 && <Text style={styles.empty}>Пока нет записей настроения</Text>}
      </View>

      {/* Recent notes */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Последние заметки</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/notes')}>
            <Text style={styles.seeAll}>Все →</Text>
          </TouchableOpacity>
        </View>
        {notes.slice(0, 2).map((note) => (
          <NoteCard key={note.id} note={note} onPress={() => router.push(`/note/${note.id}`)} />
        ))}
        {notes.length === 0 && (
          <TouchableOpacity style={styles.emptyNoteCard} onPress={() => router.push('/note/new')}>
            <Text style={styles.emptyNoteIcon}>📝</Text>
            <Text style={styles.emptyNoteText}>Написать первую заметку</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  container: { paddingBottom: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  banner: { padding: Spacing.lg, paddingTop: Spacing.xl, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontSize: 22, fontWeight: '700', color: '#fff' },
  bannerDate: { fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 2, textTransform: 'capitalize' },
  streakBadge: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 16, padding: Spacing.sm },
  streakNum: { fontSize: 24, fontWeight: '800', color: '#fff' },
  streakLabel: { fontSize: 12, color: 'rgba(255,255,255,0.85)' },
  addMoodBtn: {
    backgroundColor: Colors.surface,
    margin: Spacing.md,
    borderRadius: 20,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  addMoodEmoji: { fontSize: 40, marginRight: Spacing.sm },
  addMoodText: { flex: 1 },
  addMoodTitle: { fontSize: 17, fontWeight: '600', color: Colors.text },
  addMoodSub: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  addMoodArrow: { fontSize: 28, color: Colors.primary, fontWeight: '300' },
  avgRow: { flexDirection: 'row', paddingHorizontal: Spacing.md, gap: Spacing.sm, marginBottom: Spacing.sm },
  avgCard: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: 14,
    padding: Spacing.sm, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  avgNum: { fontSize: 22, fontWeight: '700', color: Colors.primary },
  avgLabel: { fontSize: 11, color: Colors.textMuted, textAlign: 'center', marginTop: 2 },
  section: { paddingHorizontal: Spacing.md, marginTop: Spacing.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.text },
  seeAll: { fontSize: 14, color: Colors.primary },
  empty: { textAlign: 'center', color: Colors.textMuted, padding: Spacing.lg },
  emptyNoteCard: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: Spacing.xl,
    alignItems: 'center', borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed',
  },
  emptyNoteIcon: { fontSize: 36, marginBottom: Spacing.sm },
  emptyNoteText: { color: Colors.primary, fontWeight: '600', fontSize: 15 },
});
