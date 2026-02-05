import { create } from 'zustand';
import { Project, ElectricalElement, EditorState } from '../types';

interface ProjectStore {
  currentProject: Project | null;
  elements: ElectricalElement[];
  selectedElement: ElectricalElement | null;
  isLoading: boolean;
  error: string | null;
  
  setCurrentProject: (project: Project) => void;
  setElements: (elements: ElectricalElement[]) => void;
  addElement: (element: ElectricalElement) => void;
  updateElement: (id: number, updates: Partial<ElectricalElement>) => void;
  removeElement: (id: number) => void;
  setSelectedElement: (element: ElectricalElement | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearProject: () => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  currentProject: null,
  elements: [],
  selectedElement: null,
  isLoading: false,
  error: null,

  setCurrentProject: (project) => set({ currentProject: project }),
  
  setElements: (elements) => set({ elements }),
  
  addElement: (element) => set((state) => ({
    elements: [...state.elements, element],
  })),
  
  updateElement: (id, updates) => set((state) => ({
    elements: state.elements.map((el) =>
      el.id === id ? { ...el, ...updates, updated_at: new Date().toISOString() } : el
    ),
  })),
  
  removeElement: (id) => set((state) => ({
    elements: state.elements.filter((el) => el.id !== id),
  })),
  
  setSelectedElement: (element) => set({ selectedElement: element }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),
  
  clearProject: () => set({
    currentProject: null,
    elements: [],
    selectedElement: null,
    error: null,
  }),
}));
