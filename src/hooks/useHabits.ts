import { useState, useEffect, useCallback } from 'react';
import { Habit, Completion, HabitStats } from '../types';
import { saveHabits, loadHabits, saveCompletions, loadCompletions, initializeWithSampleData } from '../utils/storage';
import { calculateHabitStats } from '../utils/statsUtils';

export const useHabits = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeWithSampleData();
    setHabits(loadHabits());
    setCompletions(loadCompletions());
    setLoading(false);
  }, []);

  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'createdDate'>) => {
    const newHabit: Habit = {
      ...habit,
      id: Date.now().toString(),
      createdDate: new Date().toISOString().split('T')[0],
    };
    
    const updatedHabits = [...habits, newHabit];
    setHabits(updatedHabits);
    saveHabits(updatedHabits);
  }, [habits]);

  const updateHabit = useCallback((id: string, updates: Partial<Habit>) => {
    const updatedHabits = habits.map(habit =>
      habit.id === id ? { ...habit, ...updates } : habit
    );
    setHabits(updatedHabits);
    saveHabits(updatedHabits);
  }, [habits]);

  const deleteHabit = useCallback((id: string) => {
    const updatedHabits = habits.filter(habit => habit.id !== id);
    const updatedCompletions = completions.filter(completion => completion.habitId !== id);
    
    setHabits(updatedHabits);
    setCompletions(updatedCompletions);
    saveHabits(updatedHabits);
    saveCompletions(updatedCompletions);
  }, [habits, completions]);

  const toggleCompletion = useCallback((habitId: string, date: string) => {
    const existingCompletion = completions.find(
      c => c.habitId === habitId && c.date === date
    );

    let updatedCompletions: Completion[];

    if (existingCompletion) {
      updatedCompletions = completions.map(completion =>
        completion.habitId === habitId && completion.date === date
          ? { ...completion, completed: !completion.completed }
          : completion
      );
    } else {
      const newCompletion: Completion = {
        habitId,
        date,
        completed: true,
      };
      updatedCompletions = [...completions, newCompletion];
    }

    setCompletions(updatedCompletions);
    saveCompletions(updatedCompletions);
  }, [completions]);

  const getHabitStats = useCallback((habitId: string): HabitStats | null => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return null;
    return calculateHabitStats(habit, completions);
  }, [habits, completions]);

  const getCompletion = useCallback((habitId: string, date: string): boolean => {
    const completion = completions.find(
      c => c.habitId === habitId && c.date === date
    );
    return completion?.completed || false;
  }, [completions]);

  return {
    habits,
    completions,
    loading,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleCompletion,
    getHabitStats,
    getCompletion,
  };
};