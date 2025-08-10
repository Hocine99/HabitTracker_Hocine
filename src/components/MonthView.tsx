import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Habit, Completion } from '../types';
import { getMonthMatrix, formatDate } from '../utils/dateUtils';
import { getDailyProgress } from '../utils/statsUtils';

interface MonthViewProps {
  habits: Habit[];
  completions: Completion[];
}

const MonthView: React.FC<MonthViewProps> = ({ habits, completions }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  
  const monthMatrix = getMonthMatrix(currentYear, currentMonth);
  const monthName = currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentMonth + (direction === 'next' ? 1 : -1));
    setCurrentDate(newDate);
  };

  const getIntensityClass = (progress: number): string => {
    if (progress === 0) return 'bg-gray-700';
    if (progress < 25) return 'bg-red-900';
    if (progress < 50) return 'bg-yellow-900';
    if (progress < 75) return 'bg-blue-900';
    if (progress < 100) return 'bg-green-800';
    return 'bg-green-500';
  };

  const getDayInfo = (date: Date) => {
    const progress = getDailyProgress(habits, completions, date);
    const isCurrentMonth = date.getMonth() === currentMonth;
    const isToday = new Date().toDateString() === date.toDateString();
    
    return {
      progress,
      isCurrentMonth,
      isToday,
      intensityClass: getIntensityClass(progress)
    };
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigateMonth('prev')}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Précédent</span>
        </button>
        
        <h2 className="text-3xl font-bold text-white capitalize">
          {monthName}
        </h2>
        
        <button
          onClick={() => navigateMonth('next')}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors"
        >
          <span>Suivant</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center space-x-4 mb-8">
        <span className="text-gray-400 text-sm">Moins</span>
        <div className="flex space-x-1">
          <div className="w-3 h-3 rounded-sm bg-gray-700"></div>
          <div className="w-3 h-3 rounded-sm bg-red-900"></div>
          <div className="w-3 h-3 rounded-sm bg-yellow-900"></div>
          <div className="w-3 h-3 rounded-sm bg-blue-900"></div>
          <div className="w-3 h-3 rounded-sm bg-green-800"></div>
          <div className="w-3 h-3 rounded-sm bg-green-500"></div>
        </div>
        <span className="text-gray-400 text-sm">Plus</span>
      </div>

      {/* Calendar Grid */}
      <div className="bg-gray-800 rounded-lg p-6">
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
            <div key={day} className="text-center text-sm font-medium text-gray-400 p-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="space-y-2">
          {monthMatrix.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-7 gap-2">
              {week.map((date, dayIndex) => {
                const dayInfo = getDayInfo(date);
                
                return (
                  <div
                    key={dayIndex}
                    className={`relative aspect-square rounded-lg flex items-center justify-center text-sm transition-all duration-200 hover:scale-110 ${
                      dayInfo.intensityClass
                    } ${
                      dayInfo.isCurrentMonth ? 'opacity-100' : 'opacity-30'
                    } ${
                      dayInfo.isToday ? 'ring-2 ring-blue-500' : ''
                    }`}
                    title={`${date.toLocaleDateString('fr-FR')} - ${dayInfo.progress}% complété`}
                  >
                    <span className={`font-medium ${
                      dayInfo.progress > 50 ? 'text-white' : 'text-gray-300'
                    }`}>
                      {date.getDate()}
                    </span>
                    
                    {dayInfo.progress > 0 && (
                      <div className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-white rounded-full opacity-60"></div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        {(() => {
          const monthDays = monthMatrix.flat().filter(date => date.getMonth() === currentMonth);
          const totalDays = monthDays.length;
          const completedDays = monthDays.filter(date => getDailyProgress(habits, completions, date) === 100).length;
          const avgProgress = Math.round(
            monthDays.reduce((sum, date) => sum + getDailyProgress(habits, completions, date), 0) / totalDays
          );
          const activeStreaks = monthDays.reduce((streaks, date, index) => {
            if (getDailyProgress(habits, completions, date) === 100) {
              return streaks + 1;
            }
            return 0;
          }, 0);

          return (
            <>
              <div className="bg-gray-800 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-400 mb-2">Jours parfaits</h3>
                <p className="text-2xl font-bold text-white">{completedDays}</p>
                <p className="text-xs text-gray-500">sur {totalDays} jours</p>
              </div>
              
              <div className="bg-gray-800 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-400 mb-2">Progression moyenne</h3>
                <p className="text-2xl font-bold text-white">{avgProgress}%</p>
                <p className="text-xs text-gray-500">ce mois</p>
              </div>
              
              <div className="bg-gray-800 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-400 mb-2">Habitudes actives</h3>
                <p className="text-2xl font-bold text-white">{habits.filter(h => !h.archived).length}</p>
                <p className="text-xs text-gray-500">en cours</p>
              </div>
              
              <div className="bg-gray-800 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-400 mb-2">Taux de consistance</h3>
                <p className="text-2xl font-bold text-white">
                  {totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0}%
                </p>
                <p className="text-xs text-gray-500">jours parfaits</p>
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
};

export default MonthView;