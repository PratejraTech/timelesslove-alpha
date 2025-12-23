import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface ReactionButtonProps {
  isLiked: boolean;
  likeCount: number;
  onToggleLike: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export function ReactionButton({ isLiked, likeCount, onToggleLike, size = 'md' }: ReactionButtonProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    onToggleLike();
    if (!isLiked) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 1000);
    }
  };

  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <button
      onClick={handleClick}
      className={cn(
        "group flex items-center gap-1.5 transition-colors focus:outline-none",
        isLiked ? "text-rose-500" : "text-muted-foreground hover:text-rose-400"
      )}
    >
      <div className="relative">
        <motion.div
          whileTap={{ scale: 0.8 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          <Heart 
            className={cn(
              iconSize, 
              isLiked && "fill-current"
            )} 
          />
        </motion.div>
        
        {/* Floating hearts animation */}
        <AnimatePresence>
          {isAnimating && (
            <>
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 1, y: 0, x: 0, scale: 0.5 }}
                  animate={{ 
                    opacity: 0, 
                    y: -30 - Math.random() * 20, 
                    x: (Math.random() - 0.5) * 30,
                    scale: 1 + Math.random() * 0.5
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: i * 0.1 }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  <Heart className={cn("w-3 h-3 fill-rose-500 text-rose-500")} />
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>
      </div>
      <span className={cn("font-medium", size === 'sm' ? 'text-xs' : 'text-sm')}>
        {likeCount > 0 ? likeCount : ''}
      </span>
    </button>
  );
}
