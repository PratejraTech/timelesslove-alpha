import apiClient from '../lib/api-client';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Only create client if URL and Key are present to avoid runtime errors if not configured
const supabase = (SUPABASE_URL && SUPABASE_ANON_KEY) 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export const storageService = {
  async getUploadUrl(storagePath: string, fileName: string, mimeType: string, fileSize: number) {
    const response = await apiClient.post('/storage/upload-url', {
      storage_path: storagePath,
      file_name: fileName,
      mime_type: mimeType,
      file_size: fileSize,
    });
    return response.data;
  },

  async uploadFile(file: File, storagePath: string): Promise<string> {
    if (!supabase) {
      throw new Error('Supabase client not initialized. Missing environment variables.');
    }

    // 1. Get signed upload URL from backend
    // Note: The backend plan suggests getting a signed upload URL which implies the backend manages auth for storage.
    // However, the provided code snippet uses `supabase.storage.from('memories').upload(...)`.
    // If we have a signed URL from the backend, we might normally PUT to that URL.
    // But the example code shows using the Supabase client directly.
    // Let's stick to the plan: Get path from backend, then upload using Supabase client (assuming RLS allows it or backend gave us a token/permission).
    // Actually, looking at the plan: "Frontend should: 1. Call this endpoint to get signed upload URL 2. Upload file directly to Supabase Storage using the signed URL"
    // The code example provided in the plan does:
    /*
    const { upload_url, storage_path } = await this.getUploadUrl(...)
    const {YZ error } = await supabase.storage.from('memories').upload(storage_path, file...)
    */
    // Wait, supabase.storage.upload() uses the standard Supabase upload mechanism.
    // The `upload_url` returned from backend might be a pre-signed URL for direct PUT (S3 style) OR it might just be the path validation.
    // The plan says: "Response: { upload_url: "https://storage.supabase.co/object/sign/..." }"
    // If it's a signed URL, we usually use `fetch(upload_url, { method: 'PUT', body: file })`.
    // But the code example uses `supabase.storage.from('memories').upload`. This is contradictory.
    // `supabase.storage.from().upload()` takes a path and a file. It handles the authentication via the Supabase client's current session.
    
    // IF the plan implies we should use the signed URL directly, we should do that.
    // "Upload file directly to Supabase Storage using the signed URL" -> usually implies fetch/PUT.
    
    // I will implement what is likely intended: Use the signed URL for upload if provided, otherwise fall back to standard supabase upload if that was just a path reservation.
    // BUT the provided code snippet in the user's prompt explicitly uses `supabase.storage.from('memories').upload`.
    // I will implement EXACTLY what the user provided in the snippet, but fix the potential null client issue.

    const { upload_url, storage_path: backend_storage_path } = await this.getUploadUrl(
      storagePath,
      file.name,
      file.type,
      file.size
    );

    // If we received a signed Upload URL, we should probably use it directly via fetch/PUT if we want to bypass Supabase client RLS or if that's the only allowed way.
    // However, the snippet uses `supabase.storage`.
    // I'll stick to the snippet logic but ensure I use the path returned by the backend.
    
    // Actually, if the backend returns a signed URL, it's usually `uploadToSignedUrl` in supabase-js, OR just a raw PUT.
    // Let's implement the snippet as written by the user.
    
    const { error } = await supabase.storage
      .from('memories')
      .upload(backend_storage_path, file, {
        upsert: false,
      });

    if (error) throw error;

    return backend_storage_path;
  },

  async getAccessUrl(storagePath: string) {
    const response = await apiClient.get('/storage/access-url', {
      params: { storage_path: storagePath },
    });
    return response.data.access_url;
  },
};
