import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { RoleBadge } from '../ui/role-badge';
import { GlassInput } from '../ui/glass-input';
import { Send, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { AnimatePresence, motion } from 'motion/react';

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user: {
    id: string;
    display_name: string;
    avatar_url: string;
    role: string;
  };
}

interface CommentSectionProps {
  memoryId: string;
  initialComments?: Comment[];
  commentCount: number;
}

export function CommentSection({ memoryId, initialComments = [], commentCount }: CommentSectionProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [fetching, setFetching] = useState(false);

  // If we open the section and don't have all comments, fetch them
  useEffect(() => {
    if (isOpen && comments.length < commentCount) {
      fetchComments();
    }
  }, [isOpen]);

  const fetchComments = async () => {
    setFetching(true);
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        user:user_id (
          id,
          display_name,
          avatar_url,
          role
        )
      `)
      .eq('memory_id', memoryId)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setComments(data);
    }
    setFetching(false);
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    setLoading(true);
    // Optimistic update
    const tempId = Math.random().toString();
    const tempComment: any = {
      id: tempId,
      content: newComment,
      created_at: new Date().toISOString(),
      user: {
        id: user.id,
        // We'd ideally need the user's profile here for name/avatar/role
        // For simplicity in MVP, we might miss some details optimistically if not in context
        // But usually we have 'profile' in auth context. Assuming we do:
        // display_name: profile?.display_name, ...
        display_name: 'You', 
        avatar_url: '', 
        role: 'member'
      }
    };

    setComments(prev => [...prev, tempComment]);
    setNewComment('');

    const { data, error } = await supabase
      .from('comments')
      .insert({
        memory_id: memoryId,
        user_id: user.id,
        content: tempComment.content
      })
      .select(`
        *,
        user:user_id (
          id,
          display_name,
          avatar_url,
          role
        )
      `)
      .single();

    if (error) {
      console.error('Error posting comment:', error);
      // Revert optimistic update
      setComments(prev => prev.filter(c => c.id !== tempId));
    } else if (data) {
      // Replace temp with real
      setComments(prev => prev.map(c => c.id === tempId ? data : c));
    }
    setLoading(false);
  };

  const visibleComments = isOpen ? comments : comments.slice(-2); // Show last 2 by default if closed

  return (
    <div className="mt-4 space-y-4">
      {/* Comments List */}
      <div className="space-y-3">
        {commentCount > 2 && !isOpen && (
          <button 
            onClick={() => setIsOpen(true)}
            className="text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
          >
            View all {commentCount} comments
          </button>
        )}

        {fetching && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground mx-auto" />}

        <AnimatePresence initial={false}>
          {visibleComments.map((comment) => (
            <motion.div
              key={comment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-2 text-sm"
            >
              <Avatar className="w-6 h-6 flex-shrink-0">
                <AvatarImage src={comment.user?.avatar_url} />
                <AvatarFallback className="text-[10px]">{comment.user?.display_name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-xs">{comment.user?.display_name}</span>
                  {comment.user?.role && <RoleBadge role={comment.user.role as any} size="sm" className="scale-75 origin-left" />}
                  <span className="text-[10px] text-muted-foreground ml-auto">
                    {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-foreground/90 mt-0.5 leading-snug">{comment.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Input */}
      <form onSubmit={handlePostComment} className="relative flex items-center gap-2">
        <GlassInput
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="pr-10 h-9 text-sm"
          disabled={loading}
        />
        <button 
          type="submit" 
          disabled={!newComment.trim() || loading}
          className="absolute right-2 text-primary hover:text-primary/80 disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
}
