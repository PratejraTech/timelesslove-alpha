import React from "react";
import { GlassCard } from "../ui/glass-card";
import { GlassButton } from "../ui/glass-button";
import { Check } from "lucide-react";

interface PricingPageProps {
  onSignUp: () => void;
}

export function PricingPage({ onSignUp }: PricingPageProps) {
  const tiers = [
    {
      name: "Child",
      price: "$0",
      originalPrice: "$0",
      description: "For the little ones.",
      features: [
        "Safe, curated viewing",
        "Simplified interface",
        "No ads or tracking",
        "Family-only access"
      ],
      cta: "Get Started",
      highlight: false
    },
    {
      name: "Teenager",
      price: "Free",
      originalPrice: "$5/mo",
      description: "For the growing storytellers.",
      features: [
        "Upload photos & videos",
        "Comment & react",
        "Custom profile themes",
        "Private journals"
      ],
      cta: "Start Free",
      highlight: false
    },
    {
      name: "Basic Adult",
      price: "Free",
      originalPrice: "$10/mo",
      description: "For parents and guardians.",
      features: [
        "Manage family unit",
        "Invite up to 10 members",
        "Unlimited storage (Alpha)",
        "Advanced privacy controls",
        "Export family archive"
      ],
      cta: "Join Alpha",
      highlight: true
    }
  ];

  return (
    <div className="pt-24 pb-16 px-6 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-sm mb-4">
          Alpha Access
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-6">
          Simple, Transparent Pricing
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          During our Alpha phase, all features are completely free. Secure your family's legacy today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {tiers.map((tier) => (
          <GlassCard 
            key={tier.name}
            className={`relative p-8 flex flex-col ${
              tier.highlight 
                ? "border-indigo-500 shadow-xl bg-indigo-50/50 dark:bg-indigo-950/20" 
                : "bg-white/40 dark:bg-black/40"
            }`}
          >
            {tier.highlight && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                Most Popular
              </div>
            )}

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">{tier.name}</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">{tier.price}</span>
                {tier.originalPrice !== "$0" && (
                  <span className="text-lg text-muted-foreground line-through">
                    {tier.originalPrice}
                  </span>
                )}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">{tier.description}</p>
            </div>

            <ul className="space-y-4 mb-8 flex-1">
              {tier.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-3">
              <GlassButton 
                variant={tier.highlight ? "primary" : "glass"}
                className="w-full"
                onClick={onSignUp}
              >
                {tier.cta}
              </GlassButton>
              {tier.name === "Basic Adult" && (
                <p className="text-xs text-center text-muted-foreground">
                  Payments powered by Stripe (coming soon)
                </p>
              )}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
