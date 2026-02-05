import { useState, useEffect } from 'react';
import { useProjectStore } from '../store/project';
import { apiClient } from '../services/api';

export const useProjects = () => {
  const { currentProject, setCurrentProject, isLoading, setLoading, setError } = useProjectStore();
  const [projects, setProjects] = useState<any[]>([]);

  const loadProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.getProjects();
      setProjects(data);
    } catch (err: any) {
      setError(err.message || 'Erreur lors du chargement des projets');
    } finally {
      setLoading(false);
    }
  };

  const loadProject = async (projectId: number) => {
    setLoading(true);
    setError(null);
    try {
      const project = await apiClient.getProject(projectId);
      setCurrentProject(project);
      
      const elements = await apiClient.getProjectElements(projectId);
      useProjectStore.getState().setElements(elements);
    } catch (err: any) {
      setError(err.message || 'Erreur lors du chargement du projet');
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (data: any) => {
    setLoading(true);
    setError(null);
    try {
      const project = await apiClient.createProject(data);
      setProjects([...projects, project]);
      return project;
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Erreur lors de la création du projet');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (projectId: number) => {
    setLoading(true);
    try {
      await apiClient.deleteProject(projectId);
      setProjects(projects.filter(p => p.id !== projectId));
      if (currentProject?.id === projectId) {
        useProjectStore.getState().clearProject();
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Erreur lors de la suppression du projet');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    projects,
    currentProject,
    isLoading,
    loadProjects,
    loadProject,
    createProject,
    deleteProject,
  };
};
