import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Note } from '../types';
import { Colors, MOOD_OPTIONS, Spacing } from '../types/theme';

interface Props {
  note: Note;
  onPress?: () => void;
  onDelete?: () => void;
}

export default function NoteCard({ note, onPress, onDelete }: Props) {
  const moodOption = note.moodScore ? MOOD_OPTIONS.find((o) => o.score === note.moodScore) : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>{note.title}</Text>
          {note.isPrivate && <Text style={styles.lock}>🔒</Text>}
        </View>
        <Text style={styles.date}>
          {format(new Date(note.updatedAt), 'dd MMM yyyy', { locale: ru })}
        </Text>
      </View>

      <Text style={styles.preview} numberOfLines={3}>{note.content}</Text>

      <View style={styles.footer}>
        <View style={styles.tags}>
          {note.tags.slice(0, 3).map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>

        {moodOption && (
          <View style={[styles.moodBadge, { backgroundColor: moodOption.color + '22' }]}>
            <Text style={styles.moodEmoji}>{moodOption.emoji}</Text>
            <Text style={[styles.moodLabel, { color: moodOption.color }]}>{moodOption.score}</Text>
          </View>
        )}
      </View>

      {onDelete && (
        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.deleteText}>✕</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  header: { marginBottom: Spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flex: 1, fontSize: 17, fontWeight: '600', color: Colors.text },
  lock: { fontSize: 14 },
  date: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  preview: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20, marginBottom: Spacing.sm },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, flex: 1 },
  tag: { backgroundColor: Colors.surfaceAlt, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontSize: 12, color: Colors.primary },
  moodBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  moodEmoji: { fontSize: 14 },
  moodLabel: { fontSize: 13, fontWeight: '600' },
  deleteBtn: { position: 'absolute', top: Spacing.sm, right: Spacing.sm },
  deleteText: { color: Colors.textMuted, fontSize: 14 },
});
