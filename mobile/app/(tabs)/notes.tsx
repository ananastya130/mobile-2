import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { notesApi } from '../../src/services/api';
import { useNoteStore } from '../../src/services/store';
import NoteCard from '../../src/components/NoteCard';
import { Colors, Spacing } from '../../src/types/theme';
import { Note } from '../../src/types';

export default function NotesScreen() {
  const { notes, setNotes, removeNote } = useNoteStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadNotes = useCallback(async (p = 1, q = search, refresh = false) => {
    try {
      const res = await notesApi.list({ page: p, limit: 20, search: q || undefined });
      const newNotes = res.data.data;
      if (refresh || p === 1) {
        setNotes(newNotes);
      } else {
        setNotes([...notes, ...newNotes]);
      }
      setHasMore(p < res.data.pagination.pages);
      setPage(p);
    } catch {
      Alert.alert('Ошибка', 'Не удалось загрузить заметки');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [notes, setNotes, search]);

  useEffect(() => { loadNotes(1, '', true); }, []);

  const handleSearch = useCallback((text: string) => {
    setSearch(text);
    setLoading(true);
    loadNotes(1, text, true);
  }, [loadNotes]);

  const handleDelete = (id: string) => {
    Alert.alert('Удалить заметку?', 'Это действие нельзя отменить', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить', style: 'destructive',
        onPress: async () => {
          try {
            await notesApi.remove(id);
            removeNote(id);
          } catch {
            Alert.alert('Ошибка', 'Не удалось удалить заметку');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Note }) => (
    <NoteCard
      note={item}
      onPress={() => router.push(`/note/${item.id}`)}
      onDelete={() => handleDelete(item.id)}
    />
  );

  return (
    <View style={styles.screen}>
      {/* Search bar */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Поиск заметок..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={handleSearch}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {loading
        ? <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
        : (
          <FlatList
            data={notes}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => { setRefreshing(true); loadNotes(1, search, true); }}
                tintColor={Colors.primary}
              />
            }
            onEndReached={() => {
              if (hasMore && !loadingMore) {
                setLoadingMore(true);
                loadNotes(page + 1);
              }
            }}
            onEndReachedThreshold={0.4}
            ListFooterComponent={loadingMore ? <ActivityIndicator color={Colors.primary} style={{ margin: 16 }} /> : null}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>📝</Text>
                <Text style={styles.emptyText}>
                  {search ? 'Ничего не найдено' : 'Нет заметок'}
                </Text>
                {!search && (
                  <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/note/new')}>
                    <Text style={styles.emptyBtnText}>Написать заметку</Text>
                  </TouchableOpacity>
                )}
              </View>
            }
          />
        )
      }

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/note/new')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, margin: Spacing.md, borderRadius: 14,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    borderWidth: 1, borderColor: Colors.border,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: Colors.text },
  list: { paddingHorizontal: Spacing.md, paddingBottom: 80 },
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
