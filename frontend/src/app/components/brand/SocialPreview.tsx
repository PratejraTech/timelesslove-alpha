import React from "react";

/**
 * Social media preview meta tags for sharing
 * Used in <head> for Open Graph and Twitter Cards
 */
export const socialMetaTags = `
<!-- Open Graph / Facebook -->
<meta property="og:type" content="website" />
<meta property="og:url" content="https://timelesslove.family/" />
<meta property="og:title" content="Timeless Love - Where Generations Come Together" />
<meta property="og:description" content="A secure, multi-generational space to share memories, connect across distances, and build your family's digital heritage." />
<meta property="og:image" content="https://timelesslove.family/og-image.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />

<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:url" content="https://timelesslove.family/" />
<meta name="twitter:title" content="Timeless Love - Where Generations Come Together" />
<meta name="twitter:description" content="A secure, multi-generational space to share memories, connect across distances, and build your family's digital heritage." />
<meta name="twitter:image" content="https://timelesslove.family/twitter-image.jpg" />

<!-- Additional Meta Tags -->
<meta name="description" content="Timeless Love brings your family closer. Share memories, celebrate milestones, and build a beautiful digital scrapbook that spans generations." />
<meta name="keywords" content="family, memories, photos, multi-generational, family tree, heritage, legacy, photos, videos, stories" />
<meta name="author" content="Timeless Love" />
`;

/**
 * Social Preview Image Component
 * This would be rendered server-side to generate the actual OG image
 */
export function SocialPreviewCard() {
  return (
    <div className="w-[1200px] h-[630px] relative overflow-hidden bg-gradient-to-br from-[#faf8f5] to-[#f0ede8]">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <svg width="100%" height="100%">
          <pattern id="dots" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="20" cy="20" r="2" fill="#64748b" />  {/* Heritage 500 */}
          </pattern>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </svg>
      </div>

      {/* Left Content */}
      <div className="absolute left-[80px] top-1/2 -translate-y-1/2 z-10 max-w-[600px]">
        {/* Logo */}
        <div className="mb-8 flex items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-2xl">
            <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
              <path
                d="M32 54C32 54 12 42 12 28C12 22 15 18 20 18C24 18 27 20 32 26C37 20 40 18 44 18C49 18 52 22 52 28C52 42 32 54 32 54Z"
                fill="white"
              />
            </svg>
          </div>
          <div className="text-3xl font-bold">
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              Timeless
            </span>
            <span className="text-foreground ml-2">Love</span>
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-6xl font-bold mb-6 text-foreground leading-tight">
          Where Generations<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary">
            Come Together
          </span>
        </h1>

        {/* Subtext */}
        <p className="text-2xl text-muted-foreground mb-8 leading-relaxed">
          Share memories, celebrate milestones, and build<br />
          your family's digital heritage.
        </p>

        {/* Features */}
        <div className="flex gap-6 text-lg">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-foreground">Multi-Generation</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-secondary" />
            <span className="text-foreground">Secure & Private</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent" />
            <span className="text-foreground">Forever Safe</span>
          </div>
        </div>
      </div>

      {/* Right Image Area */}
      <div className="absolute right-0 top-0 bottom-0 w-[500px]">
        <div className="relative h-full">
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#faf8f5] z-10" />
          
          {/* Family image (would be actual photo) */}
          <img
            src="https://images.unsplash.com/flagged/photo-1567318362383-fa193e67bbd5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
            alt="Multi-generational family"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute bottom-12 left-[80px] flex items-center gap-3 text-muted-foreground">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L2 7L12 12L22 7L12 2Z" />
          <path d="M2 17L12 22L22 17" />
          <path d="M2 12L12 17L22 12" />
        </svg>
        <span className="text-sm">Trusted by families worldwide</span>
      </div>
    </div>
  );
}