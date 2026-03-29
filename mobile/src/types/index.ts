export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Mood {
  id: string;
  userId: string;
  score: number;       // 1–10
  emoji: string;
  label: string;
  factors: string[];
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  moodScore?: number;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MoodOption {
  score: number;
  emoji: string;
  label: string;
  color: string;
}

export interface StatsOverview {
  period: { days: number; from: string };
  summary: {
    totalMoods: number;
    totalNotes: number;
    avgScore: number | null;
    moodsInPeriod: number;
  };
  dailyChart: Array<{ date: string; average: number; count: number }>;
  distribution: Record<string, number>;
  topFactors: Array<{ factor: string; count: number }>;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}
