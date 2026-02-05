import { useState, useEffect } from 'react';

interface Project {
  id: number;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const mockProjects: Project[] = [
        {
          id: 1,
          name: 'Appartement T3 - Paris',
          description: 'Installation électrique complète',
          created_at: '2024-01-15T10:00:00',
          updated_at: '2024-01-20T14:30:00',
        },
        {
          id: 2,
          name: 'Maison individuelle - Lyon',
          description: 'Rénovation chauffage et éclairage',
          created_at: '2024-01-10T09:00:00',
          updated_at: '2024-01-18T16:00:00',
        },
        {
          id: 3,
          name: 'Bureau commercial - Marseille',
          description: 'Installation éclairage LED',
          created_at: '2024-01-05T11:00:00',
          updated_at: '2024-01-12T13:30:00',
        },
      ];
      setProjects(mockProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadProject = async (projectId: number) => {
    setIsLoading(true);
    try {
      const mockProject: Project = {
        id: projectId,
        name: `Projet #${projectId}`,
        description: 'Plan électrique résidentiel',
        created_at: '2024-01-15T10:00:00',
        updated_at: '2024-01-20T14:30:00',
      };
      setCurrentProject(mockProject);
    } catch (error) {
      console.error('Error loading project:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  return {
    projects,
    currentProject,
    isLoading,
    loadProject,
    loadProjects,
  };
};
