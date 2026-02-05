import { create } from 'zustand';
import { EditorState } from '../types';

interface EditorStore extends EditorState {
  setTool: (tool: EditorState['selectedTool']) => void;
  setLayer: (layer: EditorState['selectedLayer']) => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  setGridSize: (size: number) => void;
  toggleGrid: () => void;
  toggleSnapToGrid: () => void;
  resetView: () => void;
}

export const useEditorStore = create<EditorStore>((set) => ({
  selectedTool: 'select',
  selectedLayer: 'electrical',
  zoom: 1,
  pan: { x: 0, y: 0 },
  gridSize: 20,
  showGrid: true,
  snapToGrid: true,

  setTool: (tool) => set({ selectedTool: tool }),
  setLayer: (layer) => set({ selectedLayer: layer }),
  
  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),
  
  setPan: (x, y) => set({ pan: { x, y } }),
  
  setGridSize: (size) => set({ gridSize: size }),
  
  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
  
  toggleSnapToGrid: () => set((state) => ({ snapToGrid: !state.snapToGrid })),
  
  resetView: () => set({
    zoom: 1,
    pan: { x: 0, y: 0 },
    selectedTool: 'select',
  }),
}));
