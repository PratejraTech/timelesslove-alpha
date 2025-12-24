import React from 'react';
import { motion } from 'motion/react';
import { GlassCard } from '../ui/glass-card';
import { RoleBadge } from '../ui/role-badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Heart, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';

interface MemoryCardProps {
  memory: any; // Using any for now to avoid strict typing issues with unfinished schema
  onClick: (memory: any) => void;
}

export function MemoryCard({ memory, onClick }: MemoryCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      onClick={() => onClick(memory)}
      className="cursor-pointer group relative break-inside-avoid mb-4"
    >
      <GlassCard 
        className="overflow-hidden p-0 bg-white/20 dark:bg-black/20 border-white/30"
        variant="interactive"
        blur="md"
      >
        <div className="relative aspect-[4/5] sm:aspect-auto">
          <img 
            src={memory.media_url} 
            alt={memory.caption || "Family memory"} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-300 opacity-0 group-hover:opacity-100">
            <p className="text-white text-sm line-clamp-2 mb-2 font-medium">
              {memory.caption}
            </p>
            <div className="flex items-center justify-between text-white/80 text-xs">
              <span>{format(new Date(memory.created_at), 'MMM d, yyyy')}</span>
              <div className="flex gap-3">
                <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> 12</span>
                <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> 3</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar className="w-6 h-6 border border-white/50">
              <AvatarImage src={memory.uploader?.avatar_url} />
              <AvatarFallback className="text-[10px]">
                {memory.uploader?.display_name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs font-medium truncate max-w-[100px]">
              {memory.uploader?.display_name || 'Family Member'}
            </span>
          </div>
          {memory.uploader?.role && (
            <RoleBadge role={memory.uploader.role} size="sm" className="scale-75 origin-right" />
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
}
