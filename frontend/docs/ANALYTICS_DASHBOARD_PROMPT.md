# Prompt: Analytics Dashboard Generation

**Context**: We have a Supabase backend with an `analytics_daily_user_metrics` table and an `analytics_events` log. We need a React admin dashboard to visualize family engagement.
**Tech Stack**: React, Recharts, Tailwind CSS, Supabase Client.

**Task**:
Generate a `DashboardAnalytics.tsx` component that:
1.  Fetches daily metrics for the current family unit.
2.  Visualizes 3 key charts using `Recharts`:
    - **Activity Trends**: Line chart of `sessions_count` vs `date`.
    - **Engagement Breakdown**: Bar chart of `reactions_given` vs `comments_made`.
    - **Top Members**: Horizontal bar chart of `time_spent_seconds` by User (convert to minutes).
3.  Calculates and displays summary "Scorecards" at the top:
    - Total Memories Shared
    - Active Family Members (Last 7 Days)
    - "Family Pulse" Score (calculated from reactions + comments).

**Data Source Mock**:
Assume a Supabase Hook `useAnalytics(familyId)` returning:
```typescript
{
  dailyStats: [{ date: '2023-10-01', sessions: 12, reactions: 45, ... }],
  topUsers: [{ name: 'Grandma', activeMinutes: 120 }, { name: 'Dad', activeMinutes: 45 }]
}
```

**Constraints**:
- Use `GlassCard` for containers.
- Use `recharts` for responsiveness.
- Handle loading/empty states gracefully.
- Color palette: Indigo/Rose/Amber gradients matching the app theme.
