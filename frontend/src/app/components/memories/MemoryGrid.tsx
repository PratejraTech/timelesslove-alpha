import React, { useEffect, useState } from 'react';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { useInView } from 'react-intersection-observer';
import { motion } from 'motion/react';
import { MemoryCard } from './MemoryCard';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface MemoryGridProps {
  onMemoryClick: (memory: any) => void;
  refreshTrigger?: number; // Prop to trigger refresh from parent
}

const PAGE_SIZE = 12;

export function MemoryGrid({ onMemoryClick, refreshTrigger }: MemoryGridProps) {
  const { profile } = useAuth();
  const [memories, setMemories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  
  const { ref,InView } = useInView({
    threshold: 0,
    rootMargin: '100px',
  });

  useEffect(() => {
    if (profile?.family_unit_id) {
      loadMemories(true);
    }
  }, [profile?.family_unit_id, refreshTrigger]);

  useEffect(() => {
    if (InView && hasMore && !loading && !loadingMore) {
      loadMore();
    }
  }, [InView, hasMore, loading, loadingMore]);

  const loadMemories = async (reset = false) => {
    if (!profile?.family_unit_id) return;
    
    try {
      setLoading(true);
      const start = 0;
      const end = PAGE_SIZE - 1;

      const { data, error, count } = await supabase
        .from('memories')
        .select(`
          *,
          uploader:uploaded_by (
            id,
            display_name,
            avatar_url,
            role
          )
        `, { count: 'exact' })
        .eq('family_unit_id', profile.family_unit_id)
        .order('created_at', { ascending: false })
        .range(start, end);

      if (error) throw error;

      setMemories(data || []);
      setHasMore(count ? count > PAGE_SIZE : false);
      setPage(1);
    } catch (error) {
      console.error('Error loading memories:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    if (!profile?.family_unit_id) return;

    try {
      setLoadingMore(true);
      const start = page * PAGE_SIZE;
      const end = start + PAGE_SIZE - 1;

      const { data, error, count } = await supabase
        .from('memories')
        .select(`
          *,
          uploader:uploaded_by (
            id,
            display_name,
            avatar_url,
            role
          )
        `, { count: 'exact' })
        .eq('family_unit_id', profile.family_unit_id)
        .order('created_at', { ascending: false })
        .range(start, end);

      if (error) throw error;

      if (data && data.length > 0) {
        setMemories(prev => [...prev, ...data]);
        setPage(prev => prev + 1);
      } else {
        setHasMore(false);
      }
      
      if (count && memories.length + (data?.length || 0) >= count) {
        setHasMore(false);
      }

    } catch (error) {
      console.error('Error loading more memories:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  if (loading && memories.length === 0) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (memories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground">
        <p className="text-lg">No memories yet.</p>
        <p className="text-sm">Be the first to share a moment!</p>
      </div>
    );
  }

  return (
    <div className="w-full pb-20">
      <ResponsiveMasonry
        columnsCountBreakPoints={{ 350: 1, 750: 2, 900: 3, 1200: 4 }}
      >
        <Masonry gutter="16px">
          {memories.map((memory) => (
            <MemoryCard 
              key={memory.id} 
              memory={memory} 
              onClick={onMemoryClick} 
            />
          ))}
        </Masonry>
      </ResponsiveMasonry>
      
      {hasMore && (
        <div ref={ref} className="flex justify-center py-8">
          {loadingMore && <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />}
        </div>
      )}
    </div>
  );
}
