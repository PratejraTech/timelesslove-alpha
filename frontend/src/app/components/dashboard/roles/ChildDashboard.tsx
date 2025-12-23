import React from 'react';
import { GlassCard } from '../../ui/glass-card';
import { useAuth } from '../../../../contexts/AuthContext';
import { Image as ImageIcon, Heart, Star } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  onNavigate: (view: any) => void;
}

export function ChildDashboard({ onNavigate }: DashboardProps) {
  const { profile } = useAuth();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center py-8"
      >
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-500 mb-4">
          Hi {profile?.display_name}! 🌟
        </h1>
        <p className="text-xl text-muted-foreground">
          Ready to see some family fun?
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        <GlassCard 
          variant="interactive"
          className="p-8 cursor-pointer group bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 border-orange-200"
          onClick={() => onNavigate('memories')}
          whileHover={{ scale: 1.05 }}
        >
          <div className="flex flex-col items-center gap-6">
            <motion.div 
              className="p-6 rounded-full bg-orange-400 text-white shadow-lg"
              whileHover={{ rotate: 20 }}
            >
              <ImageIcon className="w-12 h-12" />
            </motion.div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-orange-700 dark:text-orange-300">Pictures</h2>
              <p className="text-orange-600/80 dark:text-orange-200/60">Look at family photos!</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard 
          variant="interactive"
          className="p-8 cursor-pointer group bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/10 dark:to-rose-900/10 border-rose-200"
          onClick={() => onNavigate('family-tree')}
          whileHover={{ scale: 1.05 }}
        >
          <div className="flex flex-col items-center gap-6">
            <motion.div 
              className="p-6 rounded-full bg-rose-400 text-white shadow-lg"
              whileHover={{ rotate: -20 }}
            >
              <Heart className="w-12 h-12" />
            </motion.div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-rose-700 dark:text-rose-300">Family Tree</h2>
              <p className="text-rose-600/80 dark:text-rose-200/60">See your whole family!</p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
