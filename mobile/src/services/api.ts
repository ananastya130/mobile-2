import axios, { AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Mood, Note, PaginatedResponse, StatsOverview, User } from '../types';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://85.137.252.249:3000/api';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('auth_token');
    }
    return Promise.reject(error);
  },
);

// ── Auth ──────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; password: string; name: string }) =>
    api.post<{ user: User; token: string }>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<{ user: User; token: string }>('/auth/login', data),

  logout: () => api.post('/auth/logout'),

  me: () => api.get<User>('/auth/me'),

  updateProfile: (data: Partial<Pick<User, 'name' | 'avatarUrl'>>) =>
    api.patch<User>('/auth/me', data),
};

// ── Moods ─────────────────────────────────────────────
export const moodsApi = {
  list: (params?: { page?: number; limit?: number; from?: string; to?: string }) =>
    api.get<PaginatedResponse<Mood>>('/moods', { params }),

  get: (id: string) => api.get<Mood>(`/moods/${id}`),

  create: (data: Pick<Mood, 'score' | 'emoji' | 'label' | 'factors' | 'note'>) =>
    api.post<Mood>('/moods', data),

  update: (id: string, data: Partial<Pick<Mood, 'score' | 'emoji' | 'label' | 'factors' | 'note'>>) =>
    api.patch<Mood>(`/moods/${id}`, data),

  remove: (id: string) => api.delete(`/moods/${id}`),
};

// ── Notes ─────────────────────────────────────────────
export const notesApi = {
  list: (params?: { page?: number; limit?: number; search?: string; tag?: string }) =>
    api.get<PaginatedResponse<Note>>('/notes', { params }),

  get: (id: string) => api.get<Note>(`/notes/${id}`),

  create: (data: Pick<Note, 'title' | 'content' | 'tags' | 'moodScore' | 'isPrivate'>) =>
    api.post<Note>('/notes', data),

  update: (id: string, data: Partial<Pick<Note, 'title' | 'content' | 'tags' | 'moodScore' | 'isPrivate'>>) =>
    api.patch<Note>(`/notes/${id}`, data),

  remove: (id: string) => api.delete(`/notes/${id}`),
};

// ── Stats ─────────────────────────────────────────────
export const statsApi = {
  overview: (days?: number) =>
    api.get<StatsOverview>('/stats/overview', { params: { days } }),

  streak: () => api.get<{ streak: number; totalDays: number }>('/stats/streak'),
};
