import React from 'react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-gray-900">ElecFlow Dashboard</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Bienvenue sur ElecFlow
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Link to="/projects/new" className="block p-6 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nouveau Projet</h3>
                <p className="text-sm text-gray-500">Créez un nouveau plan électrique</p>
              </Link>
              <Link to="/projects" className="block p-6 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Mes Projets</h3>
                <p className="text-sm text-gray-500">Consultez vos projets existants</p>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
