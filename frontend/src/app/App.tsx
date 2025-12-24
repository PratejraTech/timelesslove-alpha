import React from 'react';
import { AuthProvider } from '../contexts/AuthContext';
import { AppContent } from './AppContent';

// Main App Component
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}