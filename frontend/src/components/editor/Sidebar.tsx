import React from 'react';

interface SidebarProps {
  selectedTool: string;
  selectedLayer: string;
  onToolSelect: (tool: string) => void;
  onLayerSelect: (layer: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  selectedTool,
  selectedLayer,
  onToolSelect,
  onLayerSelect,
}) => {
  const tools = [
    { id: 'select', label: 'Sélectionner', icon: '↖' },
    { id: 'socket', label: 'Prise', icon: '🔌' },
    { id: 'lighting', label: 'Éclairage', icon: '💡' },
    { id: 'command', label: 'Interrupteur', icon: '⚡' },
    { id: 'conduit', label: 'Gaine', icon: '🔌' },
    { id: 'wall', label: 'Mur', icon: '📏' },
    { id: 'door', label: 'Porte', icon: '🚪' },
    { id: 'window', label: 'Fenêtre', icon: '🪟' },
    { id: 'text', label: 'Texte', icon: '📝' },
    { id: 'dimension', label: 'Cotation', icon: '📐' },
  ];

  const layers = [
    { id: 'architectural', label: 'Architectural' },
    { id: 'electrical', label: 'Électrique' },
    { id: 'annotations', label: 'Annotations' },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-800">Outils</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-3">Calque</h3>
          <div className="space-y-2">
            {layers.map((layer) => (
              <button
                key={layer.id}
                onClick={() => onLayerSelect(layer.id)}
                className={`w-full text-left px-3 py-2 rounded-md transition-colors ${
                  selectedLayer === layer.id
                    ? 'bg-primary-100 text-primary-700 border border-primary-300'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-3">Outils de dessin</h3>
          <div className="grid grid-cols-2 gap-2">
            {tools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => onToolSelect(tool.id)}
                className={`flex flex-col items-center justify-center p-3 rounded-md transition-all ${
                  selectedTool === tool.id
                    ? 'bg-primary-600 text-white scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
                }`}
              >
                <span className="text-2xl mb-1">{tool.icon}</span>
                <span className="text-xs">{tool.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
