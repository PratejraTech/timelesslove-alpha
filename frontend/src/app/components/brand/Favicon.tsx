import React from "react";

/**
 * Favicon SVG for browser tabs
 * Can be exported as PNG for traditional favicon.ico
 */
export function FaviconSVG() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Background circle */}
      <circle cx="16" cy="16" r="16" fill="url(#favicon-gradient)" />
      
      {/* Heart/Family tree shape */}
      <path
        d="M16 24C16 24 8 19 8 12C8 9 9.5 7 11.5 7C13 7 14.5 8 16 11C17.5 8 19 7 20.5 7C22.5 7 24 9 24 12C24 19 16 24 16 24Z"
        fill="white"
        opacity="0.95"
      />
      
      {/* Family dots - Honey Gold instead of orange */}
      <circle cx="16" cy="11" r="1.2" fill="#f59e0b" />
      <circle cx="13" cy="14" r="1" fill="#f59e0b" />
      <circle cx="19" cy="14" r="1" fill="#f59e0b" />
      <circle cx="16" cy="17" r="1" fill="#f59e0b" />
      
      {/* Gradient - Heritage Blue */}
      <defs>
        <linearGradient id="favicon-gradient" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor="#64748b" />  {/* Heritage 500 */}
          <stop offset="100%" stopColor="#8b5cf6" />  {/* Memory 500 */}
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Generate favicon HTML for index.html
 */
export const faviconHTML = `
<!-- Favicon -->
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<meta name="theme-color" content="#64748b" />  {/* Heritage Blue 500 */}
`;

/**
 * Web app manifest for PWA
 */
export const webManifest = {
  name: "Timeless Love",
  short_name: "Timeless",
  description: "Family memories that last forever",
  start_url: "/",
  display: "standalone",
  background_color: "#f8fafc",  // Heritage 50
  theme_color: "#64748b",  // Heritage 500
  icons: [
    {
      src: "/favicon-192x192.png",
      sizes: "192x192",
      type: "image/png",
    },
    {
      src: "/favicon-512x512.png",
      sizes: "512x512",
      type: "image/png",
    },
  ],
};