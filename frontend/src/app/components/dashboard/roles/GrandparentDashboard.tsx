import React from 'react';
import { GlassCard } from '../../ui/glass-card';
import { useAuth } from '../../../../contexts/AuthContext';
import { Image as ImageIcon, Users, Calendar, HelpCircle } from 'lucide-react';
import { GlassButton } from '../../ui/glass-button';

interface DashboardProps {
  onNavigate: (view: any) => void;
}

export function GrandparentDashboard({ onNavigate }: DashboardProps) {
  const { profile } = useAuth();

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="bg-white/50 dark:bg-black/40 p-6 rounded-2xl backdrop-blur-md border border-white/20">
        <h1 className="text-3xl md:text-4xl font-bold mb-2 text-gray-900 dark:text-gray-100">
          Hello, {profile?.display_name}
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300">
          Welcome to your family dashboard. What would you like to do today?
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassButton
          variant="ghost"
          className="h-auto p-8 flex flex-col items-start gap-4 text-left border-2 border-indigo-100 hover:border-indigo-300 bg-white/60 dark:bg-black/40 hover:bg-white/80"
          onClick={() => onNavigate('memories')}
        >
          <div className="p-4 bg-indigo-100 dark:bg-indigo-900 rounded-xl">
            <ImageIcon className="w-10 h-10 text-indigo-700 dark:text-indigo-300" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">View Photos</h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Browse through family albums and memories.
            </p>
          </div>
        </GlassButton>

        <GlassButton
          variant="ghost"
          className="h-auto p-8 flex flex-col items-start gap-4 text-left border-2 border-rose-100 hover:border-rose-300 bg-white/60 dark:bg-black/40 hover:bg-white/80"
          onClick={() => onNavigate('family-tree')}
        >
          <div className="p-4 bg-rose-100 dark:bg-rose-900 rounded-xl">
            <Users className="w-10 h-10 text-rose-700 dark:text-rose-300" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Family Tree</h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              See your children and grandchildren.
            </p>
          </div>
        </GlassButton>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-100 dark:border-blue-800">
        <div className="flex items-start gap-4">
          <HelpCircle className="w-8 h-8 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-xl font-bold text-blue-900 dark:text-blue-100 mb-1">Need Help?</h3>
            <p className="text-lg text-blue-800 dark:text-blue-200">
              If you get stuck or need assistance, ask a family member to help you navigate. 
              The text size is increased for better readability.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
