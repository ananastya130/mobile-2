import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { moodsApi } from '../../src/services/api';
import { useMoodStore } from '../../src/services/store';
import MoodCard from '../../src/components/MoodCard';
import { Colors, Spacing } from '../../src/types/theme';
import { Mood } from '../../src/types';

export default function MoodsScreen() {
  const { moods, setMoods, removeMood } = useMoodStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadMoods = useCallback(async (p = 1, refresh = false) => {
    try {
      const res = await moodsApi.list({ page: p, limit: 20 });
      const newMoods = res.data.data;
      if (refresh || p === 1) {
        setMoods(newMoods);
      } else {
        setMoods([...moods, ...newMoods]);
      }
      setHasMore(p < res.data.pagination.pages);
      setPage(p);
    } catch {
      Alert.alert('Ошибка', 'Не удалось загрузить записи');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [moods, setMoods]);

  useEffect(() => { loadMoods(1, true); }, []);

  const handleDelete = (id: string) => {
    Alert.alert('Удалить запись?', 'Это действие нельзя отменить', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить', style: 'destructive',
        onPress: async () => {
          try {
            await moodsApi.remove(id);
            removeMood(id);
          } catch {
            Alert.alert('Ошибка', 'Не удалось удалить запись');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Mood }) => (
    <MoodCard
      mood={item}
      onPress={() => router.push(`/mood/${item.id}`)}
      onDelete={() => handleDelete(item.id)}
    />
  );

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>;
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={moods}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); loadMoods(1, true); }}
            tintColor={Colors.primary}
          />
        }
        onEndReached={() => {
          if (hasMore && !loadingMore) {
            setLoadingMore(true);
            loadMoods(page + 1);
          }
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={loadingMore ? <ActivityIndicator color={Colors.primary} style={{ margin: 16 }} /> : null}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>😐</Text>
            <Text style={styles.emptyText}>Нет записей настроения</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/mood/new')}>
              <Text style={styles.emptyBtnText}>Добавить первую запись</Text>
            </TouchableOpacity>
          </View>
        }
      />
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/mood/new')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.md, paddingBottom: 80 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyContainer: { alignItems: 'center', padding: Spacing.xxl },
  emptyEmoji: { fontSize: 60, marginBottom: Spacing.md },
  emptyText: { fontSize: 18, color: Colors.textSecondary, marginBottom: Spacing.lg },
  emptyBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  emptyBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  fab: {
    position: 'absolute', bottom: 20, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12,
    elevation: 8,
  },
  fabText: { fontSize: 28, color: '#fff', lineHeight: 30 },
});
