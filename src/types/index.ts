export interface Habit {
  id: string;
  name: string;
  description?: string;
  category: 'Santé' | 'Productivité' | 'Personnel' | 'Autre';
  color: string;
  frequency: 'daily' | 'weekly' | 'custom';
  customDays?: number[]; // 0-6 for Sunday-Saturday
  createdDate: string;
  archived: boolean;
}

export interface Completion {
  habitId: string;
  date: string; // YYYY-MM-DD format
  completed: boolean;
}

export interface HabitStats {
  habitId: string;
  currentStreak: number;
  bestStreak: number;
  completionRate7Days: number;
  completionRate30Days: number;
  completionRateYear: number;
  totalCompletions: number;
}