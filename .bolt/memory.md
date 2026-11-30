# Project memory

## Product intent & audience

- Community Insight Hub — a community issue reporting and analytics platform.
- Users submit community issues (reports) that flow through a review/resolution lifecycle.
- Analytics dashboard (Reports & Statistics) targets admins/community managers monitoring report volume, status, severity, category, and locality trends.

## Brand personality & voice

- Professional, data-science-oriented, clean and modern.
- Trustworthy and civic-minded; clarity over decoration.

## Visual design & UX direction

- Professional blue-and-white theme consistent across the app.
- Dashboard layout: KPI summary cards with icons and tone color, followed by balanced chart grid.
- Chart types: donut (status distribution), vertical bar (category, severity), horizontal bar (locality). All include legends, tooltips, gridlines, value labels where useful, and rotated/legible axis labels.
- Charts built as pure-React SVG components (no external charting library) to avoid unnecessary dependencies.
- Empty datasets render a graceful "No data to display" state; zero-value categories/severities still render as zero bars.
- Responsive design; consistent with existing app styling.

## Decisions, constraints & rationale

- Framework: vite-react with JSX, Tailwind CSS, React hooks, Lucide React icons, `@/` path alias to `src/`.
- Backend: Supabase (auth, roles, RLS policies). Must preserve existing features, database records, auth, roles, and security policies.
- No charting library installed; built lightweight SVG charts in reusable components rather than adding a dependency.
- All chart/KPI values calculated dynamically from live Supabase `issues` data via existing `useIssues` hook — no hardcoded/fake data.
- Issue statuses: Submitted, Under Review, In Progress, Resolved, Rejected, Reopened.
- Issue severities: Low, Medium, High, Critical.
- Issues have `category`, `status`, `severity`, and `locality` fields.
- "Pending Reports" KPI is tracked separately from Under Review/In Progress.
- Residents count is a separate KPI alongside report counts.
- Scope discipline: only the Reports & Statistics page was modified; other pages untouched.

## Open questions & assumptions

- Assuming `useIssues` returns all issues needed for aggregation client-side; if data grows large, server-side aggregation may be needed.
- "Pending Reports" KPI grouping not explicitly defined; assumed to map to a subset of statuses (e.g., not yet Resolved/Rejected).
- Chart library reuse expected by user, but none was installed — resolved by building SVG charts instead; acceptable per no-unnecessary-dependencies rule.