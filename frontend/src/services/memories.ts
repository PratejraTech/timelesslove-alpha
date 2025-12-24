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

/**
 * Format a date to ISO date string (YYYY-MM-DD) for backend compatibility.
 * Handles Date objects, ISO datetime strings, and already-formatted date strings.
 */
function formatDateToISOString(date: Date | string | undefined): string | undefined {
  if (!date) return undefined;

  try {
    let dateObj: Date;

    if (typeof date === 'string') {
      // If already in YYYY-MM-DD format, return as-is
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return date;
      }
      // Parse datetime string to Date object
      dateObj = new Date(date);
    } else {
      dateObj = date;
    }

    // Format to YYYY-MM-DD (backend expects date only, not datetime)
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return undefined;
  }
}

/**
 * Normalize memory request data to ensure proper date formatting.
 */
function normalizeMemoryRequest(data: CreateMemoryRequest | Partial<CreateMemoryRequest>): any {
  return {
    ...data,
    memory_date: formatDateToISOString(data.memory_date as any),
  };
}

export const memoryService = {
  async createMemory(data: CreateMemoryRequest) {
    const normalizedData = normalizeMemoryRequest(data);
    const response = await apiClient.post('/memories', normalizedData);
    return response.data;
  },

  async getMemory(memoryId: string) {
    const response = await apiClient.get(`/memories/${memoryId}`);
    return response.data;
  },

  async updateMemory(memoryId: string, data: Partial<CreateMemoryRequest>) {
    const normalizedData = normalizeMemoryRequest(data);
    const response = await apiClient.put(`/memories/${memoryId}`, normalizedData);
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
