import React, { useState } from "react";
import { HeroSection } from "./HeroSection";
import { UserRolesSection } from "./UserRolesSection";
import { FeaturesSection } from "./FeaturesSection";
import { SocialProofSection } from "./SocialProofSection";
import { Footer } from "./Footer";
import { PublicNavBar } from "./PublicNavBar";
import { PrivacyPage } from "./PrivacyPage";
import { AboutPage } from "./AboutPage";
import { PricingPage } from "./PricingPage";
import { SectionDivider } from "./SectionDivider";
import { AppView } from "./AppView";
import {
  Dialog,
  GlassDialogContent,
  DialogTitle,
  DialogDescription,
} from "../ui/glass-dialog";
import { LoginForm } from "../../../components/auth/LoginForm";
import { SignupForm } from "../../../components/auth/SignupForm";

export function LandingPage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authView, setAuthView] = useState<"login" | "signup">("login");
  const [currentView, setCurrentView] = useState<"home" | "about" | "pricing" | "privacy" | "app">("home");

  const openLogin = () => {
    setAuthOpen(true);
    setAuthView("login");
  };

  const openSignUp = () => {
    setAuthOpen(true);
    setAuthView("signup");
  };

  const renderContent = () => {
    switch (currentView) {
      case "app":
        return <AppView />;
      case "privacy":
        return <PrivacyPage />;
      case "about":
        return <AboutPage />;
      case "pricing":
        return <PricingPage onSignUp={openSignUp} />;
      case "home":
      default:
        return (
          <>
            <HeroSection onSignIn={openLogin} onSignUp={openSignUp} />
            <SectionDivider />
            <UserRolesSection />
            <SectionDivider />
            <FeaturesSection />
            <SectionDivider />
            <SocialProofSection />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 overflow-x-hidden text-foreground">
      {/* Only show public nav on non-app views */}
      {currentView !== "app" && (
        <PublicNavBar 
          currentView={currentView}
          onNavigate={setCurrentView}
          onLogin={openLogin}
          onSignUp={openSignUp}
        />
      )}

      <main>
        {renderContent()}
      </main>

      {/* Only show footer on non-app views */}
      {currentView !== "app" && <Footer onNavigate={setCurrentView} />}

      {/* Auth Modal */}
      <Dialog open={authOpen} onOpenChange={setAuthOpen}>
        <GlassDialogContent className="sm:max-w-lg p-0 bg-transparent border-none shadow-none backdrop-blur-none">
          <DialogTitle className="sr-only">Authentication</DialogTitle>
          <DialogDescription className="sr-only">
            Sign in or create an account to continue.
          </DialogDescription>
          {/* We use a transparent container because LoginForm/SignupForm have their own glass styling */}
          <div className="relative">
             {/* Close button is handled by DialogContent but we might want to ensure it's visible or handle closing manually if the forms are complex */}
             
             {authView === "login" ? (
               <div className="w-full">
                 <LoginForm onSuccess={() => setAuthOpen(false)} />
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
                 <SignupForm onSuccess={() => setAuthOpen(false)} />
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