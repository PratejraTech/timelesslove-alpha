import apiClient from '../lib/api-client';

export interface CreateMemoryRequest {
  title?: string;
  description?: string;
  memory_date?: string;
  location?: string;
  tags?: string[];
  status: 'draft' | 'published' | 'archived';
  media: Array<{
    storage_path: string;
    file_name: string;
    mime_type: string;
    file_size: number;
  }>;
}

export const memoryService = {
  async createMemory(data: CreateMemoryRequest) {
    const response = await apiClient.post('/memories', data);
    return response.data;
  },

  async getMemory(memoryId: string) {
    const response = await apiClient.get(`/memories/${memoryId}`);
    return response.data;
  },

  async updateMemory(memoryId: string, data: Partial<CreateMemoryRequest>) {
    const response = await apiClient.put(`/memories/${memoryId}`, data);
    return response.data;
  },

  async deleteMemory(memoryId: string) {
    await apiClient.delete(`/memories/${memoryId}`);
  },

  async listMemories(params?: {
    status?: string;
    page?: number;
    page_size?: number;
  }) {
    const response = await apiClient.get('/memories', { params });
    return response.data;
  },
  
  async addMediaToMemory(memoryId: string, media: any) {
    const response = await apiClient.post(`/memories/${memoryId}/media`, media);
    return response.data;
  },

  async deleteMediaFromMemory(memoryId: string, mediaId: string) {
    await apiClient.delete(`/memories/${memoryId}/media/${mediaId}`);
  }
};
