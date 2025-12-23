import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../../contexts/AuthContext';
import { GlassCard } from '../ui/glass-card';
import { RoleBadge } from '../ui/role-badge';
import { Plus, Minus, Search, Maximize2, Users } from 'lucide-react';
import { GlassButton } from '../ui/glass-button';
import { supabase } from '../../../lib/supabase';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '../../../lib/utils';
import { InviteMemberModal } from './InviteMemberModal';

// Types for our tree nodes
interface FamilyMember {
  id: string;
  display_name: string;
  role: string;
  avatar_url?: string;
  family_unit_id: string;
}

export function FamilyTree() {
  const { profile } = useAuth();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [inviteOpen, setInviteOpen] = useState(false);

  useEffect(() => {
    fetchFamilyMembers();
  }, [profile?.family_unit_id]);

  const fetchFamilyMembers = async () => {
    if (!profile?.family_unit_id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id, display_name, role, avatar_url, family_unit_id')
        .eq('family_unit_id', profile.family_unit_id);

      if (error) throw error;
      setMembers(data || []);
    } catch (error) {
      console.error('Error fetching family members:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey) {
      // Zoom
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      setZoom(Math.min(Math.max(0.5, zoom * delta), 2));
    } else {
      // Pan
      setPosition(prev => ({
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY
      }));
    }
  };

  const startDrag = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const onDrag = (e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const stopDrag = () => {
    setIsDragging(false);
  };

  // Organize members into a simple generation structure for now
  // Since we don't have explicit relationships yet, we'll group by role
  const grandparents = members.filter(m => m.role === 'grandparent');
  const adults = members.filter(m => m.role === 'adult');
  const teens = members.filter(m => m.role === 'teen');
  const children = members.filter(m => m.role === 'child');
  const pets = members.filter(m => m.role === 'pet');

  const renderMemberNode = (member: FamilyMember) => (
    <motion.div
      key={member.id}
      whileHover={{ scale: 1.05 }}
      className="flex flex-col items-center gap-2 p-4 min-w-[140px]"
    >
      <div className="relative">
        <Avatar className="w-20 h-20 border-4 border-white/30 shadow-lg">
          <AvatarImage src={member.avatar_url || ''} />
          <AvatarFallback className={cn(
            "text-2xl font-bold",
            member.role === 'grandparent' ? "bg-role-grandparent text-role-grandparent-foreground" :
            member.role === 'adult' ? "bg-role-adult text-role-adult-foreground" :
            member.role === 'teen' ? "bg-role-teen text-role-teen-foreground" :
            member.role === 'child' ? "bg-role-child text-role-child-foreground" :
            "bg-role-pet text-role-pet-foreground"
          )}>
            {member.display_name.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <div className="absolute -bottom-2 -right-2">
           <RoleBadge role={member.role.charAt(0).toUpperCase() + member.role.slice(1)} size="sm" />
        </div>
      </div>
      <GlassCard className="px-3 py-1 bg-white/40 dark:bg-black/40 backdrop-blur-md">
        <span className="font-semibold text-sm">{member.display_name}</span>
      </GlassCard>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="h-[600px] flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading family tree...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Family Tree</h2>
          <p className="text-muted-foreground">View your family generations</p>
        </div>
        <div className="flex gap-2">
          <GlassButton size="icon" onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}><Minus className="w-4 h-4" /></GlassButton>
          <GlassButton size="icon" onClick={() => setZoom(1)}><Maximize2 className="w-4 h-4" /></GlassButton>
          <GlassButton size="icon" onClick={() => setZoom(z => Math.min(2, z + 0.1))}><Plus className="w-4 h-4" /></GlassButton>
        </div>
      </div>

      <GlassCard className="flex-1 overflow-hidden relative min-h-[500px] bg-grid-slate-200/50 dark:bg-grid-slate-800/50 [mask-image:linear-gradient(to_bottom,white,transparent)]">
        <div 
          className="absolute inset-0 cursor-grab active:cursor-grabbing flex items-center justify-center"
          onWheel={handleWheel}
          onMouseDown={startDrag}
          onMouseMove={onDrag}
          onMouseUp={stopDrag}
          onMouseLeave={stopDrag}
        >
          <motion.div
            style={{
              scale: zoom,
              x: position.x,
              y: position.y,
            }}
            className="flex flex-col items-center gap-12 p-12"
          >
            {/* Generations Visualization */}
            
            {/* Generation 1: Grandparents */}
            {grandparents.length > 0 && (
              <div className="flex gap-12 relative">
                {grandparents.map(renderMemberNode)}
                {/* Connector Line to next generation if exists */}
                {adults.length > 0 && (
                   <div className="absolute -bottom-6 left-1/2 w-px h-12 bg-border border-dashed border-l-2" />
                )}
              </div>
            )}

            {/* Generation 2: Adults */}
            {adults.length > 0 && (
              <div className="flex gap-12 relative">
                <div className="absolute -top-6 left-0 right-0 h-px bg-border border-dashed border-t-2" />
                {adults.map(renderMemberNode)}
              </div>
            )}

            {/* Generation 3: Teens & Children & Pets */}
            {(teens.length > 0 || children.length > 0 || pets.length > 0) && (
              <div className="flex gap-8 items-start relative pt-8">
                 <div className="absolute -top-4 left-1/2 w-px h-12 bg-border border-dashed border-l-2" />
                 <div className="absolute top-0 left-10 right-10 h-px bg-border border-dashed border-t-2" />
                
                {[...teens, ...children, ...pets].map(renderMemberNode)}
              </div>
            )}

            {members.length === 0 && (
               <div className="flex flex-col items-center text-muted-foreground">
                 <Users className="w-12 h-12 mb-2 opacity-50" />
                 <p>No family members found yet.</p>
                 <GlassButton variant="primary" className="mt-4" onClick={() => setInviteOpen(true)}>
                   Invite Family
                 </GlassButton>
               </div>
            )}
          </motion.div>
        </div>
        
        {/* Overlay Helper */}
        <div className="absolute bottom-4 right-4 pointer-events-none">
          <GlassCard blur="sm" className="px-3 py-1 text-xs text-muted-foreground">
            Scroll to zoom • Drag to pan
          </GlassCard>
        </div>
      </GlassCard>
      
      <InviteMemberModal open={inviteOpen} onOpenChange={setInviteOpen} />
    </div>
  );
}
