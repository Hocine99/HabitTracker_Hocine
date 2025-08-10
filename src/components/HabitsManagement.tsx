import React, { useState } from 'react';
import { Plus, Edit3, Archive, Trash2, Save, X } from 'lucide-react';
import { Habit } from '../types';

interface HabitsManagementProps {
  habits: Habit[];
  onAddHabit: (habit: Omit<Habit, 'id' | 'createdDate'>) => void;
  onUpdateHabit: (id: string, updates: Partial<Habit>) => void;
  onDeleteHabit: (id: string) => void;
}

const CATEGORIES = ['Santé', 'Productivité', 'Personnel', 'Autre'] as const;
const CATEGORY_COLORS = {
  'Santé': '#4CAF50',
  'Productivité': '#2196F3',
  'Personnel': '#9C27B0',
  'Autre': '#FF9800'
};

const HabitsManagement: React.FC<HabitsManagementProps> = ({
  habits,
  onAddHabit,
  onUpdateHabit,
  onDeleteHabit
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Santé' as const,
    frequency: 'daily' as const,
    customDays: [] as number[]
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'Santé',
      frequency: 'daily',
      customDays: []
    });
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) return;

    const newHabit: Omit<Habit, 'id' | 'createdDate'> = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      category: formData.category,
      color: CATEGORY_COLORS[formData.category],
      frequency: formData.frequency,
      customDays: formData.frequency === 'custom' ? formData.customDays : undefined,
      archived: false
    };

    if (editingId) {
      onUpdateHabit(editingId, newHabit);
      setEditingId(null);
    } else {
      onAddHabit(newHabit);
      setIsAdding(false);
    }

    resetForm();
  };

  const handleEdit = (habit: Habit) => {
    setFormData({
      name: habit.name,
      description: habit.description || '',
      category: habit.category,
      frequency: habit.frequency,
      customDays: habit.customDays || []
    });
    setEditingId(habit.id);
    setIsAdding(true);
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    resetForm();
  };

  const toggleArchive = (habit: Habit) => {
    onUpdateHabit(habit.id, { archived: !habit.archived });
  };

  const activeHabits = habits.filter(h => !h.archived);
  const archivedHabits = habits.filter(h => h.archived);
  const displayHabits = showArchived ? archivedHabits : activeHabits;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-white">Gestion des Habitudes</h2>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              showArchived
                ? 'bg-gray-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {showArchived ? 'Voir actives' : 'Voir archivées'} ({showArchived ? archivedHabits.length : activeHabits.length})
          </button>
          
          {!showArchived && !isAdding && (
            <button
              onClick={() => setIsAdding(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Nouvelle habitude</span>
            </button>
          )}
        </div>
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h3 className="text-xl font-semibold text-white mb-6">
            {editingId ? 'Modifier l\'habitude' : 'Nouvelle habitude'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Nom *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Faire du sport"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Catégorie
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                {CATEGORIES.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description (optionnelle)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Description de l'habitude..."
                rows={3}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Fréquence
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="frequency"
                    value="daily"
                    checked={formData.frequency === 'daily'}
                    onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value as any }))}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-white">Quotidienne</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="frequency"
                    value="weekly"
                    checked={formData.frequency === 'weekly'}
                    onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value as any }))}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-white">Hebdomadaire</span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={handleCancel}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg text-white transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Annuler</span>
            </button>
            <button
              onClick={handleSubmit}
              disabled={!formData.name.trim()}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg text-white transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{editingId ? 'Sauvegarder' : 'Ajouter'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Habits List */}
      <div className="space-y-4">
        {displayHabits.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">
              {showArchived ? 'Aucune habitude archivée' : 'Aucune habitude active'}
            </p>
            {!showArchived && (
              <p className="text-gray-500 text-sm mt-2">
                Cliquez sur "Nouvelle habitude" pour commencer
              </p>
            )}
          </div>
        ) : (
          displayHabits.map(habit => (
            <div
              key={habit.id}
              className="bg-gray-800 rounded-lg p-4 border-l-4 transition-all duration-200 hover:bg-gray-750"
              style={{ borderLeftColor: habit.color }}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-lg font-medium text-white">{habit.name}</h4>
                    <span
                      className="text-xs font-medium px-2 py-1 rounded-full"
                      style={{ 
                        backgroundColor: habit.color + '20',
                        color: habit.color 
                      }}
                    >
                      {habit.category}
                    </span>
                    <span className="text-xs text-gray-400 px-2 py-1 bg-gray-700 rounded-full">
                      {habit.frequency === 'daily' ? 'Quotidienne' : 'Hebdomadaire'}
                    </span>
                  </div>
                  
                  {habit.description && (
                    <p className="text-gray-400 text-sm mb-2">{habit.description}</p>
                  )}
                  
                  <p className="text-xs text-gray-500">
                    Créée le {new Date(habit.createdDate).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                
                <div className="flex items-center space-x-2">
                  {!showArchived && (
                    <button
                      onClick={() => handleEdit(habit)}
                      className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-700 rounded-lg transition-colors"
                      title="Modifier"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}
                  
                  <button
                    onClick={() => toggleArchive(habit)}
                    className="p-2 text-gray-400 hover:text-yellow-400 hover:bg-gray-700 rounded-lg transition-colors"
                    title={habit.archived ? 'Désarchiver' : 'Archiver'}
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => onDeleteHabit(habit.id)}
                    className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors"
                    title="Supprimer définitivement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HabitsManagement;