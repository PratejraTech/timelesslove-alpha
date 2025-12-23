import React from "react";
import { GlassCard } from "../ui/glass-card";

export function PrivacyPage() {
  return (
    <div className="pt-24 pb-16 px-6 max-w-4xl mx-auto">
      <GlassCard className="p-8 md:p-12 bg-white/40 dark:bg-black/40 backdrop-blur-md">
        <h1 className="text-3xl md:text-4xl font-bold mb-8 text-indigo-900 dark:text-indigo-100">
          Privacy Policy
        </h1>
        
        <div className="space-y-6 text-foreground/90 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold mb-3 text-indigo-700 dark:text-indigo-300">1. Our Commitment to Families</h2>
            <p>
              At Timeless Love, we understand that your family memories are sacred. We are built from the ground up to protect the privacy of children, parents, and grandparents. We do not sell your data to advertisers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3 text-indigo-700 dark:text-indigo-300">2. Data Collection</h2>
            <p>
              We collect only the information necessary to provide our service: names, email addresses (for adults), and the photos/videos you choose to upload. For children's accounts, we minimize data collection to strictly what is needed for the family experience.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3 text-indigo-700 dark:text-indigo-300">3. Security</h2>
            <p>
              All data is encrypted in transit and at rest. We use industry-standard security measures to ensure that your family photos stay within your family.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3 text-indigo-700 dark:text-indigo-300">4. Alpha Phase Notice</h2>
            <p>
              During this Alpha phase, please be aware that we are actively developing features. While we prioritize security, we recommend keeping highly sensitive documents off the platform until our full release.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3 text-indigo-700 dark:text-indigo-300">5. Contact Us</h2>
            <p>
              If you have any questions about your privacy, please contact us at support@timelesslove.app.
            </p>
          </section>
        </div>
      </GlassCard>
    </div>
  );
}
