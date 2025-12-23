import React, { useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  TreeDeciduous, 
  Image as ImageIcon, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  User as UserIcon,
  Bell
} from 'lucide-react';
import { GlassCard } from '../ui/glass-card';
import { GlassButton } from '../ui/glass-button';
import { RoleBadge } from '../ui/role-badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '../../../lib/utils';
import { Button } from '../ui/button';

interface NavigationProps {
  currentView: 'dashboard' | 'family-tree' | 'memories' | 'settings';
  onNavigate: (view: 'dashboard' | 'family-tree' | 'memories' | 'settings') => void;
}

export function Navigation({ currentView, onNavigate }: NavigationProps) {
  const { user, profile, signOut } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Normalize role to match expected format if needed
  const role = profile?.role || 'adult';
  
  // Navigation items based on role
  const getNavItems = () => {
    const baseItems = [
      { id: 'dashboard', label: 'Home', icon: Home },
      { id: 'family-tree', label: 'Family Tree', icon: TreeDeciduous },
      { id: 'memories', label: 'Memories', icon: ImageIcon },
    ];

    if (role === 'child') {
      // Simplified for children
      return baseItems;
    }

    if (role === 'grandparent') {
      // Could be same items but we'll style them differently
      return [...baseItems, { id: 'settings', label: 'Help & Settings', icon: Settings }];
    }

    // Default (Adult/Teen)
    return [...baseItems, { id: 'settings', label: 'Settings', icon: Settings }];
  };

  const navItems = getNavItems();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const isGrandparent = role === 'grandparent';
  const isChild = role === 'child';

  return (
    <header className="sticky top-0 z-50 w-full px-4 py-3 pointer-events-none">
      <div className="max-w-7xl mx-auto pointer-events-auto">
        <GlassCard 
          className="flex items-center justify-between px-4 py-3 md:px-6"
          blur="lg"
        >
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 10 }}
              className="bg-gradient-to-tr from-rose-400 to-orange-300 p-2 rounded-lg"
            >
              <TreeDeciduous className="w-6 h-6 text-white" />
            </motion.div>
            <span className={cn(
              "font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-500 to-orange-500 hidden sm:block",
              isGrandparent ? "text-2xl" : "text-xl"
            )}>
              Timeless Love
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <GlassButton
                key={item.id}
                variant={currentView === item.id ? 'primary' : 'ghost'}
                size={isGrandparent ? 'lg' : 'md'}
                onClick={() => onNavigate(item.id as any)}
                className={cn(
                  "gap-2 transition-all",
                  currentView === item.id 
                    ? "bg-rose-500/10 text-rose-600 border-rose-200/50 hover:bg-rose-500/20" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon className={cn(
                  isGrandparent ? "w-6 h-6" : "w-4 h-4"
                )} />
                <span className={isChild ? "font-bold" : "font-medium"}>
                  {item.label}
                </span>
              </GlassButton>
            ))}
          </nav>

          {/* User Actions */}
          <div className="flex items-center gap-3">
            {!isChild && (
              <GlassButton variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full" />
              </GlassButton>
            )}
            
            <div className="flex items-center gap-3 pl-3 border-l border-border/50">
               <div className="hidden sm:flex flex-col items-end">
                <span className={cn(
                  "font-medium leading-none",
                  isGrandparent ? "text-base" : "text-sm"
                )}>
                  {profile?.display_name || 'Family Member'}
                </span>
                <span className="text-xs text-muted-foreground mt-1 capitalize">
                  {role}
                </span>
              </div>
              
              <Avatar className={cn(
                "border-2 border-white/50 shadow-sm cursor-pointer hover:scale-105 transition-transform",
                isGrandparent ? "w-12 h-12" : "w-10 h-10"
              )}>
                <AvatarImage src={profile?.avatar_url || ''} />
                <AvatarFallback className="bg-gradient-to-br from-rose-100 to-orange-100 text-rose-600 font-bold">
                  {profile?.display_name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>

              <GlassButton 
                variant="ghost" 
                size="icon" 
                onClick={handleSignOut}
                className="text-muted-foreground hover:text-destructive transition-colors hidden sm:flex"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </GlassButton>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>
        </GlassCard>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden mt-2"
            >
              <GlassCard className="p-4 flex flex-col gap-2" blur="xl">
                {navItems.map((item) => (
                  <GlassButton
                    key={item.id}
                    variant={currentView === item.id ? 'primary' : 'ghost'}
                    size={isGrandparent ? 'lg' : 'md'}
                    onClick={() => {
                      onNavigate(item.id as any);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full justify-start gap-3"
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </GlassButton>
                ))}
                <div className="h-px bg-border/50 my-2" />
                <GlassButton
                  variant="destructive"
                  onClick={handleSignOut}
                  className="w-full justify-start gap-3"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </GlassButton>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
