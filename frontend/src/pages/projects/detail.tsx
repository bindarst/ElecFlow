import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProjects } from '../../hooks/useProjects';
import { useEditor } from '../../hooks/useEditor';
import { useEditorStore } from '../../store/editor';
import { ValidationPanel } from '../../components/editor/ValidationPanel';
import { Header } from '../../components/ui/Header';
import { Sidebar } from '../../components/editor/Sidebar';
import { useAuth } from '../../hooks/useAuth';
import { apiClient } from '../../services/api';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { currentProject, isLoading, loadProject } = useProjects();
  const { canvasRef } = useEditor();
  const { isAuthenticated } = useAuth();
  const [showValidation, setShowValidation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id && !currentProject) {
      loadProject(parseInt(id));
    }
  }, [id, currentProject, loadProject]);

  useEffect(() => {
    if (!isAuthenticated) {
      setError("Vous devez être connecté pour accéder à ce projet");
    }
  }, [isAuthenticated]);

  const handleExportPdf = async () => {
    if (currentProject) {
      try {
        await apiClient.exportPdf(currentProject.id, {
          include_legend: true,
          include_dimensions: true,
          paper_size: 'A4',
          orientation: 'portrait',
        });
      } catch (err) {
        console.error('Export error:', err);
      }
    }
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <p className="text-gray-700">{error}</p>
          <button
            onClick={() => window.location.href = '/'}
            className="btn btn-primary mt-4"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  if (isLoading || !currentProject) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">Chargement du projet...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <Header
        projectTitle={currentProject.name}
        onExportPdf={handleExportPdf}
        onValidate={() => setShowValidation(true)}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          selectedTool={useEditorStore.getState().selectedTool}
          selectedLayer={useEditorStore.getState().selectedLayer}
          onToolSelect={(tool) => useEditorStore.getState().setTool(tool)}
          onLayerSelect={(layer) => useEditorStore.getState().setLayer(layer)}
        />

        <main className="flex-1 bg-white relative overflow-hidden">
          <canvas
            ref={canvasRef}
            className="w-full h-full cursor-crosshair"
          />
        </main>

        {showValidation && (
          <ValidationPanel
            isOpen={showValidation}
            onClose={() => setShowValidation(false)}
          />
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;
