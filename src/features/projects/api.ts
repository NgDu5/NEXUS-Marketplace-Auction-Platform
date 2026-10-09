import { api } from '../../shared/api';
export interface Project { id: string; name: string; status: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED'; version: number; createdAt: string }
export const projectsApi = {
  list: (page = 0) => api<Project[]>(`/projects?page=${page}&size=20`),
  create: (name: string) => api<Project>('/projects', { method: 'POST', body: JSON.stringify({ name }) }),
  update: (project: Project, status: Project['status']) => api<Project>(`/projects/${project.id}`, { method: 'PUT', body: JSON.stringify({ name: project.name, version: project.version, status }) }),
  summary: () => api<{ totalProjects: number }>('/reports/summary'),
};
