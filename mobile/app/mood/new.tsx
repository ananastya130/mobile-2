import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { moodsApi } from '../../src/services/api';
import { useMoodStore } from '../../src/services/store';
import { Colors, MOOD_FACTORS, MOOD_OPTIONS, Spacing, Typography } from '../../src/types/theme';

export default function NewMoodScreen() {
  const { addMood } = useMoodStore();
  const [selectedScore, setSelectedScore] = useState<number | null>(null);
  const [selectedFactors, setSelectedFactors] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedOption = selectedScore !== null ? MOOD_OPTIONS.find((o) => o.score === selectedScore) : null;

  const toggleFactor = (key: string) => {
    setSelectedFactors((prev) =>
      prev.includes(key) ? prev.filter((f) => f !== key) : [...prev, key],
    );
  };

  const handleSave = async () => {
    if (!selectedScore || !selectedOption) {
      Alert.alert('Выберите настроение', 'Нажмите на одно из эмодзи');
      return;
    }
    setSaving(true);
    try {
      const res = await moodsApi.create({
        score: selectedOption.score,
        emoji: selectedOption.emoji,
        label: selectedOption.label,
        factors: selectedFactors,
        note: note.trim() || undefined,
      });
      addMood(res.data);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      Alert.alert('Ошибка', 'Не удалось сохранить запись');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.headerClose}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Как вы себя чувствуете?</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving || !selectedScore}>
          {saving
            ? <ActivityIndicator color={Colors.primary} size="small" />
            : <Text style={[styles.headerSave, !selectedScore && styles.headerSaveDim]}>Сохранить</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Selected state */}
        {selectedOption && (
          <View style={[styles.selectedBanner, { backgroundColor: selectedOption.color + '18' }]}>
            <Text style={styles.selectedEmoji}>{selectedOption.emoji}</Text>
            <Text style={[styles.selectedLabel, { color: selectedOption.color }]}>{selectedOption.label}</Text>
            <Text style={[styles.selectedScore, { color: selectedOption.color }]}>{selectedOption.score}/10</Text>
          </View>
        )}

        {/* Emoji picker */}
        <Text style={styles.sectionLabel}>Выберите настроение</Text>
        <View style={styles.emojiGrid}>
          {MOOD_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.score}
              style={[
                styles.emojiCell,
                selectedScore === opt.score && { backgroundColor: opt.color, transform: [{ scale: 1.12 }] },
              ]}
              onPress={() => {
                setSelectedScore(opt.score);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              activeOpacity={0.75}
            >
              <Text style={styles.emojiIcon}>{opt.emoji}</Text>
              <Text style={[styles.emojiScore, selectedScore === opt.score && { color: '#fff' }]}>{opt.score}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Factors */}
        <Text style={styles.sectionLabel}>Что повлияло? (необязательно)</Text>
        <View style={styles.factorsGrid}>
          {MOOD_FACTORS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.factorChip, selectedFactors.includes(f.key) && styles.factorChipActive]}
              onPress={() => toggleFactor(f.key)}
              activeOpacity={0.8}
            >
              <Text style={styles.factorChipIcon}>{f.icon}</Text>
              <Text style={[styles.factorChipLabel, selectedFactors.includes(f.key) && styles.factorChipLabelActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Note */}
        <Text style={styles.sectionLabel}>Краткая заметка (необязательно)</Text>
        <TextInput
          style={styles.noteInput}
          placeholder="Что происходит? Опишите своё состояние..."
          placeholderTextColor={Colors.textMuted}
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={4}
          maxLength={500}
          textAlignVertical="top"
        />
        <Text style={styles.charCount}>{note.length}/500</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.md, paddingTop: Spacing.xl,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerClose: { fontSize: 20, color: Colors.textMuted, padding: 4 },
  headerTitle: { ...Typography.h3 },
  headerSave: { fontSize: 16, color: Colors.primary, fontWeight: '700' },
  headerSaveDim: { opacity: 0.35 },
  container: { padding: Spacing.md, paddingBottom: 32 },
  selectedBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, borderRadius: 16, padding: Spacing.md, marginBottom: Spacing.md,
  },
  selectedEmoji: { fontSize: 32 },
  selectedLabel: { fontSize: 20, fontWeight: '700', flex: 1 },
  selectedScore: { fontSize: 18, fontWeight: '800' },
  sectionLabel: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, marginBottom: Spacing.sm, marginTop: Spacing.md },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.sm },
  emojiCell: {
    width: '18%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.surface, borderRadius: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  emojiIcon: { fontSize: 26 },
  emojiScore: { fontSize: 11, color: Colors.textMuted, fontWeight: '600', marginTop: 2 },
  factorsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  factorChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.surface, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  factorChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  factorChipIcon: { fontSize: 16 },
  factorChipLabel: { fontSize: 13, color: Colors.text, fontWeight: '500' },
  factorChipLabelActive: { color: '#fff' },
  noteInput: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: Spacing.md,
    fontSize: 15, color: Colors.text, minHeight: 120,
    borderWidth: 1, borderColor: Colors.border,
  },
  charCount: { fontSize: 12, color: Colors.textMuted, textAlign: 'right', marginTop: 4 },
});
