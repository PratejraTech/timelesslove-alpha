import React from "react";
import { Star } from "lucide-react";

export function SocialProofSection() {
  return (
    <section className="py-20 border-y border-white/10 bg-white/5 dark:bg-black/5 backdrop-blur-sm">
      <div className="container px-4 mx-auto text-center">
        <p className="text-lg font-medium text-slate-600 dark:text-slate-400 mb-8">
          Trusted by modern families everywhere
        </p>
        <div className="flex flex-wrap justify-center gap-12 opacity-70 grayscale hover:grayscale-0 transition-all duration-500">
          {/* Mock Logos - Text for now */}
          {["FamilyCircle", "Generations", "HeritageSafe", "KinConnect"].map(
            (brand) => (
              <span
                key={brand}
                className="text-2xl font-bold text-slate-400 dark:text-slate-600"
              >
                {brand}
              </span>
            )
          )}
        </div>
        
        <div className="mt-12 flex items-center justify-center gap-2">
            <div className="flex">
                {[1,2,3,4,5].map(i => (
                    <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                ))}
            </div>
            <span className="font-medium ml-2 text-slate-700 dark:text-slate-200">
                4.9/5 from 2,000+ reviews
            </span>
        </div>
      </div>
    </section>
  );
}
