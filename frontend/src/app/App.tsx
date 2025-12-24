import React from 'react';
import { AuthProvider } from '../contexts/AuthContext';
import { AppContent } from './AppContent';
import { LegacyThemeProvider } from './design-system';

// Main App Component
export default function App() {
  return (
    <LegacyThemeProvider defaultTheme="light" storageKey="timeless-love-theme">
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LegacyThemeProvider>
  );
}