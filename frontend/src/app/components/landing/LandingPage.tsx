import React, { useState } from "react";
import { HeroSection } from "./HeroSection";
import { UserRolesSection } from "./UserRolesSection";
import { FeaturesSection } from "./FeaturesSection";
import { SocialProofSection } from "./SocialProofSection";
import { ProblemSolutionSection } from "./ProblemSolutionSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { FeaturePanelsSection } from "./FeaturePanelsSection";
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
import { PricingModal } from "../checkout/PricingModal";

export function LandingPage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authView, setAuthView] = useState<"login" | "signup">("login");
  const [currentView, setCurrentView] = useState<"home" | "about" | "pricing" | "privacy" | "app">("home");
  const [showPricingModal, setShowPricingModal] = useState(false);

  const openLogin = () => {
    setAuthOpen(true);
    setAuthView("login");
  };

  const openSignUp = () => {
    setAuthOpen(true);
    setAuthView("signup");
  };

  const handleSignupSuccess = () => {
    setAuthOpen(false);
    // Show pricing modal after successful signup
    setTimeout(() => {
      setShowPricingModal(true);
    }, 300); // Small delay for smooth transition
  };

  const handlePricingSuccess = () => {
    setShowPricingModal(false);
    // Navigate to app after selecting a plan
    setCurrentView("app");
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
            {/* Hero - First Impression */}
            <HeroSection onSignIn={openLogin} onSignUp={openSignUp} />
            
            {/* Problem/Solution - Build Trust */}
            <ProblemSolutionSection />
            
            {/* Feature Panels - Deep Dive */}
            <FeaturePanelsSection />
            
            {/* How It Works - Remove Friction */}
            <HowItWorksSection />
            
            {/* Social Proof - Build Credibility */}
            <SocialProofSection />
            
            {/* Features Grid - Comprehensive Overview */}
            <FeaturesSection />
            
            {/* User Roles - Technical Deep Dive */}
            <UserRolesSection />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#faf8f5] via-[#f5f2ee] to-[#faf8f5] dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 overflow-x-hidden text-foreground">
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
                 <p className="text-center mt-4 text-muted-foreground text-sm">
                   Don't have an account?{" "}
                   <button
                     onClick={() => setAuthView("signup")}
                     className="font-bold text-primary hover:underline"
                   >
                     Create one
                   </button>
                 </p>
               </div>
             ) : (
               <div className="w-full">
                 <SignupForm onSuccess={handleSignupSuccess} />
                 <p className="text-center mt-4 text-muted-foreground text-sm">
                   Already have an account?{" "}
                   <button
                     onClick={() => setAuthView("login")}
                     className="font-bold text-primary hover:underline"
                   >
                     Sign in
                   </button>
                 </p>
               </div>
             )}
          </div>
        </GlassDialogContent>
      </Dialog>

      {/* Pricing Modal */}
      <PricingModal 
        isOpen={showPricingModal} 
        onClose={() => setShowPricingModal(false)} 
        onSuccess={handlePricingSuccess} 
      />
    </div>
  );
}