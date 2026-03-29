import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, Switch,
} from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { notesApi } from '../../src/services/api';
import { useNoteStore } from '../../src/services/store';
import { Colors, MOOD_OPTIONS, Spacing, Typography } from '../../src/types/theme';

export default function NewNoteScreen() {
  const { addNote } = useNoteStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [moodScore, setMoodScore] = useState<number | null>(null);
  const [isPrivate, setIsPrivate] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) { Alert.alert('Введите заголовок', ''); return; }
    if (!content.trim()) { Alert.alert('Введите текст заметки', ''); return; }

    setSaving(true);
    try {
      const parsedTags = tags.split(',').map((t) => t.trim()).filter(Boolean);
      const res = await notesApi.create({
        title: title.trim(),
        content: content.trim(),
        tags: parsedTags,
        moodScore: moodScore ?? undefined,
        isPrivate,
      });
      addNote(res.data);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      Alert.alert('Ошибка', 'Не удалось сохранить заметку');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.headerClose}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Новая заметка</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          {saving
            ? <ActivityIndicator color={Colors.primary} size="small" />
            : <Text style={styles.headerSave}>Сохранить</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TextInput
          style={styles.titleInput}
          placeholder="Заголовок заметки..."
          placeholderTextColor={Colors.textMuted}
          value={title}
          onChangeText={setTitle}
          maxLength={200}
          returnKeyType="next"
        />

        <TextInput
          style={styles.contentInput}
          placeholder="Напишите свои мысли, чувства, события... Этот дневник только для вас."
          placeholderTextColor={Colors.textMuted}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
        />

        {/* Tags */}
        <Text style={styles.sectionLabel}>Теги (через запятую)</Text>
        <TextInput
          style={styles.tagsInput}
          placeholder="тревога, работа, семья..."
          placeholderTextColor={Colors.textMuted}
          value={tags}
          onChangeText={setTags}
        />

        {/* Mood link */}
        <Text style={styles.sectionLabel}>Связать с настроением</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.moodScroll} contentContainerStyle={styles.moodScrollContent}>
          {MOOD_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.score}
              style={[styles.moodChip, moodScore === opt.score && { backgroundColor: opt.color }]}
              onPress={() => setMoodScore(moodScore === opt.score ? null : opt.score)}
              activeOpacity={0.8}
            >
              <Text style={styles.moodChipEmoji}>{opt.emoji}</Text>
              <Text style={[styles.moodChipScore, moodScore === opt.score && { color: '#fff' }]}>{opt.score}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Privacy */}
        <View style={styles.privacyRow}>
          <View>
            <Text style={styles.privacyTitle}>Приватная заметка {isPrivate ? '🔒' : '🔓'}</Text>
            <Text style={styles.privacyHint}>Только вы можете видеть эту запись</Text>
          </View>
          <Switch
            value={isPrivate}
            onValueChange={setIsPrivate}
            trackColor={{ false: Colors.border, true: Colors.primaryLight }}
            thumbColor={isPrivate ? Colors.primary : Colors.textMuted}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.surface },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.md, paddingTop: Spacing.xl,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerClose: { fontSize: 20, color: Colors.textMuted, padding: 4 },
  headerTitle: { ...Typography.h3 },
  headerSave: { fontSize: 16, color: Colors.primary, fontWeight: '700' },
  container: { padding: Spacing.md, paddingBottom: 40 },
  titleInput: {
    fontSize: 22, fontWeight: '700', color: Colors.text,
    borderBottomWidth: 1.5, borderBottomColor: Colors.border,
    paddingBottom: Spacing.sm, marginBottom: Spacing.md,
  },
  contentInput: {
    fontSize: 16, color: Colors.text, lineHeight: 26,
    minHeight: 200, marginBottom: Spacing.lg,
  },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 8 },
  tagsInput: {
    backgroundColor: Colors.background, borderRadius: 12, padding: Spacing.sm,
    fontSize: 14, color: Colors.text, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md,
  },
  moodScroll: { marginBottom: Spacing.md },
  moodScrollContent: { gap: 8, paddingRight: Spacing.md },
  moodChip: {
    backgroundColor: Colors.background, borderRadius: 14,
    paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center',
    borderWidth: 1.5, borderColor: Colors.border,
  },
  moodChipEmoji: { fontSize: 22 },
  moodChipScore: { fontSize: 12, color: Colors.textMuted, fontWeight: '600', marginTop: 2 },
  privacyRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surfaceAlt, borderRadius: 16, padding: Spacing.md,
  },
  privacyTitle: { fontSize: 16, fontWeight: '600', color: Colors.text },
  privacyHint: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
});
