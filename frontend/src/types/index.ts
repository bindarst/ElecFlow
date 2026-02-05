export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string | null;
  role: 'admin' | 'electrician' | 'client' | 'viewer';
  is_active: boolean;
  phone: string | null;
  company: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  address: string | null;
  owner_id: number;
  status: 'draft' | 'in_progress' | 'validated' | 'approved' | 'completed';
  regulation: 'RGIE' | 'NFC-15-100' | 'NEN-1010';
  total_power: number;
  total_cable_length: number;
  estimated_cost: number;
  created_at: string;
  updated_at: string | null;
}

export interface ElectricalElement {
  id: number;
  project_id: number;
  room_id: number | null;
  circuit_id: number | null;
  element_type: 'protection' | 'command' | 'socket' | 'lighting' | 'specialized' | 'conduit' | 'home_automation' | 'renewable';
  sub_type: string | null;
  reference: string | null;
  manufacturer: string | null;
  name: string;
  description: string | null;
  position_x: number;
  position_y: number;
  height: number;
  rotation: number;
  specifications: Record<string, any>;
  electrical_properties: Record<string, any>;
  power_rating: number;
  current_rating: number;
  voltage: number;
  layer: string;
  is_visible: boolean;
  is_locked: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface Circuit {
  id: number;
  project_id: number;
  name: string;
  circuit_type: 'lighting' | 'sockets' | 'kitchen' | 'bathroom' | 'heating' | 'air_conditioning' | 'renewable' | 'specialized';
  number: number;
  protection_type: string | null;
  protection_rating: number | null;
  differential_rating: number | null;
  cable_section: number;
  cable_type: string | null;
  cable_color: string | null;
  phase: string | null;
  max_points: number;
  current_points: number;
  total_power: number;
  total_length: number;
  estimated_cost: number;
  is_main_circuit: boolean;
  is_valid: boolean;
  validation_errors: any[];
  created_at: string;
  updated_at: string | null;
}

export interface ValidationResult {
  is_valid: boolean;
  errors: string[];
  warnings: string[];
  statistics: {
    total_elements: number;
    total_circuits: number;
    total_power_kw: number;
    total_cable_length_m: number;
    elements_by_type: Record<string, number>;
    circuits_by_type: Record<string, number>;
  };
  circuit_validations: CircuitValidation[];
}

export interface CircuitValidation {
  circuit_id: number;
  circuit_name: string;
  is_valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface Suggestion {
  type: string;
  circuit_id?: number;
  message: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface EditorState {
  selectedTool: 'select' | 'socket' | 'lighting' | 'command' | 'conduit' | 'wall' | 'door' | 'window';
  selectedLayer: 'architectural' | 'electrical' | 'annotations';
  zoom: number;
  pan: { x: number; y: number };
  gridSize: number;
  showGrid: boolean;
  snapToGrid: boolean;
}

export type Layer = 'architectural' | 'electrical' | 'annotations';
export type Tool = 'select' | 'socket' | 'lighting' | 'command' | 'conduit' | 'wall' | 'door' | 'window' | 'text' | 'dimension';
