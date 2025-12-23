import React, { useState } from 'react';
import { GlassCard } from '../../ui/glass-card';
import { RoleBadge } from '../../ui/role-badge';
import { useAuth } from '../../../../contexts/AuthContext';
import { Settings, Users, Image as ImageIcon, Share2 } from 'lucide-react';
import { GlassButton } from '../../ui/glass-button';
import { InviteMemberModal } from '../InviteMemberModal';

interface DashboardProps {
  onNavigate: (view: any) => void;
}

export function AdultDashboard({ onNavigate }: DashboardProps) {
  const { user, profile } = useAuth();
  const [inviteOpen, setInviteOpen] = useState(false);

  return (
    <div className="space-y-6">
      <InviteMemberModal open={inviteOpen} onOpenChange={setInviteOpen} />
      
      <GlassCard className="p-8 bg-white/40 dark:bg-black/40">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
            <p className="text-muted-foreground">
              {profile?.display_name}, you're managing the {profile?.family_unit_id ? 'Family' : 'Account'}.
            </p>
          </div>
          <RoleBadge role="adult" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard 
            variant="interactive"
            className="p-6 cursor-pointer flex flex-col items-center text-center gap-4 bg-white/60 dark:bg-white/5"
            onClick={() => onNavigate('memories')}
          >
            <div className="p-4 rounded-full bg-rose-100 text-rose-600 dark:bg-rose-900/30">
              <ImageIcon className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Memories</h3>
              <p className="text-sm text-muted-foreground">Upload & manage family photos</p>
            </div>
          </GlassCard>

          <GlassCard 
            variant="interactive"
            className="p-6 cursor-pointer flex flex-col items-center text-center gap-4 bg-white/60 dark:bg-white/5"
            onClick={() => onNavigate('family-tree')}
          >
            <div className="p-4 rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Family Tree</h3>
              <p className="text-sm text-muted-foreground">Manage members & relationships</p>
            </div>
          </GlassCard>

          <GlassCard 
            variant="interactive"
            className="p-6 cursor-pointer flex flex-col items-center text-center gap-4 bg-white/60 dark:bg-white/5"
            onClick={() => onNavigate('settings')}
          >
            <div className="p-4 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-900/30">
              <Settings className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Settings</h3>
              <p className="text-sm text-muted-foreground">App & privacy controls</p>
            </div>
          </GlassCard>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-4">
          <GlassButton onClick={() => setInviteOpen(true)} className="gap-2">
            <Share2 className="w-4 h-4" />
            Invite Family Member
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
}
