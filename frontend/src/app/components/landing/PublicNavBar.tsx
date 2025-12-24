import React from "react";
import { GlassButton } from "../ui/glass-button";
import { ArrowRight } from "lucide-react";

interface PublicNavBarProps {
  onNavigate: (view: "home" | "about" | "pricing" | "privacy" | "app") => void;
  onLogin: () => void;
  onSignUp: () => void;
  currentView: "home" | "about" | "pricing" | "privacy" | "app";
}

export function PublicNavBar({ onNavigate, onLogin, onSignUp, currentView }: PublicNavBarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between bg-white/10 dark:bg-black/10 backdrop-blur-md border-b border-white/10">
      <div 
        className="text-xl font-bold tracking-tight flex items-center gap-2 cursor-pointer"
        onClick={() => onNavigate("home")}
      >
        <span className="p-1.5 rounded-md bg-indigo-500 text-white text-xs">TL</span>
        Timeless Love
      </div>

      <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
        <button 
          onClick={() => onNavigate("home")}
          className={`hover:text-foreground transition-colors ${currentView === "home" ? "text-foreground" : ""}`}
        >
          Home
        </button>
        <button 
          onClick={() => onNavigate("about")}
          className={`hover:text-foreground transition-colors ${currentView === "about" ? "text-foreground" : ""}`}
        >
          About
        </button>
        <button 
          onClick={() => onNavigate("pricing")}
          className={`hover:text-foreground transition-colors ${currentView === "pricing" ? "text-foreground" : ""}`}
        >
          Pricing
        </button>
        <button 
          onClick={() => onNavigate("privacy")}
          className={`hover:text-foreground transition-colors ${currentView === "privacy" ? "text-foreground" : ""}`}
        >
          Privacy
        </button>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={() => onNavigate("app")}
          className="flex items-center gap-2 font-bold text-foreground hover:text-indigo-600 transition-all duration-200 hover:gap-3 group"
        >
          <span>App</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </nav>
  );
}