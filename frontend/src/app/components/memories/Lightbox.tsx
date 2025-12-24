import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Heart, MessageCircle, Info } from 'lucide-react';
import { GlassButton } from '../ui/glass-button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { RoleBadge } from '../ui/role-badge';
import { format } from 'date-fns';

interface LightboxProps {
  memory: any | null;
  onClose: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  hasNext?: boolean;
  hasPrev?: boolean;
}

export function Lightbox({ memory, onClose, onNext, onPrev, hasNext, hasPrev }: LightboxProps) {
  if (!memory) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl"
        onClick={onClose}
      >
        <div className="absolute top-4 right-4 z-50 flex gap-2">
          <GlassButton size="icon" variant="ghost" className="text-white hover:bg-white/20 rounded-full" onClick={onClose}>
            <X className="w-5 h-5" />
          </GlassButton>
        </div>

        {/* Main Image Container */}
        <div 
          className="relative w-full h-full max-w-7xl mx-auto flex flex-col md:flex-row"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Image Area */}
          <div className="flex-1 flex items-center justify-center p-4 md:p-8 relative">
            <motion.img
              key={memory.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              src={memory.media_url}
              alt={memory.caption}
              className="max-h-full max-w-full object-contain rounded-lg shadow-2xl"
            />
            
            {/* Navigation Buttons (Floating on image on mobile, separate on desktop) */}
            {hasPrev && (
              <button 
                onClick={(e) => { e.stopPropagation(); onPrev?.(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            {hasNext && (
              <button 
                onClick={(e) => { e.stopPropagation(); onNext?.(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Sidebar / Info Panel */}
          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="w-full md:w-96 bg-glass border-l border-white/10 p-6 flex flex-col h-[30vh] md:h-full overflow-y-auto"
          >
            <div className="flex items-center gap-3 mb-6">
              <Avatar className="w-10 h-10 border-2 border-white/20">
                <AvatarImage src={memory.uploader?.avatar_url} />
                <AvatarFallback>{memory.uploader?.display_name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-medium text-white">{memory.uploader?.display_name}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/60">
                    {format(new Date(memory.created_at), 'MMMM d, yyyy')}
                  </span>
                  {memory.uploader?.role && (
                    <RoleBadge role={memory.uploader.role} size="sm" />
                  )}
                </div>
              </div>
            </div>

            <div className="flex-1">
              <p className="text-white/90 leading-relaxed mb-6">
                {memory.caption || "No caption provided."}
              </p>
              
              {/* Metadata if available */}
              {memory.metadata && (
                <div className="bg-white/5 rounded-lg p-3 text-xs text-white/50 mb-6 space-y-1">
                  <div className="flex items-center gap-2">
                    <Info className="w-3 h-3" />
                    <span className="uppercase tracking-wider font-bold">Details</span>
                  </div>
                  <p>Type: {memory.media_type}</p>
                  <p>Size: {(memory.metadata.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-6 border-t border-white/10 flex items-center justify-between">
              <div className="flex gap-4">
                <button className="flex items-center gap-2 text-white/80 hover:text-rose-400 transition-colors">
                  <Heart className="w-5 h-5" />
                  <span>12</span>
                </button>
                <button className="flex items-center gap-2 text-white/80 hover:text-blue-400 transition-colors">
                  <MessageCircle className="w-5 h-5" />
                  <span>3</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
