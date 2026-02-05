import React from 'react';

interface HeaderProps {
  projectTitle?: string;
  onExportPdf?: () => void;
  onExportExcel?: () => void;
  onValidate?: () => void;
  onSave?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  projectTitle = 'Nouveau Projet',
  onExportPdf,
  onExportExcel,
  onValidate,
  onSave,
}) => {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center">
            <span className="text-white font-bold text-lg">E</span>
          </div>
          <span className="text-xl font-bold text-gray-800">ElecFlow</span>
        </div>

        <div className="h-6 w-px bg-gray-300"></div>

        <h1 className="text-lg font-semibold text-gray-700 truncate max-w-md">
          {projectTitle}
        </h1>
      </div>

      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2">
          {onSave && (
            <button
              onClick={onSave}
              className="btn btn-secondary flex items-center space-x-2"
            >
              <span>💾</span>
              <span>Sauvegarder</span>
            </button>
          )}

          {onValidate && (
            <button
              onClick={onValidate}
              className="btn btn-outline flex items-center space-x-2"
            >
              <span>✓</span>
              <span>Valider</span>
            </button>
          )}

          {onExportPdf && (
            <button
              onClick={onExportPdf}
              className="btn btn-outline flex items-center space-x-2"
            >
              <span>📄</span>
              <span>PDF</span>
            </button>
          )}

          {onExportExcel && (
            <button
              onClick={onExportExcel}
              className="btn btn-outline flex items-center space-x-2"
            >
              <span>📊</span>
              <span>Excel</span>
            </button>
          )}
        </div>

        <div className="h-6 w-px bg-gray-300"></div>

        <div className="flex items-center space-x-3">
          {user && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-600 font-semibold">
                  {user.full_name?.[0] || user.username[0]}
                </span>
              </div>
              <span className="text-sm text-gray-600">{user.full_name || user.username}</span>
            </div>
          )}

          <button
            onClick={logout}
            className="btn btn-ghost text-gray-600 hover:text-red-600"
          >
            Déconnexion
          </button>
        </div>
      </div>
    </header>
  );
};
