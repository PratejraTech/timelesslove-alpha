import React, { useState } from 'react';
import { MemoryGrid } from './MemoryGrid';
import { UploadMemoryModal } from './UploadMemoryModal';
import { Lightbox } from './Lightbox';
import { FeedView } from '../feed/FeedView';
import { GlassCard } from '../ui/glass-card';
import { Sparkles, LayoutGrid, List } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '../ui/toggle-group';

export function MemoriesView() {
  const [selectedMemory, setSelectedMemory] = useState<any | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'feed'>('grid');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUploadComplete = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-yellow-500" />
            Family Memories
          </h2>
          <p className="text-muted-foreground">
            A timeless collection of your family's precious moments.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-glass border border-glass-border rounded-lg p-1">
            <ToggleGroup type="single" value={viewMode} onValueChange={(v) => v && setViewMode(v as any)}>
              <ToggleGroupItem value="grid" aria-label="Grid View" className="h-8 w-8 p-0">
                <LayoutGrid className="w-4 h-4" />
              </ToggleGroupItem>
              <ToggleGroupItem value="feed" aria-label="Feed View" className="h-8 w-8 p-0">
                <List className="w-4 h-4" />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <UploadMemoryModal onUploadComplete={handleUploadComplete} />
        </div>
      </div>

      {viewMode === 'grid' ? (
        <MemoryGrid 
          onMemoryClick={setSelectedMemory} 
          refreshTrigger={refreshKey}
        />
      ) : (
        <FeedView />
      )}

      {selectedMemory && (
        <Lightbox 
          memory={selectedMemory} 
          onClose={() => setSelectedMemory(null)}
        />
      )}
    </div>
  );
}
