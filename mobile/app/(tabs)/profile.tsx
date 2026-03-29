import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../src/services/store';
import { authApi } from '../../src/services/api';
import { Colors, Spacing, Typography } from '../../src/types/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await authApi.updateProfile({ name: name.trim() });
      setEditing(false);
    } catch {
      Alert.alert('Ошибка', 'Не удалось сохранить изменения');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Выйти?', 'Вы уверены, что хотите выйти из аккаунта?', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Выйти', style: 'destructive', onPress: logout },
    ]);
  };

  const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'МН';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {/* Avatar block */}
      <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.avatarSection}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.userName}>{user?.name}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
      </LinearGradient>

      {/* Edit name */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Имя профиля</Text>
        {editing ? (
          <View>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              autoFocus
              placeholder="Введите имя"
              placeholderTextColor={Colors.textMuted}
            />
            <View style={styles.editBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => { setEditing(false); setName(user?.name || ''); }}>
                <Text style={styles.cancelBtnText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                {saving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.saveBtnText}>Сохранить</Text>}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={styles.editRow} onPress={() => setEditing(true)}>
            <Text style={styles.editValue}>{user?.name}</Text>
            <Text style={styles.editHint}>✏️ Изменить</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Info cards */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Информация</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{user?.email}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Аккаунт создан</Text>
          <Text style={styles.infoValue}>
            {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('ru-RU') : '—'}
          </Text>
        </View>
      </View>

      {/* Tips */}
      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>Советы психолога 🧠</Text>
        {TIPS.map((tip, i) => (
          <View key={i} style={styles.tipRow}>
            <Text style={styles.tipIcon}>{tip.icon}</Text>
            <Text style={styles.tipText}>{tip.text}</Text>
          </View>
        ))}
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Выйти из аккаунта</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const TIPS = [
  { icon: '📅', text: 'Отмечайте настроение каждый день — это помогает замечать паттерны' },
  { icon: '✍️', text: 'Записывайте мысли без цензуры — дневник только для вас' },
  { icon: '🔍', text: 'Изучайте, какие события влияют на ваше состояние' },
  { icon: '🌱', text: 'Маленький прогресс каждый день лучше, чем ничего' },
];

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  container: { paddingBottom: 32 },
  avatarSection: { alignItems: 'center', padding: Spacing.xl, paddingTop: Spacing.xxl },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm,
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: '#fff' },
  userName: { fontSize: 22, fontWeight: '700', color: '#fff', marginBottom: 4 },
  userEmail: { fontSize: 14, color: 'rgba(255,255,255,0.75)' },
  card: {
    backgroundColor: Colors.surface, margin: Spacing.md, marginBottom: 0,
    borderRadius: 20, padding: Spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardTitle: { ...Typography.h3, marginBottom: Spacing.sm },
  input: {
    backgroundColor: Colors.background, borderRadius: 12, padding: Spacing.md,
    fontSize: 16, color: Colors.text, borderWidth: 1, borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  editBtns: { flexDirection: 'row', gap: Spacing.sm },
  cancelBtn: { flex: 1, padding: 12, borderRadius: 12, backgroundColor: Colors.surfaceAlt, alignItems: 'center' },
  cancelBtnText: { color: Colors.textSecondary, fontWeight: '600' },
  saveBtn: { flex: 1, padding: 12, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700' },
  editRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  editValue: { fontSize: 16, color: Colors.text },
  editHint: { fontSize: 13, color: Colors.primary },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.border },
  infoLabel: { fontSize: 14, color: Colors.textSecondary },
  infoValue: { fontSize: 14, color: Colors.text, fontWeight: '500' },
  tipsCard: {
    backgroundColor: Colors.surfaceAlt, margin: Spacing.md, marginBottom: 0,
    borderRadius: 20, padding: Spacing.md,
  },
  tipsTitle: { ...Typography.h3, color: Colors.primary, marginBottom: Spacing.sm },
  tipRow: { flexDirection: 'row', marginBottom: Spacing.sm, gap: Spacing.sm },
  tipIcon: { fontSize: 18, width: 26 },
  tipText: { flex: 1, fontSize: 14, color: Colors.text, lineHeight: 20 },
  logoutBtn: {
    margin: Spacing.md, padding: Spacing.md, borderRadius: 16,
    backgroundColor: '#FEE2E2', alignItems: 'center', marginTop: Spacing.lg,
  },
  logoutText: { color: Colors.error, fontWeight: '700', fontSize: 16 },
});
