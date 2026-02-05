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
    { id: 'select', icon: '🖱️', label: 'Sélectionner', description: 'Sélectionner et déplacer des éléments' },
    { id: 'socket', icon: '🔌', label: 'Prise', description: 'Ajouter une prise électrique' },
    { id: 'lighting', icon: '💡', label: 'Lumière', description: 'Ajouter un point lumineux' },
    { id: 'command', icon: '🔘', label: 'Interrupteur', description: 'Ajouter un interrupteur' },
    { id: 'wall', icon: '🧱', label: 'Mur', description: 'Dessiner un mur' },
    { id: 'door', icon: '🚪', label: 'Porte', description: 'Ajouter une porte' },
    { id: 'window', icon: '🪟', label: 'Fenêtre', description: 'Ajouter une fenêtre' },
    { id: 'conduit', icon: '📏', label: 'Câble', description: 'Dessiner un câble' },
  ];

  const layers = [
    { id: 'architectural', label: 'Architectural', color: 'bg-gray-600' },
    { id: 'electrical', label: 'Électrique', color: 'bg-blue-600' },
    { id: 'annotations', label: 'Annotations', color: 'bg-green-600' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Outils</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-2">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => onToolSelect(tool.id)}
              className={`p-3 rounded-lg border-2 transition-all ${
                selectedTool === tool.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              title={tool.description}
            >
              <div className="text-2xl mb-1">{tool.icon}</div>
              <div className="text-xs font-medium text-gray-700">{tool.label}</div>
            </button>
          ))}
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Calques</h3>
          <div className="space-y-2">
            {layers.map((layer) => (
              <button
                key={layer.id}
                onClick={() => onLayerSelect(layer.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                  selectedLayer === layer.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-3 h-3 rounded-full ${layer.color}`}></div>
                <span className="text-sm font-medium text-gray-700">{layer.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">💡 Conseil</h4>
          <p className="text-xs text-blue-800">
            Sélectionnez un outil et cliquez sur le canvas pour ajouter des éléments. Utilisez la grille pour aligner vos éléments.
          </p>
        </div>
      </div>

      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          v0.1.0 - ElecFlow
        </div>
      </div>
    </aside>
  );
};
