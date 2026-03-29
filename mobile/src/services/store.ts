import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Mood, Note } from '../types';
import { authApi } from './api';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,

  loadUser: async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        const { data } = await authApi.me();
        set({ user: data, token, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      await AsyncStorage.removeItem('auth_token');
      set({ user: null, token: null, isLoading: false });
    }
  },

  login: async (email, password) => {
    const { data } = await authApi.login({ email, password });
    await AsyncStorage.setItem('auth_token', data.token);
    set({ user: data.user, token: data.token });
  },

  register: async (email, password, name) => {
    const { data } = await authApi.register({ email, password, name });
    await AsyncStorage.setItem('auth_token', data.token);
    set({ user: data.user, token: data.token });
  },

  logout: async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    await AsyncStorage.removeItem('auth_token');
    set({ user: null, token: null });
  },
}));

interface MoodState {
  moods: Mood[];
  setMoods: (moods: Mood[]) => void;
  addMood: (mood: Mood) => void;
  updateMood: (mood: Mood) => void;
  removeMood: (id: string) => void;
}

export const useMoodStore = create<MoodState>((set) => ({
  moods: [],
  setMoods: (moods) => set({ moods }),
  addMood: (mood) => set((s) => ({ moods: [mood, ...s.moods] })),
  updateMood: (mood) => set((s) => ({ moods: s.moods.map((m) => m.id === mood.id ? mood : m) })),
  removeMood: (id) => set((s) => ({ moods: s.moods.filter((m) => m.id !== id) })),
}));

interface NoteState {
  notes: Note[];
  setNotes: (notes: Note[]) => void;
  addNote: (note: Note) => void;
  updateNote: (note: Note) => void;
  removeNote: (id: string) => void;
}

export const useNoteStore = create<NoteState>((set) => ({
  notes: [],
  setNotes: (notes) => set({ notes }),
  addNote: (note) => set((s) => ({ notes: [note, ...s.notes] })),
  updateNote: (note) => set((s) => ({ notes: s.notes.map((n) => n.id === note.id ? note : n) })),
  removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
}));
