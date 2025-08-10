import React from 'react';
import { Check, X } from 'lucide-react';
import { Habit, Completion } from '../types';
import { getWeekDays, formatDate } from '../utils/dateUtils';

interface WeekViewProps {
  habits: Habit[];
  completions: Completion[];
  selectedDate: Date;
  onToggleCompletion: (habitId: string, date: string) => void;
  onDateChange: (date: Date) => void;
}

const WeekView: React.FC<WeekViewProps> = ({
  habits,
  completions,
  selectedDate,
  onToggleCompletion,
  onDateChange
}) => {
  const activeHabits = habits.filter(h => !h.archived);
  const weekDays = getWeekDays(selectedDate);

  const getCompletionStatus = (habitId: string, date: Date): boolean => {
    const dateStr = formatDate(date);
    const completion = completions.find(
      c => c.habitId === habitId && c.date === dateStr
    );
    return completion?.completed || false;
  };

  const handleWeekNavigation = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    onDateChange(newDate);
  };

  const getDayProgress = (date: Date): number => {
    if (activeHabits.length === 0) return 0;
    const completedCount = activeHabits.filter(habit => 
      getCompletionStatus(habit.id, date)
    ).length;
    return Math.round((completedCount / activeHabits.length) * 100);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Week Navigation */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => handleWeekNavigation('prev')}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors"
        >
          ← Semaine précédente
        </button>
        
        <h2 className="text-2xl font-bold text-white">
          Semaine du {weekDays[0].toLocaleDateString('fr-FR', { 
            day: 'numeric', 
            month: 'long',
            year: 'numeric'
          })}
        </h2>
        
        <button
          onClick={() => handleWeekNavigation('next')}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors"
        >
          Semaine suivante →
        </button>
      </div>

      {/* Week Overview */}
      <div className="grid grid-cols-7 gap-4 mb-8">
        {weekDays.map(date => {
          const progress = getDayProgress(date);
          const isToday = new Date().toDateString() === date.toDateString();
          
          return (
            <div
              key={date.toISOString()}
              className={`bg-gray-800 rounded-lg p-4 text-center ${
                isToday ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="text-sm font-medium text-gray-400 mb-1">
                {date.toLocaleDateString('fr-FR', { weekday: 'short' })}
              </div>
              <div className="text-lg font-bold text-white mb-2">
                {date.getDate()}
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2 mb-1">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    progress === 100 ? 'bg-green-500' : progress >= 50 ? 'bg-blue-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-xs text-gray-400">{progress}%</div>
            </div>
          );
        })}
      </div>

      {/* Habits Grid */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left p-4 text-white font-semibold w-64">
                  Habitude
                </th>
                {weekDays.map(date => (
                  <th key={date.toISOString()} className="text-center p-4 text-white font-semibold min-w-20">
                    <div className="text-xs text-gray-400 mb-1">
                      {date.toLocaleDateString('fr-FR', { weekday: 'short' })}
                    </div>
                    <div>{date.getDate()}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeHabits.map(habit => (
                <tr key={habit.id} className="border-b border-gray-700 last:border-b-0 hover:bg-gray-750">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: habit.color }}
                      />
                      <div>
                        <div className="text-white font-medium">{habit.name}</div>
                        <div className="text-sm text-gray-400">{habit.category}</div>
                      </div>
                    </div>
                  </td>
                  {weekDays.map(date => {
                    const isCompleted = getCompletionStatus(habit.id, date);
                    const dateStr = formatDate(date);
                    
                    return (
                      <td key={date.toISOString()} className="p-4 text-center">
                        <button
                          onClick={() => onToggleCompletion(habit.id, dateStr)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                            isCompleted
                              ? 'bg-green-500 text-white hover:bg-green-600'
                              : 'bg-gray-600 text-gray-400 hover:bg-gray-500'
                          }`}
                        >
                          {isCompleted ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <X className="w-4 h-4 opacity-50" />
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {activeHabits.length === 0 && (
          <div className="p-8 text-center">
            <p className="text-gray-400">Aucune habitude active</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeekView;