import { Habit, Completion } from '../types';

const HABITS_KEY = 'habit_tracker_habits';
const COMPLETIONS_KEY = 'habit_tracker_completions';

export const saveHabits = (habits: Habit[]): void => {
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
};

export const loadHabits = (): Habit[] => {
  const stored = localStorage.getItem(HABITS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveCompletions = (completions: Completion[]): void => {
  localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(completions));
};

export const loadCompletions = (): Completion[] => {
  const stored = localStorage.getItem(COMPLETIONS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const initializeWithSampleData = (): void => {
  const existingHabits = loadHabits();
  const existingCompletions = loadCompletions();

  if (existingHabits.length === 0) {
    const sampleHabits: Habit[] = [
      {
        id: '1',
        name: 'Faire du sport',
        description: '30 minutes d\'exercice physique',
        category: 'Santé',
        color: '#4CAF50',
        frequency: 'daily',
        createdDate: '2024-01-01',
        archived: false
      },
      {
        id: '2',
        name: 'Méditation',
        description: '10 minutes de méditation matinale',
        category: 'Personnel',
        color: '#9C27B0',
        frequency: 'daily',
        createdDate: '2024-01-01',
        archived: false
      },
      {
        id: '3',
        name: 'Lecture',
        description: 'Lire au moins 20 pages',
        category: 'Personnel',
        color: '#FF9800',
        frequency: 'daily',
        createdDate: '2024-01-01',
        archived: false
      },
      {
        id: '4',
        name: 'Boire 8 verres d\'eau',
        category: 'Santé',
        color: '#2196F3',
        frequency: 'daily',
        createdDate: '2024-01-01',
        archived: false
      },
      {
        id: '5',
        name: 'Planification hebdomadaire',
        description: 'Organiser la semaine à venir',
        category: 'Productivité',
        color: '#F44336',
        frequency: 'weekly',
        customDays: [0], // Sunday
        createdDate: '2024-01-01',
        archived: false
      }
    ];

    // Generate sample completions for the last 60 days
    const sampleCompletions: Completion[] = [];
    const today = new Date();
    
    for (let i = 0; i < 60; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      sampleHabits.forEach(habit => {
        if (habit.frequency === 'daily') {
          // Random completion with higher probability for more recent dates
          const recentBonus = i < 7 ? 0.3 : i < 30 ? 0.1 : 0;
          const completed = Math.random() + recentBonus > 0.4;
          
          sampleCompletions.push({
            habitId: habit.id,
            date: dateStr,
            completed
          });
        } else if (habit.frequency === 'weekly' && date.getDay() === 0) {
          // Weekly habits on Sundays
          const completed = Math.random() > 0.2;
          sampleCompletions.push({
            habitId: habit.id,
            date: dateStr,
            completed
          });
        }
      });
    }

    saveHabits(sampleHabits);
    saveCompletions(sampleCompletions);
  }
};