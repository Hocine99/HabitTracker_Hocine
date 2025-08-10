import React from 'react';
import { Check, TrendingUp } from 'lucide-react';
import { Habit, Completion } from '../types';
import { formatDate, isDateToday } from '../utils/dateUtils';
import { getDailyProgress } from '../utils/statsUtils';

interface DayViewProps {
  habits: Habit[];
  completions: Completion[];
  selectedDate: Date;
  onToggleCompletion: (habitId: string, date: string) => void;
  onDateChange: (date: Date) => void;
}

const DayView: React.FC<DayViewProps> = ({
  habits,
  completions,
  selectedDate,
  onToggleCompletion,
  onDateChange
}) => {
  const activeHabits = habits.filter(h => !h.archived);
  const dateStr = formatDate(selectedDate);
  const progress = getDailyProgress(habits, completions, selectedDate);
  const isToday = isDateToday(selectedDate);

  const getCompletionStatus = (habitId: string): boolean => {
    const completion = completions.find(
      c => c.habitId === habitId && c.date === dateStr
    );
    return completion?.completed || false;
  };

  const handleDateNavigation = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    onDateChange(newDate);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Date Navigation */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => handleDateNavigation('prev')}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors"
        >
          ← Précédent
        </button>
        
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-1">
            {isToday ? 'Aujourd\'hui' : selectedDate.toLocaleDateString('fr-FR', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </h2>
          <p className="text-gray-400 text-sm">
            {selectedDate.toLocaleDateString('fr-FR')}
          </p>
        </div>
        
        <button
          onClick={() => handleDateNavigation('next')}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors"
        >
          Suivant →
        </button>
      </div>

      {/* Progress Bar */}
      <div className="bg-gray-800 rounded-lg p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-blue-400" />
            Progression du jour
          </h3>
          <span className="text-2xl font-bold text-white">{progress}%</span>
        </div>
        
        <div className="w-full bg-gray-700 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${
              progress === 100 ? 'bg-green-500' : progress >= 75 ? 'bg-blue-500' : progress >= 50 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
        
        <p className="text-gray-400 text-sm mt-2">
          {activeHabits.filter(h => getCompletionStatus(h.id)).length} / {activeHabits.length} habitudes accomplies
        </p>
      </div>

      {/* Habits List */}
      <div className="space-y-4">
        {activeHabits.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">Aucune habitude active</p>
            <p className="text-gray-500 text-sm mt-2">
              Ajoutez des habitudes dans l'onglet "Habitudes"
            </p>
          </div>
        ) : (
          activeHabits.map(habit => {
            const isCompleted = getCompletionStatus(habit.id);
            
            return (
              <div
                key={habit.id}
                className={`bg-gray-800 rounded-lg p-4 border-l-4 transition-all duration-200 hover:bg-gray-750 ${
                  isCompleted ? 'border-green-500' : 'border-gray-600'
                }`}
                style={{ borderLeftColor: isCompleted ? '#10B981' : habit.color }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    <button
                      onClick={() => onToggleCompletion(habit.id, dateStr)}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                        isCompleted
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'border-gray-500 hover:border-gray-400'
                      }`}
                    >
                      {isCompleted && <Check className="w-5 h-5" />}
                    </button>
                    
                    <div className="flex-1">
                      <h4 className={`font-medium transition-colors ${
                        isCompleted ? 'text-gray-400 line-through' : 'text-white'
                      }`}>
                        {habit.name}
                      </h4>
                      {habit.description && (
                        <p className="text-gray-500 text-sm mt-1">{habit.description}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-medium px-2 py-1 rounded-full" style={{ 
                      backgroundColor: habit.color + '20',
                      color: habit.color 
                    }}>
                      {habit.category}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default DayView;