import React, { useState } from "react";
import { Dashboard } from "../dashboard/Dashboard";
import { motion } from "motion/react";
import { useAuth } from "../../../contexts/AuthContext";
import {
  Dialog,
  GlassDialogContent,
  DialogTitle,
  DialogDescription,
} from "../ui/glass-dialog";
import { LoginForm } from "../../../components/auth/LoginForm";
import { SignupForm } from "../../../components/auth/SignupForm";
import { Loader2 } from "lucide-react";

/**
 * AppView - Main entry point for the authenticated application
 * This component serves as the gateway to the full Timeless Love experience
 * Shows auth modal for unauthenticated users
 */
export function AppView() {
  const { user, loading } = useAuth();
  const [authView, setAuthView] = useState<"login" | "signup">("login");

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </motion.div>
      </div>
    );
  }

  // If user is authenticated, show the dashboard
  if (user) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="min-h-screen"
      >
        <Dashboard />
      </motion.div>
    );
  }

  // If user is NOT authenticated, show auth modal
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Dialog open={true} onOpenChange={() => {}}>
        <GlassDialogContent 
          className="sm:max-w-lg p-0 bg-transparent border-none shadow-none backdrop-blur-none"
          onEscapeKeyDown={(e) => e.preventDefault()}
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <DialogTitle className="sr-only">Authentication Required</DialogTitle>
          <DialogDescription className="sr-only">
            Sign in or create an account to access the app.
          </DialogDescription>
          <div className="relative">
            {authView === "login" ? (
              <div className="w-full">
                <LoginForm onSuccess={() => {}} />
                <p className="text-center mt-4 text-white/80 text-sm">
                  Don't have an account?{" "}
                  <button
                    onClick={() => setAuthView("signup")}
                    className="font-bold hover:underline"
                  >
                    Create one
                  </button>
                </p>
              </div>
            ) : (
              <div className="w-full">
                <SignupForm onSuccess={() => {}} />
                <p className="text-center mt-4 text-white/80 text-sm">
                  Already have an account?{" "}
                  <button
                    onClick={() => setAuthView("login")}
                    className="font-bold hover:underline"
                  >
                    Sign in
                  </button>
                </p>
              </div>
            )}
          </div>
        </GlassDialogContent>
      </Dialog>
    </div>
  );
}