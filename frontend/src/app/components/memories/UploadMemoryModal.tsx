import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { 
  Dialog, 
  DialogTrigger, 
  GlassDialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '../ui/glass-dialog';
import { GlassButton } from '../ui/glass-button';
import { GlassInput } from '../ui/glass-input';
import { GlassCard } from '../ui/glass-card';
import { cn } from '../../../lib/utils';
import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';
import { toast } from 'sonner';

interface UploadMemoryModalProps {
  onUploadComplete?: () => void;
}

export function UploadMemoryModal({ onUploadComplete }: UploadMemoryModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const { user, profile } = useAuth();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.png', '.jpg', '.webp'],
      'video/*': ['.mp4', '.mov']
    },
    maxFiles: 1,
    multiple: false
  });

  const clearFile = () => {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  };

  const handleUpload = async () => {
    if (!file || !user || !profile?.family_unit_id) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${profile.family_unit_id}/${fileName}`;

      // 1. Upload to Supabase Storage
      const { error: uploadError, data } = await supabase.storage
        .from('memories')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('memories')
        .getPublicUrl(filePath);

      // 3. Insert into DB
      const { error: dbError } = await supabase
        .from('memories')
        .insert({
          family_unit_id: profile.family_unit_id,
          uploaded_by: user.id,
          media_url: publicUrl,
          media_type: file.type.startsWith('video') ? 'video' : 'image',
          caption: caption,
          metadata: {
            size: file.size,
            type: file.type
          }
        });

      if (dbError) throw dbError;

      toast.success('Memory uploaded successfully!');
      setIsOpen(false);
      clearFile();
      setCaption('');
      onUploadComplete?.();

    } catch (error: any) {
      console.error('Upload failed:', error);
      toast.error(error.message || 'Failed to upload memory');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <GlassButton variant="primary" className="gap-2">
          <Upload className="w-4 h-4" />
          <span>Add Memory</span>
        </GlassButton>
      </DialogTrigger>
      
      <GlassDialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a New Memory</DialogTitle>
          <DialogDescription>
            Share a photo or video with your family.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <AnimatePresence mode="wait">
            {!preview ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                {...getRootProps()}
                className={cn(
                  "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors h-64 flex flex-col items-center justify-center gap-4",
                  isDragActive 
                    ? "border-primary bg-primary/5" 
                    : "border-muted-foreground/20 hover:border-primary/50 hover:bg-muted/5"
                )}
              >
                <input {...getInputProps()} />
                <div className="p-4 rounded-full bg-muted/20">
                  <ImageIcon className="w-8 h-8 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">Click to upload or drag and drop</p>
                  <p className="text-xs text-muted-foreground">
                    SVG, PNG, JPG or GIF (max. 10MB)
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative rounded-xl overflow-hidden border border-border"
              >
                <img 
                  src={preview} 
                  alt="Preview" 
                  className="w-full h-64 object-cover"
                />
                <button
                  onClick={clearFile}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <GlassInput
            placeholder="Write a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            disabled={uploading}
          />
        </div>

        <DialogFooter>
          <GlassButton 
            variant="ghost" 
            onClick={() => setIsOpen(false)}
            disabled={uploading}
          >
            Cancel
          </GlassButton>
          <GlassButton 
            variant="primary"
            onClick={handleUpload}
            disabled={!file || uploading}
            isLoading={uploading}
          >
            {uploading ? 'Uploading...' : 'Post Memory'}
          </GlassButton>
        </DialogFooter>
      </GlassDialogContent>
    </Dialog>
  );
}
