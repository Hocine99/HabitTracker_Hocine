import React, { useState } from 'react';
import { useHabits } from './hooks/useHabits';
import Navigation from './components/Navigation';
import DayView from './components/DayView';
import WeekView from './components/WeekView';
import MonthView from './components/MonthView';
import YearView from './components/YearView';
import HabitsManagement from './components/HabitsManagement';

type ViewType = 'day' | 'week' | 'month' | 'year' | 'habits';

function App() {
  const [activeView, setActiveView] = useState<ViewType>('day');
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const {
    habits,
    completions,
    loading,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleCompletion
  } = useHabits();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Chargement...</div>
      </div>
    );
  }

  const renderCurrentView = () => {
    switch (activeView) {
      case 'day':
        return (
          <DayView
            habits={habits}
            completions={completions}
            selectedDate={selectedDate}
            onToggleCompletion={toggleCompletion}
            onDateChange={setSelectedDate}
          />
        );
      case 'week':
        return (
          <WeekView
            habits={habits}
            completions={completions}
            selectedDate={selectedDate}
            onToggleCompletion={toggleCompletion}
            onDateChange={setSelectedDate}
          />
        );
      case 'month':
        return (
          <MonthView
            habits={habits}
            completions={completions}
          />
        );
      case 'year':
        return (
          <YearView
            habits={habits}
            completions={completions}
          />
        );
      case 'habits':
        return (
          <HabitsManagement
            habits={habits}
            onAddHabit={addHabit}
            onUpdateHabit={updateHabit}
            onDeleteHabit={deleteHabit}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation 
        activeView={activeView}
        onViewChange={setActiveView}
      />
      <main>
        {renderCurrentView()}
      </main>
    </div>
  );
}

export default App;