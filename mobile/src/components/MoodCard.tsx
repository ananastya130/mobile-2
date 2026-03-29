import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Mood } from '../types';
import { Colors, MOOD_OPTIONS, Spacing } from '../types/theme';

interface Props {
  mood: Mood;
  onPress?: () => void;
  onDelete?: () => void;
}

export default function MoodCard({ mood, onPress, onDelete }: Props) {
  const option = MOOD_OPTIONS.find((o) => o.score === mood.score) || MOOD_OPTIONS[4];

  return (
    <TouchableOpacity style={[styles.card, { borderLeftColor: option.color }]} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <Text style={styles.emoji}>{mood.emoji}</Text>
        <View style={styles.info}>
          <Text style={styles.label}>{mood.label}</Text>
          <Text style={styles.date}>
            {format(new Date(mood.createdAt), 'dd MMM, HH:mm', { locale: ru })}
          </Text>
        </View>
        <View style={[styles.score, { backgroundColor: option.color }]}>
          <Text style={styles.scoreText}>{mood.score}</Text>
        </View>
      </View>

      {mood.factors.length > 0 && (
        <View style={styles.factors}>
          {mood.factors.slice(0, 4).map((f) => (
            <View key={f} style={styles.factorTag}>
              <Text style={styles.factorText}>{f}</Text>
            </View>
          ))}
        </View>
      )}

      {mood.note ? <Text style={styles.note} numberOfLines={2}>{mood.note}</Text> : null}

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
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 36, marginRight: Spacing.sm },
  info: { flex: 1 },
  label: { fontSize: 16, fontWeight: '600', color: Colors.text },
  date: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  score: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  scoreText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  factors: { flexDirection: 'row', flexWrap: 'wrap', marginTop: Spacing.sm, gap: 4 },
  factorTag: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  factorText: { fontSize: 12, color: Colors.primary },
  note: { marginTop: Spacing.sm, fontSize: 14, color: Colors.textSecondary, fontStyle: 'italic' },
  deleteBtn: { position: 'absolute', top: Spacing.sm, right: Spacing.sm },
  deleteText: { color: Colors.textMuted, fontSize: 14 },
});
