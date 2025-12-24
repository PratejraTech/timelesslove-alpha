import React, { useState } from "react";
import { GlassButton } from "../ui/glass-button";
import { ArrowRight, Home, Menu, X } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { motion, AnimatePresence } from "motion/react";
import { Logo } from "../brand/Logo";

interface PublicNavBarProps {
  onNavigate: (view: "home" | "about" | "pricing" | "privacy" | "app") => void;
  onLogin: () => void;
  onSignUp: () => void;
  currentView: "home" | "about" | "pricing" | "privacy" | "app";
}

export function PublicNavBar({ onNavigate, onLogin, onSignUp, currentView }: PublicNavBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "Home", value: "home" as const, tooltip: "Back to homepage" },
    { label: "About", value: "about" as const, tooltip: "Learn about our mission" },
    { label: "Pricing", value: "pricing" as const, tooltip: "View pricing plans" },
    { label: "Privacy", value: "privacy" as const, tooltip: "Our privacy commitment" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 bg-white/80 dark:bg-background/80 backdrop-blur-xl border-b border-border/50 [box-shadow:var(--shadow-elevation-1)]">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onNavigate("home")}
                className="cursor-pointer"
              >
                <Logo variant="full" size="sm" animated={false} />
              </motion.div>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Return to homepage</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-1">
          <TooltipProvider>
            {navItems.map((item) => (
              <Tooltip key={item.value}>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => onNavigate(item.value)}
                    className={`
                      relative px-4 py-2 rounded-xl font-medium transition-all duration-200
                      ${currentView === item.value 
                        ? "text-primary bg-primary/10 [box-shadow:var(--shadow-neu-light)]" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      }
                    `}
                  >
                    {item.label}
                    {currentView === item.value && (
                      <motion.div 
                        layoutId="activeTab"
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-primary rounded-full"
                      />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{item.tooltip}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </TooltipProvider>
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onNavigate("app")}
                  className="flex items-center gap-2 px-4 py-2 font-medium text-foreground hover:text-primary transition-all duration-200 hover:gap-3 group rounded-xl hover:bg-primary/5"
                >
                  <span>Open App</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </motion.button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Go to the app (login required)</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Mobile Menu Button */}
        <motion.button 
          whileTap={{ scale: 0.95 }}
          className="md:hidden p-2 rounded-xl hover:bg-muted/50 transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6 text-foreground" />
          ) : (
            <Menu className="w-6 h-6 text-foreground" />
          )}
        </motion.button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden"
          >
            <div className="pt-4 pb-2 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.value}
                  onClick={() => {
                    onNavigate(item.value);
                    setMobileMenuOpen(false);
                  }}
                  className={`
                    w-full text-left px-4 py-3 rounded-xl font-medium transition-colors
                    ${currentView === item.value 
                      ? "text-primary bg-primary/10" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }
                  `}
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-2 border-t border-border/50 mt-2">
                <button 
                  onClick={() => {
                    onNavigate("app");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-3 rounded-xl font-medium text-primary bg-primary/10 hover:bg-primary/20 transition-colors flex items-center justify-between"
                >
                  <span>Open App</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}