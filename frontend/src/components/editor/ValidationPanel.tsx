import React, { useState } from 'react';
import { ValidationResult, Suggestion } from '../../types';
import { useProjectStore } from '../../store/project';
import { apiClient } from '../../services/api';

interface ValidationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ValidationPanel: React.FC<ValidationPanelProps> = ({ isOpen, onClose }) => {
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { currentProject } = useProjectStore();

  const runValidation = async () => {
    if (!currentProject) return;
    
    setIsLoading(true);
    try {
      const result = await apiClient.validateProject(currentProject.id);
      setValidation(result);
      
      const suggestionsData = await apiClient.getOptimizationSuggestions(currentProject.id);
      setSuggestions(suggestionsData);
    } catch (err) {
      console.error('Validation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (isOpen && currentProject) {
      runValidation();
    }
  }, [isOpen, currentProject?.id]);

  if (!isOpen || !validation) return null;

  return (
    <div className="fixed right-0 top-16 bottom-0 w-96 bg-white border-l border-gray-200 shadow-xl overflow-y-auto">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
        <h2 className="text-lg font-bold text-gray-800">Validation RGIE</h2>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-xl">
          ✕
        </button>
      </div>

      <div className="p-4 space-y-6">
        <div className={`p-4 rounded-lg border-2 ${
          validation.is_valid 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-2xl">
              {validation.is_valid ? '✅' : '❌'}
            </span>
            <span className={`font-bold text-lg ${
              validation.is_valid ? 'text-green-700' : 'text-red-700'
            }`}>
              {validation.is_valid ? 'Projet valide' : 'Projet invalide'}
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-2">
            Statistiques
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-100 p-3 rounded">
              <div className="text-2xl font-bold text-primary-600">
                {validation.statistics.total_elements}
              </div>
              <div className="text-xs text-gray-600">Éléments</div>
            </div>
            <div className="bg-gray-100 p-3 rounded">
              <div className="text-2xl font-bold text-primary-600">
                {validation.statistics.total_circuits}
              </div>
              <div className="text-xs text-gray-600">Circuits</div>
            </div>
            <div className="bg-gray-100 p-3 rounded">
              <div className="text-2xl font-bold text-primary-600">
                {validation.statistics.total_power_kw.toFixed(1)}
              </div>
              <div className="text-xs text-gray-600">Puissance (kW)</div>
            </div>
            <div className="bg-gray-100 p-3 rounded">
              <div className="text-2xl font-bold text-primary-600">
                {validation.statistics.total_cable_length_m.toFixed(1)}
              </div>
              <div className="text-xs text-gray-600">Câbles (m)</div>
            </div>
          </div>
        </div>

        {validation.errors.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-red-600 mb-2">
              Erreurs ({validation.errors.length})
            </h3>
            <div className="space-y-2">
              {validation.errors.map((error, idx) => (
                <div key={idx} className="bg-red-50 border border-red-200 p-3 rounded text-red-700 text-sm">
                  ⚠️ {error}
                </div>
              ))}
            </div>
          </div>
        )}

        {validation.warnings.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-yellow-600 mb-2">
              Avertissements ({validation.warnings.length})
            </h3>
            <div className="space-y-2">
              {validation.warnings.map((warning, idx) => (
                <div key={idx} className="bg-yellow-50 border border-yellow-200 p-3 rounded text-yellow-700 text-sm">
                  ⚠️ {warning}
                </div>
              ))}
            </div>
          </div>
        )}

        {suggestions.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-blue-600 mb-2">
              Suggestions d'optimisation ({suggestions.length})
            </h3>
            <div className="space-y-2">
              {suggestions.map((suggestion, idx) => (
                <div key={idx} className="bg-blue-50 border border-blue-200 p-3 rounded text-blue-700 text-sm">
                  💡 {suggestion.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <span className="ml-3 text-gray-600">Validation en cours...</span>
          </div>
        )}
      </div>
    </div>
  );
};
