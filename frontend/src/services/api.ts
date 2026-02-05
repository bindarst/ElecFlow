import axios, { AxiosInstance } from 'axios';
import { useAuthStore } from '../store/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('access_token');
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.request.use((config) => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.clearToken();
          useAuthStore.getState().logout();
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('access_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('access_token');
  }

  async login(username: string, password: string) {
    const response = await this.client.post('/users/login', {
      username,
      password,
    });
    if (response.data.access_token) {
      this.setToken(response.data.access_token);
    }
    return response.data;
  }

  async register(data: {
    email: string;
    username: string;
    password: string;
    full_name?: string;
    phone?: string;
    company?: string;
  }) {
    const response = await this.client.post('/users/register', data);
    return response.data;
  }

  async getCurrentUser() {
    const response = await this.client.get('/users/me');
    return response.data;
  }

  async getProjects(skip = 0, limit = 100) {
    const response = await this.client.get('/projects', {
      params: { skip, limit },
    });
    return response.data;
  }

  async createProject(data: {
    name: string;
    description?: string;
    address?: string;
    regulation?: string;
  }) {
    const response = await this.client.post('/projects', data);
    return response.data;
  }

  async getProject(projectId: number) {
    const response = await this.client.get(`/projects/${projectId}`);
    return response.data;
  }

  async updateProject(projectId: number, data: any) {
    const response = await this.client.put(`/projects/${projectId}`, data);
    return response.data;
  }

  async deleteProject(projectId: number) {
    const response = await this.client.delete(`/projects/${projectId}`);
    return response.data;
  }

  async getProjectElements(projectId: number) {
    const response = await this.client.get(`/electrical-elements/project/${projectId}`);
    return response.data;
  }

  async createElement(data: any) {
    const response = await this.client.post('/electrical-elements', data);
    return response.data;
  }

  async updateElement(elementId: number, data: any) {
    const response = await this.client.put(`/electrical-elements/${elementId}`, data);
    return response.data;
  }

  async deleteElement(elementId: number) {
    const response = await this.client.delete(`/electrical-elements/${elementId}`);
    return response.data;
  }

  async validateProject(projectId: number) {
    const response = await this.client.post(`/validations/project/${projectId}`);
    return response.data;
  }

  async getOptimizationSuggestions(projectId: number) {
    const response = await this.client.get(`/validations/project/${projectId}/suggestions`);
    return response.data;
  }

  async exportPdf(projectId: number, options: {
    include_legend?: boolean;
    include_dimensions?: boolean;
    paper_size?: string;
    orientation?: string;
  }) {
    const response = await this.client.post(`/exports/project/${projectId}/pdf`, options, {
      responseType: 'blob',
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data], {
      type: 'application/pdf',
    }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `project_${projectId}_plan.pdf`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  async exportExcel(projectId: number) {
    const response = await this.client.post(`/exports/project/${projectId}/excel`, {}, {
      responseType: 'blob',
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `project_${projectId}_nomenclature.xlsx`;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}

export const apiClient = new ApiClient();
