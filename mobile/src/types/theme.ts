export const Colors = {
  primary: '#7C3AED',       // violet-600
  primaryLight: '#A78BFA',  // violet-400
  primaryDark: '#5B21B6',   // violet-800
  secondary: '#EC4899',     // pink-500
  background: '#F5F3FF',    // violet-50
  surface: '#FFFFFF',
  surfaceAlt: '#EDE9FE',    // violet-100
  text: '#1E1B4B',          // indigo-950
  textSecondary: '#6B7280', // gray-500
  textMuted: '#9CA3AF',     // gray-400
  border: '#DDD6FE',        // violet-200
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',

  // Mood colors 1-10
  mood: [
    '#EF4444', // 1 - red
    '#F97316', // 2 - orange
    '#F59E0B', // 3 - amber
    '#EAB308', // 4 - yellow
    '#84CC16', // 5 - lime
    '#22C55E', // 6 - green
    '#10B981', // 7 - emerald
    '#14B8A6', // 8 - teal
    '#06B6D4', // 9 - cyan
    '#7C3AED', // 10 - violet
  ],
};

export const MOOD_OPTIONS = [
  { score: 1,  emoji: '😭', label: 'Ужасно',    color: Colors.mood[0] },
  { score: 2,  emoji: '😢', label: 'Очень плохо', color: Colors.mood[1] },
  { score: 3,  emoji: '😞', label: 'Плохо',      color: Colors.mood[2] },
  { score: 4,  emoji: '😕', label: 'Не очень',   color: Colors.mood[3] },
  { score: 5,  emoji: '😐', label: 'Нейтрально', color: Colors.mood[4] },
  { score: 6,  emoji: '🙂', label: 'Неплохо',    color: Colors.mood[5] },
  { score: 7,  emoji: '😊', label: 'Хорошо',     color: Colors.mood[6] },
  { score: 8,  emoji: '😄', label: 'Отлично',    color: Colors.mood[7] },
  { score: 9,  emoji: '😁', label: 'Замечательно', color: Colors.mood[8] },
  { score: 10, emoji: '🤩', label: 'Великолепно', color: Colors.mood[9] },
];

export const MOOD_FACTORS = [
  { key: 'work',          label: 'Работа',     icon: '💼' },
  { key: 'health',        label: 'Здоровье',   icon: '❤️' },
  { key: 'relationships', label: 'Отношения',  icon: '👥' },
  { key: 'family',        label: 'Семья',      icon: '🏠' },
  { key: 'sleep',         label: 'Сон',        icon: '😴' },
  { key: 'food',          label: 'Питание',    icon: '🥗' },
  { key: 'sport',         label: 'Спорт',      icon: '🏃' },
  { key: 'hobby',         label: 'Хобби',      icon: '🎨' },
  { key: 'finance',       label: 'Финансы',    icon: '💰' },
  { key: 'weather',       label: 'Погода',     icon: '🌤' },
  { key: 'social',        label: 'Общение',    icon: '💬' },
  { key: 'learning',      label: 'Учёба',      icon: '📚' },
];

export const Typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, color: Colors.text },
  h2: { fontSize: 22, fontWeight: '600' as const, color: Colors.text },
  h3: { fontSize: 18, fontWeight: '600' as const, color: Colors.text },
  body: { fontSize: 16, color: Colors.text },
  caption: { fontSize: 13, color: Colors.textSecondary },
};

export const Spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48,
};
