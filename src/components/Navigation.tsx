import React from 'react';
import { Calendar, BarChart3, Settings, Home } from 'lucide-react';

interface NavigationProps {
  activeView: 'day' | 'week' | 'month' | 'year' | 'habits';
  onViewChange: (view: 'day' | 'week' | 'month' | 'year' | 'habits') => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeView, onViewChange }) => {
  const navItems = [
    { id: 'day' as const, label: 'Aujourd\'hui', icon: Home },
    { id: 'week' as const, label: 'Semaine', icon: Calendar },
    { id: 'month' as const, label: 'Mois', icon: Calendar },
    { id: 'year' as const, label: 'Année', icon: BarChart3 },
    { id: 'habits' as const, label: 'Habitudes', icon: Settings },
  ];

  return (
    <nav className="bg-gray-800 border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">H</span>
            </div>
            <h1 className="text-xl font-bold text-white">Habit Tracker</h1>
          </div>
          
          <div className="flex space-x-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;