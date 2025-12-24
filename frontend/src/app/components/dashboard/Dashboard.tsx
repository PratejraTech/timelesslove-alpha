import React, { useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Navigation } from './Navigation';
import { FamilyTree } from './FamilyTree';
import { GlassCard } from '../ui/glass-card';
import { MemoriesView } from '../memories/MemoriesView';

// Role-specific dashboards
import { AdultDashboard } from './roles/AdultDashboard';
import { ChildDashboard } from './roles/ChildDashboard';
import { GrandparentDashboard } from './roles/GrandparentDashboard';

export function Dashboard() {
  const { profile } = useAuth();
  const [currentView, setCurrentView] = useState<'dashboard' | 'family-tree' | 'memories' | 'settings'>('dashboard');

  const renderDashboardHome = () => {
    const role = profile?.role || 'adult';

    switch (role) {
      case 'child':
      case 'pet':
        return <ChildDashboard onNavigate={setCurrentView} />;
      case 'grandparent':
        return <GrandparentDashboard onNavigate={setCurrentView} />;
      case 'adult':
      case 'teen':
      default:
        return <AdultDashboard onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <Navigation currentView={currentView} onNavigate={setCurrentView} />
      
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {renderDashboardHome()}
            </motion.div>
          )}

          {currentView === 'family-tree' && (
            <motion.div
              key="family-tree"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="h-[calc(100vh-140px)]"
            >
              <FamilyTree />
            </motion.div>
          )}

          {currentView === 'memories' && (
            <motion.div
              key="memories"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <MemoriesView />
            </motion.div>
          )}

          {currentView === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <GlassCard className="p-8 text-center text-muted-foreground">
                <h2 className="text-2xl font-bold mb-2">Settings</h2>
                <p>Coming soon...</p>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
