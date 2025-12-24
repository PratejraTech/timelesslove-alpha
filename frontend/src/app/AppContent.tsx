import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { LandingPage } from './components/landing/LandingPage';
import { Dashboard } from './components/dashboard/Dashboard';
import { Body } from './design-system';

export function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'var(--legacy-surface-base)' }}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center"
          style={{ gap: 'var(--legacy-spacing-md)' }}
        >
          <Loader2 
            className="w-12 h-12 animate-spin" 
            style={{ color: 'var(--legacy-accent-glow)' }}
          />
          <Body size="md" color="secondary">
            Loading Timeless Love...
          </Body>
        </motion.div>
      </div>
    );
  }

  return user ? <Dashboard /> : <LandingPage />;
}