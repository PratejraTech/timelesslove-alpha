import React, { useState, useEffect } from 'react';
import { Virtuoso } from 'react-virtuoso';
import { FeedItem } from './FeedItem';
import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';
import { Loader2, Inbox } from 'lucide-react';

export function FeedView() {
  const { user, profile } = useAuth();
  const [feedItems, setFeedItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);

  // We'll use a cursor-based pagination with created_at
  const [lastCreatedAt, setLastCreatedAt] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.family_unit_id) {
      loadFeed(true);
    }
  }, [profile?.family_unit_id]);

  const loadFeed = async (reset = false) => {
    if (!profile?.family_unit_id || !user) return;

    try {
      if (reset) setLoading(true);

      let query = supabase
        .from('memories')
        .select(`
          *,
          uploader:uploaded_by (
            id,
            display_name,
            avatar_url,
            role
          ),
          likes_count:reactions(count),
          comments_count:comments(count),
          is_liked_by_user:reactions!inner(user_id),
          latest_comments:comments(
            id,
            content,
            created_at,
            user:user_id(id, display_name, avatar_url, role)
          )
        `)
        .eq('family_unit_id', profile.family_unit_id)
        .order('created_at', { ascending: false })
        .limit(10); // Batch size

      if (!reset && lastCreatedAt) {
        query = query.lt('created_at', lastCreatedAt);
      }

      // Note: The 'inner' join for is_liked_by_user filters results to only liked ones if not careful.
      // Supabase PostgREST quirk: To get "is liked" boolean, it's often easier to just fetch reactions 
      // and check in JS or use a separate RPC.
      // For this MVP, let's fetch all reactions for the user or simplify.
      // Let's simplify: fetch generic and "my reaction" separately if needed, 
      // OR mostly commonly: left join reactions filtered by user_id.
      // Actually, Supabase doesn't support easy "left join with filter" in the select string well without embedding.
      // A common workaround is fetching all IDs first or just processing client side if small scale.
      // BETTER APPROACH: Just fetch the memory + aggregates. Client-side 'isLiked' check might be expensive if we fetched ALL reactions.
      // Let's rely on a simpler query for MVP: Fetch memories, then fetch "my likes" IDs for these memories.

      // Revised Query
      const { data: memories, error } = await supabase
        .from('memories')
        .select(`
          *,
          uploader:uploaded_by (
            id,
            display_name,
            avatar_url,
            role
          ),
          comments_count:comments(count)
        `)
        .eq('family_unit_id', profile.family_unit_id)
        .order('created_at', { ascending: false })
        .limit(10)
        .lt('created_at', reset ? new Date().toISOString() : lastCreatedAt || new Date().toISOString());

      if (error) throw error;

      if (memories && memories.length > 0) {
        // Fetch extra data for these memories (likes, my like status, latest comments)
        // This avoids complex single-query joins that might break or be slow
        const memoryIds = memories.map(m => m.id);

        // 1. Get Like Counts
        const { data: likesData } = await supabase
          .from('reactions')
          .select('memory_id, count') // pseudo-SQL, Supabase needs .select('memory_id', { count: 'exact' }) but group by... 
          // Actually simplest is just separate query or RPC. 
          // Let's stick to basic counts from client side for MVP or standard .select('reactions(count)') above which works.
          // The previous complex query failed because !inner acts as a filter.
          // Let's re-add reactions(count) to the main query, it's fine.
          // But 'is_liked' needs to be checked.
          
        // Fetch MY likes for these memories
        const { data: myLikes } = await supabase
          .from('reactions')
          .select('memory_id')
          .eq('user_id', user.id)
          .in('memory_id', memoryIds);

        const myLikedIds = new Set(myLikes?.map(l => l.memory_id));

        // Fetch counts manually if needed, or trust the earlier select if I add it back without !inner
        // Let's run a quick count query for these IDs
        const { data: reactionCounts } = await supabase
          .from('reactions')
          .select('memory_id')
          .in('memory_id', memoryIds);
        
        // Count map
        const likeCounts: Record<string, number> = {};
        reactionCounts?.forEach(r => {
          likeCounts[r.memory_id] = (likeCounts[r.memory_id] || 0) + 1;
        });

        // Combine
        const enrichedMemories = memories.map(m => ({
          ...m,
          likes_count: likeCounts[m.id] || 0,
          is_liked_by_user: myLikedIds.has(m.id),
          // Latest comments would be another fetch or just let CommentSection handle it initially (it fetches all now)
          // For feed preview, let's just pass empty for now or fetch if crucial.
          latest_comments: [] 
        }));

        if (reset) {
          setFeedItems(enrichedMemories);
        } else {
          setFeedItems(prev => [...prev, ...enrichedMemories]);
        }

        setLastCreatedAt(memories[memories.length - 1].created_at);
        setHasMore(memories.length === 10);
      } else {
        setHasMore(false);
      }

    } catch (err) {
      console.error('Feed load error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && feedItems.length === 0) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (feedItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground">
        <div className="p-4 rounded-full bg-muted/20 mb-4">
          <Inbox className="w-8 h-8" />
        </div>
        <p className="text-lg font-medium">Your family feed is empty</p>
        <p className="text-sm">Upload a memory to get started!</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto w-full h-full min-h-[500px]">
      <Virtuoso
        useWindowScroll
        data={feedItems}
        endReached={() => hasMore && loadFeed(false)}
        itemContent={(index, memory) => (
          <FeedItem key={memory.id} memory={memory} />
        )}
        components={{
          Footer: () => (
            <div className="flex justify-center py-4">
              {hasMore && <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />}
              {!hasMore && feedItems.length > 0 && (
                <p className="text-xs text-muted-foreground">You're all caught up!</p>
              )}
            </div>
          )
        }}
      />
    </div>
  );
}
