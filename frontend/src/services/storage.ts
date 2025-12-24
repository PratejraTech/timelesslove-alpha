import apiClient from '../lib/api-client';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Only create client if URL and Key are present to avoid runtime errors if not configured
const supabase = (SUPABASE_URL && SUPABASE_ANON_KEY) 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export const storageService = {
  async getUploadUrl(memoryId: string, fileName: string, mimeType: string) {
    const response = await apiClient.post('/storage/upload-url', {
      memory_id: memoryId,
      file_name: fileName,
      mime_type: mimeType,
    });
    return response.data;
  },

  async uploadFile(file: File, memoryId: string): Promise<string> {
    if (!supabase) {
      throw new Error('Supabase client not initialized. Missing environment variables.');
    }

    // Get signed upload URL from backend with memory_id
    const { upload_url, storage_path } = await this.getUploadUrl(
      memoryId,
      file.name,
      file.type
    );

    // Upload file directly to Supabase Storage using returned storage path
    const { error } = await supabase.storage
      .from('memories')
      .upload(storage_path, file, {
        upsert: false,
      });

    if (error) throw error;

    return storage_path;
  },

  async getAccessUrl(storagePath: string) {
    const response = await apiClient.get('/storage/access-url', {
      params: { storage_path: storagePath },
    });
    return response.data.access_url;
  },
};
