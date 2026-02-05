import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [selectedTool, setSelectedTool] = useState('select');
  const [selectedLayer, setSelectedLayer] = useState('electrical');
  const [showValidation, setShowValidation] = useState(false);
  const [elements, setElements] = useState<any[]>([]);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const tools = [
    { id: 'select', icon: '🖱️', label: 'Sélectionner' },
    { id: 'socket', icon: '🔌', label: 'Prise' },
    { id: 'lighting', icon: '💡', label: 'Lumière' },
    { id: 'command', icon: '🔘', label: 'Interrupteur' },
    { id: 'wall', icon: '🧱', label: 'Mur' },
    { id: 'door', icon: '🚪', label: 'Porte' },
    { id: 'window', icon: '🪟', label: 'Fenêtre' },
    { id: 'conduit', icon: '📏', label: 'Câble' },
  ];

  const layers = [
    { id: 'architectural', label: 'Architectural', color: '#6b7280' },
    { id: 'electrical', label: 'Électrique', color: '#2563eb' },
    { id: 'annotations', label: 'Annotations', color: '#16a34a' },
  ];

  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current.getContext('2d');
      if (canvas) {
        drawCanvas(canvas);
      }
    }
  }, [elements]);

  const drawCanvas = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;

    const gridSize = 20;
    for (let x = 0; x < ctx.canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ctx.canvas.height);
      ctx.stroke();
    }

    for (let y = 0; y < ctx.canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ctx.canvas.width, y);
      ctx.stroke();
    }

    elements.forEach((el) => {
      ctx.save();
      ctx.translate(el.x, el.y);
      ctx.rotate((el.rotation * Math.PI) / 180);

      if (el.type === 'socket') {
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.fillRect(6, 6, 6, 6);
      } else if (el.type === 'lighting') {
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -12);
        ctx.stroke();
      } else if (el.type === 'command') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-10, -6, 20, 12);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(10, 0, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#000000';
        ctx.fill();
      }

      ctx.restore();
    });
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (selectedTool === 'select') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) / 20) * 20;
    const y = Math.round((e.clientY - rect.top) / 20) * 20;

    const newElement = {
      id: Date.now(),
      type: selectedTool,
      x,
      y,
      rotation: 0,
      layer: selectedLayer,
    };

    setElements([...elements, newElement]);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <header className="bg-white shadow-md border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => window.location.href = '/'}
            className="text-gray-600 hover:text-gray-900"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          
          <div className="h-6 w-px bg-gray-300"></div>
          
          <h1 className="text-xl font-semibold">Projet #{id}</h1>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exporter PDF
          </button>

          <button
            onClick={() => setShowValidation(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Valider RGIE
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Outils</h2>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-2 gap-2 mb-6">
              {tools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => setSelectedTool(tool.id)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedTool === tool.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{tool.icon}</div>
                  <div className="text-xs font-medium text-gray-700">{tool.label}</div>
                </button>
              ))}
            </div>

            <h3 className="text-sm font-semibold text-gray-900 mb-3">Calques</h3>
            <div className="space-y-2">
              {layers.map((layer) => (
                <button
                  key={layer.id}
                  onClick={() => setSelectedLayer(layer.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                    selectedLayer === layer.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: layer.color }}
                  ></div>
                  <span className="text-sm font-medium text-gray-700">{layer.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">💡 Conseil</h4>
              <p className="text-xs text-blue-800">
                Sélectionnez un outil et cliquez sur le canvas pour ajouter des éléments.
              </p>
            </div>
          </div>
        </aside>

        <main className="flex-1 bg-white relative overflow-hidden">
          <canvas
            ref={canvasRef}
            width={1000}
            height={800}
            onClick={handleCanvasClick}
            className="w-full h-full cursor-crosshair"
          />
        </main>
      </div>

      {showValidation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Validation RGIE</h2>
                <p className="text-sm text-gray-600 mt-1">Conformité aux normes RGIE</p>
              </div>
              <button
                onClick={() => setShowValidation(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 bg-gradient-to-r from-blue-50 to-green-50">
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="text-3xl font-bold text-blue-600">{elements.length}</div>
                  <div className="text-xs text-gray-600 mt-1">Éléments</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="text-3xl font-bold text-green-600">
                    {elements.reduce((sum, el) => {
                      if (el.type === 'socket') return sum + 3680;
                      if (el.type === 'lighting') return sum + 9;
                      return sum;
                    }, 0)}W
                  </div>
                  <div className="text-xs text-gray-600 mt-1">Puissance</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="text-3xl font-bold text-purple-600">2</div>
                  <div className="text-xs text-gray-600 mt-1">Circuits</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="text-3xl font-bold text-green-600">85%</div>
                  <div className="text-xs text-gray-600 mt-1">Conformité</div>
                </div>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[300px]">
              <h3 className="text-lg font-semibold mb-4">Résultats</h3>
              <div className="space-y-3">
                <div className="p-4 rounded-lg border-2 bg-red-50 border-red-200 text-red-800">
                  <div className="flex items-center gap-2 mb-1">
                    <span>❌</span>
                    <span className="font-semibold">Circuit</span>
                  </div>
                  <p className="text-sm">Le circuit 1 dépasse la charge maximale autorisée</p>
                </div>
                <div className="p-4 rounded-lg border-2 bg-yellow-50 border-yellow-200 text-yellow-800">
                  <div className="flex items-center gap-2 mb-1">
                    <span>⚠️</span>
                    <span className="font-semibold">Sécurité</span>
                  </div>
                  <p className="text-sm">Certaines prises ne sont pas protégées par un disjoncteur différentiel</p>
                </div>
                <div className="p-4 rounded-lg border-2 bg-blue-50 border-blue-200 text-blue-800">
                  <div className="flex items-center gap-2 mb-1">
                    <span>ℹ️</span>
                    <span className="font-semibold">Conformité</span>
                  </div>
                  <p className="text-sm">Le plan respecte les normes RGIE pour les installations résidentielles</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowValidation(false)}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
              >
                Fermer
              </button>
              <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                Exporter le rapport
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
