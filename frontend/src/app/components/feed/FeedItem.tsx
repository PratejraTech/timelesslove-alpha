import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GlassCard } from '../ui/glass-card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { RoleBadge } from '../ui/role-badge';
import { formatDistanceToNow } from 'date-fns';
import { ReactionButton } from './ReactionButton';
import { CommentSection } from './CommentSection';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import { MessageCircle } from 'lucide-react';

interface FeedItemProps {
  memory: any;
}

export function FeedItem({ memory }: FeedItemProps) {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(memory.is_liked_by_user);
  const [likeCount, setLikeCount] = useState(memory.likes_count || 0);

  const toggleLike = async () => {
    if (!user) return;

    const newLikedState = !isLiked;
    setIsLiked(newLikedState);
    setLikeCount((prev: number) => newLikedState ? prev + 1 : prev - 1);

    if (newLikedState) {
      await supabase.from('reactions').insert({
        memory_id: memory.id,
        user_id: user.id,
        type: 'heart'
      });
    } else {
      await supabase.from('reactions').delete().match({
        memory_id: memory.id,
        user_id: user.id
      });
    }
  };

  return (
    <GlassCard className="mb-6 p-0 overflow-hidden bg-white/40 dark:bg-black/40 border-white/20">
      {/* Header */}
      <div className="p-4 flex items-center gap-3">
        <Avatar className="w-10 h-10 border-2 border-white/20">
          <AvatarImage src={memory.uploader?.avatar_url} />
          <AvatarFallback>{memory.uploader?.display_name?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm truncate">{memory.uploader?.display_name}</span>
            {memory.uploader?.role && <RoleBadge role={memory.uploader.role} size="sm" />}
          </div>
          <p className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(memory.created_at), { addSuffix: true })}
          </p>
        </div>
      </div>

      {/* Media */}
      <div className="relative aspect-square sm:aspect-[4/3] bg-black/5">
        <img 
          src={memory.media_url} 
          alt={memory.caption} 
          className="w-full h-full object-contain bg-black/90 sm:bg-transparent sm:object-cover"
          loading="lazy"
        />
      </div>

      {/* Actions & Caption */}
      <div className="p-4">
        <div className="flex items-center gap-4 mb-3">
          <ReactionButton 
            isLiked={isLiked} 
            likeCount={likeCount} 
            onToggleLike={toggleLike} 
            size="lg"
          />
          <button className="text-muted-foreground hover:text-foreground transition-colors">
            <MessageCircle className="w-6 h-6" />
          </button>
        </div>

        {likeCount > 0 && (
          <p className="text-xs font-semibold mb-2">
            {likeCount} {likeCount === 1 ? 'like' : 'likes'}
          </p>
        )}

        {memory.caption && (
          <div className="mb-2 text-sm">
            <span className="font-semibold mr-2">{memory.uploader?.display_name}</span>
            <span className="text-foreground/90">{memory.caption}</span>
          </div>
        )}

        {/* Comments */}
        <CommentSection 
          memoryId={memory.id} 
          commentCount={memory.comments_count?.[0]?.count || 0}
          initialComments={memory.latest_comments || []}
        />
      </div>
    </GlassCard>
  );
}
