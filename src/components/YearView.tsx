import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { ChevronLeft, ChevronRight, TrendingUp, Calendar, Target, Award } from 'lucide-react';
import { Habit, Completion } from '../types';
import { formatDate, getLast30Days } from '../utils/dateUtils';
import { getDailyProgress, calculateHabitStats } from '../utils/statsUtils';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface YearViewProps {
  habits: Habit[];
  completions: Completion[];
}

const YearView: React.FC<YearViewProps> = ({ habits, completions }) => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const activeHabits = habits.filter(h => !h.archived);

  // Generate data for the last 30 days
  const last30Days = getLast30Days();
  const progressData = last30Days.map(date => getDailyProgress(habits, completions, date));

  const lineChartData = {
    labels: last30Days.map(date => 
      date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
    ),
    datasets: [
      {
        label: 'Progression quotidienne (%)',
        data: progressData,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Progression des 30 derniers jours',
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'bold' as const
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: '#9CA3AF'
        },
        grid: {
          color: '#374151'
        }
      },
      y: {
        min: 0,
        max: 100,
        ticks: {
          color: '#9CA3AF',
          callback: function(value: any) {
            return value + '%';
          }
        },
        grid: {
          color: '#374151'
        }
      }
    }
  };

  // Habit completion rates
  const habitStats = activeHabits.map(habit => {
    const stats = calculateHabitStats(habit, completions);
    return {
      name: habit.name,
      rate: stats.completionRate30Days,
      color: habit.color
    };
  }).sort((a, b) => b.rate - a.rate);

  const barChartData = {
    labels: habitStats.map(h => h.name),
    datasets: [
      {
        label: 'Taux de réussite (%)',
        data: habitStats.map(h => h.rate),
        backgroundColor: habitStats.map(h => h.color + '80'),
        borderColor: habitStats.map(h => h.color),
        borderWidth: 1
      }
    ]
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Taux de réussite par habitude (30 jours)',
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'bold' as const
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: '#9CA3AF',
          maxRotation: 45
        },
        grid: {
          color: '#374151'
        }
      },
      y: {
        min: 0,
        max: 100,
        ticks: {
          color: '#9CA3AF',
          callback: function(value: any) {
            return value + '%';
          }
        },
        grid: {
          color: '#374151'
        }
      }
    }
  };

  // Calculate yearly stats
  const yearlyStats = (() => {
    const yearStart = new Date(selectedYear, 0, 1);
    const yearEnd = new Date(selectedYear, 11, 31);
    const daysInYear: Date[] = [];
    
    for (let d = new Date(yearStart); d <= yearEnd; d.setDate(d.getDate() + 1)) {
      daysInYear.push(new Date(d));
    }

    const perfectDays = daysInYear.filter(date => 
      getDailyProgress(habits, completions, date) === 100
    ).length;

    const avgProgress = Math.round(
      daysInYear.reduce((sum, date) => 
        sum + getDailyProgress(habits, completions, date), 0
      ) / daysInYear.length
    );

    const totalHabitsCompleted = completions.filter(c => 
      c.completed && new Date(c.date).getFullYear() === selectedYear
    ).length;

    const bestStreak = Math.max(
      ...activeHabits.map(habit => 
        calculateHabitStats(habit, completions).bestStreak
      ),
      0
    );

    return {
      perfectDays,
      totalDays: daysInYear.length,
      avgProgress,
      totalHabitsCompleted,
      bestStreak
    };
  })();

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Year Navigation */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => setSelectedYear(selectedYear - 1)}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{selectedYear - 1}</span>
        </button>
        
        <h2 className="text-3xl font-bold text-white">
          Analyse {selectedYear}
        </h2>
        
        <button
          onClick={() => setSelectedYear(selectedYear + 1)}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors"
        >
          <span>{selectedYear + 1}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <Calendar className="w-8 h-8 text-blue-400" />
            <span className="text-2xl font-bold text-white">{yearlyStats.perfectDays}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-400 mb-1">Jours parfaits</h3>
          <p className="text-xs text-gray-500">
            {Math.round((yearlyStats.perfectDays / yearlyStats.totalDays) * 100)}% de l'année
          </p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="w-8 h-8 text-green-400" />
            <span className="text-2xl font-bold text-white">{yearlyStats.avgProgress}%</span>
          </div>
          <h3 className="text-sm font-medium text-gray-400 mb-1">Progression moyenne</h3>
          <p className="text-xs text-gray-500">Sur toute l'année</p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <Target className="w-8 h-8 text-purple-400" />
            <span className="text-2xl font-bold text-white">{yearlyStats.totalHabitsCompleted}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-400 mb-1">Habitudes accomplies</h3>
          <p className="text-xs text-gray-500">Total de l'année</p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <Award className="w-8 h-8 text-yellow-400" />
            <span className="text-2xl font-bold text-white">{yearlyStats.bestStreak}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-400 mb-1">Meilleur streak</h3>
          <p className="text-xs text-gray-500">Jours consécutifs</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="bg-gray-800 rounded-lg p-6">
          <Line data={lineChartData} options={lineChartOptions} />
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <Bar data={barChartData} options={barChartOptions} />
        </div>
      </div>

      {/* Detailed Stats */}
      <div className="mt-8">
        <h3 className="text-xl font-bold text-white mb-6">Statistiques détaillées par habitude</h3>
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left p-4 text-white font-semibold">Habitude</th>
                  <th className="text-center p-4 text-white font-semibold">Streak actuel</th>
                  <th className="text-center p-4 text-white font-semibold">Meilleur streak</th>
                  <th className="text-center p-4 text-white font-semibold">7 jours</th>
                  <th className="text-center p-4 text-white font-semibold">30 jours</th>
                  <th className="text-center p-4 text-white font-semibold">Année</th>
                  <th className="text-center p-4 text-white font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {activeHabits.map(habit => {
                  const stats = calculateHabitStats(habit, completions);
                  return (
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
                      <td className="p-4 text-center text-white font-medium">{stats.currentStreak}</td>
                      <td className="p-4 text-center text-white font-medium">{stats.bestStreak}</td>
                      <td className="p-4 text-center text-white font-medium">{stats.completionRate7Days}%</td>
                      <td className="p-4 text-center text-white font-medium">{stats.completionRate30Days}%</td>
                      <td className="p-4 text-center text-white font-medium">{stats.completionRateYear}%</td>
                      <td className="p-4 text-center text-white font-medium">{stats.totalCompletions}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default YearView;