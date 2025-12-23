import React from "react";
import { Heart } from "lucide-react";

interface FooterProps {
  onNavigate?: (view: "home" | "about" | "pricing" | "privacy") => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleNav = (view: "home" | "about" | "pricing" | "privacy") => {
    if (onNavigate) {
      onNavigate(view);
      window.scrollTo(0, 0);
    }
  };

  return (
    <footer className="py-12 bg-white/30 dark:bg-black/30 backdrop-blur-md border-t border-white/20">
      <div className="container px-4 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-bold text-xl cursor-pointer" onClick={() => handleNav("home")}>
              <span className="p-2 rounded-lg bg-indigo-500 text-white">TL</span>
              <span>Timeless Love</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Connecting generations through shared stories and secured memories.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground cursor-pointer">
              <li className="hover:text-foreground">Features</li>
              <li className="hover:text-foreground">Security</li>
              <li onClick={() => handleNav("pricing")} className="hover:text-foreground">Pricing</li>
              <li className="hover:text-foreground">Download App</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground cursor-pointer">
              <li onClick={() => handleNav("about")} className="hover:text-foreground">About Us</li>
              <li className="hover:text-foreground">Careers</li>
              <li className="hover:text-foreground">Blog</li>
              <li className="hover:text-foreground">Contact</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground cursor-pointer">
              <li onClick={() => handleNav("privacy")} className="hover:text-foreground">Privacy Policy</li>
              <li className="hover:text-foreground">Terms of Service</li>
              <li className="hover:text-foreground">Cookie Policy</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Timeless Love Inc. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            Made with <Heart className="w-4 h-4 text-red-500 fill-red-500" /> for families
          </p>
        </div>
      </div>
    </footer>
  );
}
