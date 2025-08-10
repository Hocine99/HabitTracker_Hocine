import { Habit, Completion, HabitStats } from '../types';
import { formatDate, getLast30Days } from './dateUtils';

export const calculateHabitStats = (
  habit: Habit,
  completions: Completion[]
): HabitStats => {
  const habitCompletions = completions
    .filter(c => c.habitId === habit.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const currentStreak = calculateCurrentStreak(habitCompletions);
  const bestStreak = calculateBestStreak(habitCompletions);
  const completionRate7Days = calculateCompletionRate(habitCompletions, 7);
  const completionRate30Days = calculateCompletionRate(habitCompletions, 30);
  const completionRateYear = calculateCompletionRate(habitCompletions, 365);
  const totalCompletions = habitCompletions.filter(c => c.completed).length;

  return {
    habitId: habit.id,
    currentStreak,
    bestStreak,
    completionRate7Days,
    completionRate30Days,
    completionRateYear,
    totalCompletions
  };
};

const calculateCurrentStreak = (completions: Completion[]): number => {
  if (completions.length === 0) return 0;

  const today = new Date();
  let streak = 0;
  let currentDate = new Date(today);

  // Start from today and go backwards
  while (true) {
    const dateStr = formatDate(currentDate);
    const completion = completions.find(c => c.date === dateStr);
    
    if (!completion || !completion.completed) {
      break;
    }
    
    streak++;
    currentDate.setDate(currentDate.getDate() - 1);
  }

  return streak;
};

const calculateBestStreak = (completions: Completion[]): number => {
  if (completions.length === 0) return 0;

  let bestStreak = 0;
  let currentStreak = 0;
  const sortedCompletions = [...completions].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  for (let i = 0; i < sortedCompletions.length; i++) {
    if (sortedCompletions[i].completed) {
      currentStreak++;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
  }

  return bestStreak;
};

const calculateCompletionRate = (completions: Completion[], days: number): number => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  const recentCompletions = completions.filter(c => 
    new Date(c.date) >= cutoffDate
  );

  if (recentCompletions.length === 0) return 0;

  const completedCount = recentCompletions.filter(c => c.completed).length;
  return Math.round((completedCount / recentCompletions.length) * 100);
};

export const getDailyProgress = (habits: Habit[], completions: Completion[], date: Date): number => {
  const activeHabits = habits.filter(h => !h.archived);
  if (activeHabits.length === 0) return 0;

  const dateStr = formatDate(date);
  const dailyCompletions = completions.filter(c => c.date === dateStr && c.completed);
  
  return Math.round((dailyCompletions.length / activeHabits.length) * 100);
};