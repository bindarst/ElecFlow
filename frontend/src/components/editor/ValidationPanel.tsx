import React, { useState, useEffect } from 'react';
import { apiClient } from '../../services/api';

interface ValidationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ValidationIssue {
  id: number;
  severity: 'error' | 'warning' | 'info';
  category: string;
  message: string;
  element_type?: string;
  element_id?: number;
}

export const ValidationPanel: React.FC<ValidationPanelProps> = ({ isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [statistics, setStatistics] = useState({
    total_elements: 0,
    total_power: 0,
    total_circuits: 0,
    validity_score: 0,
  });

  useEffect(() => {
    if (isOpen) {
      performValidation();
    }
  }, [isOpen]);

  const performValidation = async () => {
    setLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockIssues: ValidationIssue[] = [
        {
          id: 1,
          severity: 'error',
          category: 'Circuit',
          message: 'Le circuit 1 dépasse la charge maximale autorisée (3200W/16A)',
          element_type: 'socket',
        },
        {
          id: 2,
          severity: 'warning',
          category: 'Sécurité',
          message: 'Certaines prises ne sont pas protégées par un disjoncteur différentiel 30mA',
        },
        {
          id: 3,
          severity: 'info',
          category: 'Conformité',
          message: 'Le plan respecte les normes RGIE pour les installations résidentielles',
        },
        {
          id: 4,
          severity: 'warning',
          category: 'Éclairage',
          message: 'Zone sombre détectée dans la pièce principale (éclairement < 300 lux)',
        },
        {
          id: 5,
          severity: 'info',
          category: 'Optimisation',
          message: 'Vous pouvez réduire la longueur des câbles de 12% en réorganisant le circuit',
        },
      ];

      const mockStatistics = {
        total_elements: 24,
        total_power: 4500,
        total_circuits: 3,
        validity_score: 85,
      };

      setIssues(mockIssues);
      setStatistics(mockStatistics);
    } catch (error) {
      console.error('Validation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'info':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return '📋';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Validation RGIE</h2>
            <p className="text-sm text-gray-600 mt-1">
              Conformité aux normes RGIE, NFC 15-100 et NEN 1010
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600">Analyse en cours...</p>
          </div>
        ) : (
          <>
            <div className="p-6 bg-gradient-to-r from-blue-50 to-green-50">
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="text-3xl font-bold text-blue-600">{statistics.total_elements}</div>
                  <div className="text-xs text-gray-600 mt-1">Éléments</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="text-3xl font-bold text-green-600">{statistics.total_power}W</div>
                  <div className="text-xs text-gray-600 mt-1">Puissance totale</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="text-3xl font-bold text-purple-600">{statistics.total_circuits}</div>
                  <div className="text-xs text-gray-600 mt-1">Circuits</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className={`text-3xl font-bold ${statistics.validity_score >= 80 ? 'text-green-600' : 'text-orange-600'}`}>
                    {statistics.validity_score}%
                  </div>
                  <div className="text-xs text-gray-600 mt-1">Conformité</div>
                </div>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[400px]">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Résultats de validation</h3>
              <div className="space-y-3">
                {issues.map((issue) => (
                  <div
                    key={issue.id}
                    className={`p-4 rounded-lg border-2 ${getSeverityColor(issue.severity)}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-xl">{getSeverityIcon(issue.severity)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">{issue.category}</span>
                          {issue.element_type && (
                            <span className="text-xs px-2 py-0.5 bg-white/50 rounded-full">
                              {issue.element_type}
                            </span>
                          )}
                        </div>
                        <p className="text-sm">{issue.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Fermer
              </button>
              <button
                onClick={() => {
                  alert('Export du rapport de validation...');
                }}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Exporter le rapport
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
