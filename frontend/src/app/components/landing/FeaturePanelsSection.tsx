import React from "react";
import { FeaturePanel } from "../ui/feature-panel";
import { Camera, Users, Lock, Clock } from "lucide-react";

export function FeaturePanelsSection() {
  return (
    <section className="py-24 relative">
      <div className="container px-4 mx-auto space-y-32">
        {/* Feature 1: Rich Media */}
        <FeaturePanel
          icon={Camera}
          title="Capture Every Precious Moment"
          description="Photos, videos, voice notes, and written stories all in one place. Our intelligent timeline organizes everything chronologically, so you can relive your family's journey from any moment in time."
          imageUrl="https://images.unsplash.com/photo-1587955793432-7c4ff80918ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
          features={[
            "Unlimited photo and video uploads in full resolution",
            "One-tap voice recording to capture stories in their own words",
            "Smart tagging automatically recognizes family members",
            "Advanced search finds any memory instantly",
          ]}
        />

        {/* Feature 2: Multi-Generation */}
        <FeaturePanel
          icon={Users}
          title="Designed for Every Generation"
          description="From toddlers to great-grandparents, everyone gets an experience tailored to them. Simplified interfaces for kids, large text for seniors, and full controls for parents—all in one beautiful app."
          imageUrl="https://images.unsplash.com/photo-1758686254030-a6dae2f49e69?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
          features={[
            "Kid-friendly mode with parental controls and simplified navigation",
            "Senior-optimized large text, voice commands, and easy touch targets",
            "Teen privacy settings to feel comfortable sharing",
            "Adult admin panel for family management",
          ]}
          reverse
        />

        {/* Feature 3: Privacy */}
        <FeaturePanel
          icon={Lock}
          title="Your Memories, Your Privacy"
          description="Bank-level encryption ensures your family moments stay private. No ads, no tracking, no selling your data. Just a secure space for the people who matter most."
          imageUrl="https://images.unsplash.com/photo-1761933805907-d6a55db7258e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
          features={[
            "End-to-end encryption for all photos, videos, and messages",
            "Invite-only family circles—no strangers, no public profiles",
            "Granular privacy controls: choose who sees what",
            "Complete data ownership: export or delete anytime",
          ]}
        />

        {/* Feature 4: Timeline */}
        <FeaturePanel
          icon={Clock}
          title="A Living Family Timeline"
          description="Watch your family story unfold in a beautiful, collaborative timeline. Add memories from the past, celebrate today, and build a legacy for tomorrow."
          features={[
            "Interactive timeline view spanning generations",
            "Collaborative albums for special events and milestones",
            "Automatic memory reminders: 'On this day' throwbacks",
            "Family tree integration to see relationships visually",
          ]}
          reverse
        />
      </div>
    </section>
  );
}
