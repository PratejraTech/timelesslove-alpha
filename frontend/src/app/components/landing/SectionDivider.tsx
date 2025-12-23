import React from 'react';
import { cn } from '../ui/utils';

interface SectionDividerProps {
  className?: string;
}

export function SectionDivider({ className }: SectionDividerProps) {
  return (
    <div className={cn("w-full flex justify-center py-4", className)}>
      <div className="w-1/2 h-px bg-gradient-to-r from-transparent via-indigo-200 dark:via-indigo-800 to-transparent opacity-50" />
    </div>
  );
}
