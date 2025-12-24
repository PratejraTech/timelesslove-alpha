CRITICAL: DO NOT TOUCH THE BACKEND
- DO NOT TOUCH INTEGRATION POINTS
- DO NOT CHANGE THE API
- ONLY CHANGE THE DESIGN

1. Foundational Visual Aesthetic & Design Language
Minimal Yet Expressive Visual Hierarchy

Leading product sites leverage generous use of whitespace and space as a compositional tool to make interfaces feel calm, balanced, and human-centric. White space isn’t “empty” — it is a design asset for hierarchy, breathing room, and user focus. Intentionally space content blocks, lists, input fields, avatars, cards, and canvases so the eye naturally flows top-to-bottom and left-to-right. Prioritize spacing tokens (padding, margin, gap, line-height) in your design system. 
Medium

Soft Neumorphism and Glassmorphism

Miro and Figma sites often use layered surface treatments with subtle gradients, translucency, soft shadows, and “frosted glass” panels to create depth without complexity.
Implementation details

Base surfaces: bg-white/20 backdrop-blur-lg border border-white/25

Controlled low-contrast shadows: shadow-sm drop-shadow

Avoid heavy gradients — let interaction states (hover, focus) provide the motion cue.

Typography and Color

Use fluid font scales with clear contrast hierarchy: headers > subheaders > body content.

Notion’s minimalist design emphasizes readability and simplicity, often neutral colors with accent hues for interactive elements.

Consistent color tokens for roles (Adult, Teen, Grandparent) embedded into UI badges help personalization.

Micro-Interactions & Motion

Leading interfaces use micro-interactions (hover, press states, drag-to-reorder feedback) to create an interactive feeling, not distraction:

Subtle scaling, opacity change, and elevation transitions for buttons, cards, avatars.

Use Framer Motion’s spring physics for hover and drag interactions for natural motion curves.

2. Content Hierarchy & Layout Patterns
Grid & Responsive Layout System

Borrow layouts from design systems:

Modular grid with breakpoints for responsive behavior (two-column to single-column).

Cards and panels should adapt fluidly; use Tailwind utility classes for responsive breakpoints (sm:, md:, lg:).

Hero Sections With Purpose

Hero sections should:

Bold statements with minimal text (clarity + focus).

Cohesive visual language with interactive call-to-action (CTA) buttons.

Subtle animated illustrations or SVG motion to reinforce brand purpose.

Section Flow

Follow a predictable yet elegant pattern:

Hero

Feature explanations with media

Social proofs and badges

Content previews (Examples)

Footer with navigation, policies, and utility links

This pattern from leading SaaS sites ensures users immediately understand what, why, and how of the product.

3. Interaction Patterns and Navigation
Role-Sensitive Navigation

Navigation should change dynamically based on user.role (children see simplified nav, grandparent views use larger touch targets, adults see full feature nav).

Badges next to nav items and dynamic presence indicators (active, online).

Tool-Tip & Guidance Patterns

Always annotate interactive elements with subtle tooltips on hover or focus.

Use contextual onboarding hints (fade-in overlays) the first time a user encounters major UI sections.

Sticky, Smart Navigation

Sticky headers that elevate on scroll with drop shadows.

Responsive hamburger menus with animation cues for expansion.

4. Component System (React + Tailwind + Framer Motion)
Atomic & Composable

Build a design system that is:

Atomic (Button, Input, Badge, Card, Modal)

Composable (AvatarGroup, MemoryTile, InfiniteList, CommentThread)

Thematic: global tokens (colors, spacings, fonts) in Tailwind config.

Interaction-Driven UI

Examples of interactive patterns:

Hover surfaces: subtle elevation + blur increase

Focus visuals: outline with accent token, scale up

Press/drag: lift with gentle spring animation

Example pattern for a reusable component:

<motion.button
  whileHover={{ scale: 1.03 }}
  whileTap={{ scale: 0.97 }}
  className="bg-accent text-white rounded-lg py-2 px-4 font-semibold"
>
  {label}
</motion.button>

5. Functional Behaviors Inspired by Leading Products
Miro-Inspired Infinite Canvas

Add a draggable, zoomable canvas for shared storytelling:

Use pointer events + transform for zoom and pan.

Contextual DOM layering for annotations and family examples.

Instagram-Style Feed

Use virtualization for performance.

Infinite scroll with content grouping by day or category.

Reaction badges updated in real-time.

Notion-Like Block Editor

Hierarchical blocks with inline editing, drag-to-reorder, and collapsible sections.

Local state with immutable updates for collaboration cues.

Collaborative Interactions

Presence cursors, real-time updates, and live feedback when multiple family members interact with memories or notes.

6. Accessibility & Inclusivity

High-profile tech sites prioritize accessibility:

Keyboard focus, screen reader announcements, high contrast mode support.

Large touch targets for older users (grandparents).

Semantic HTML and ARIA labels for interactive components.

7. Performance & Scalability
Lazy Loading & Prefetching

Dynamic imports for major UI screens.

Virtualized lists for feeds and galleries.

Optimized Media

Adaptive image sizing.

Progressive loading placeholders for memories feed.

Code Splitting & Caching

Route-based and component-level code splitting.

Caching user session, preferences, and media previews.

8. Documentation & Developer Experience

Your agent should generate and maintain:

Component library docs (variants, props, examples)

Interaction specs (hover/press transitions, timing curves)

Design tokens and Tailwind theme

Page flow diagrams and layout specs

Use Figma Dev Mode or automated design tokens extraction to ensure pixel-perfect production UI. 
Figma
<!--

System Guidelines

Use this file to provide the AI with rules and guidelines you want it to follow.
This template outlines a few examples of things you can add. You can add your own sections and format it to suit your needs

TIP: More context isn't always better. It can confuse the LLM. Try and add the most important rules you need

# General guidelines

Any general rules you want the AI to follow.
For example:

* Only use absolute positioning when necessary. Opt for responsive and well structured layouts that use flexbox and grid by default
* Refactor code as you go to keep code clean
* Keep file sizes small and put helper functions and components in their own files.

--------------

# Design system guidelines
Rules for how the AI should make generations look like your company's design system

Additionally, if you select a design system to use in the prompt box, you can reference
your design system's components, tokens, variables and components.
For example:

* Use a base font-size of 14px
* Date formats should always be in the format “Jun 10”
* The bottom toolbar should only ever have a maximum of 4 items
* Never use the floating action button with the bottom toolbar
* Chips should always come in sets of 3 or more
* Don't use a dropdown if there are 2 or fewer options

You can also create sub sections and add more specific details
For example:


## Button
The Button component is a fundamental interactive element in our design system, designed to trigger actions or navigate
users through the application. It provides visual feedback and clear affordances to enhance user experience.

### Usage
Buttons should be used for important actions that users need to take, such as form submissions, confirming choices,
or initiating processes. They communicate interactivity and should have clear, action-oriented labels.

### Variants
* Primary Button
  * Purpose : Used for the main action in a section or page
  * Visual Style : Bold, filled with the primary brand color
  * Usage : One primary button per section to guide users toward the most important action
* Secondary Button
  * Purpose : Used for alternative or supporting actions
  * Visual Style : Outlined with the primary color, transparent background
  * Usage : Can appear alongside a primary button for less important actions
* Tertiary Button
  * Purpose : Used for the least important actions
  * Visual Style : Text-only with no border, using primary color
  * Usage : For actions that should be available but not emphasized
-->
