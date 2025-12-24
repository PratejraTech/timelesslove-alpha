# Master Analytics & Data Warehousing Plan

## 1. Architecture Overview

For the "Timeless Love" family platform, privacy and long-term data retention are paramount. Our analytics architecture is designed to support:
1.  **Operational Analytics**: Real-time feedback for users (e.g., "3 family members saw your photo").
2.  **Product Analytics**: Retention, DAU/MAU, and feature usage.
3.  **AI/ML Training**: Offline training of personalization models (feed ranking, memory curation).

### Data Flow
1.  **Source**: Supabase (PostgreSQL) - Operational Tables (`memories`, `reactions`).
2.  **Ingestion**: `analytics_events` table (Event Log) within Supabase (MVP) -> CDC to Warehouse (Future).
3.  **Warehouse**: Snowflake or ClickHouse (Planned).
4.  **Transformation**: dbt (Data Build Tool) models to flatten and aggregate data.
5.  **Consumption**: Retool (Admin), Supabase API (User Stats), ML Training Pipeline.

## 2. Naming Conventions

We strictly follow **snake_case** for all database objects to ensure compatibility across Postgres and Python/ML tools.

### Tables
- `raw_{source}_{entity}`: Raw ingestion tables (e.g., `raw_supabase_users`).
- `fact_{event}`: Immutable event streams (e.g., `fact_memory_views`).
- `dim_{entity}`: Dimensional attributes (e.g., `dim_users`, `dim_memories`).
- `mart_{domain}_{name}`: Aggregated tables for specific domains (e.g., `mart_engagement_daily`).

### Columns
- `is_{boolean}`: Boolean flags (e.g., `is_active`, `is_family_creator`).
- `{action}_at`: Timestamps (e.g., `created_at`, `viewed_at`).
- `{action}_by`: User IDs (e.g., `uploaded_by`, `deleted_by`).
- `{entity}_count`: Aggregated counts (e.g., `view_count`).

## 3. Data Quality Rules

1.  **Immutability**: The `analytics_events` table is append-only. No updates or deletes allowed.
2.  **Referential Integrity**: `user_id` and `resource_id` fields in analytics *should* reference valid operational entities, but we allow NULLs in analytics history if the original user/content is hard-deleted (GDPR compliance via anonymization).
3.  **Time Zones**: All timestamps are stored in UTC (`TIMESTAMPTZ`).
4.  **JSON Validation**: The `metadata` JSONB column must adhere to specific schemas per `event_type` (enforced via application logic or check constraints).

## 4. Schema Versioning

- **Operational Schema**: Managed via Supabase migrations (`supabase/migrations`).
- **Analytics Schema**: Versioned alongside code. Breaking changes to event structures require a new `event_type` version (e.g., `view_memory_v2`).

## 5. ETL Pipeline (MVP)

For the current phase, we use internal PostgreSQL Triggers to perform "Micro-ETL":
- **Trigger**: On `INSERT` to `reactions` or `comments`.
- **Action**: Insert row into `analytics_events` AND update counters in `analytics_content_features`.

This provides near real-time stats without external infrastructure.

## 6. AI/ML Training Dataset Specification

To train the "Memory Ranker", we export the following joined view:

| Feature | Type | Description |
| :--- | :--- | :--- |
| `user_age_group` | Categorical | Child, Teen, Adult, Grandparent |
| `memory_type` | Categorical | Photo, Video, Text |
| `time_since_upload` | Float | Hours elapsed |
| `is_family_member` | Boolean | Uploader relationship |
| `tags` | Array | Semantic tags (e.g., "vacation", "birthday") |
| **TARGET** | Binary | 1 (Engaged) / 0 (Skipped) |

This dataset is generated nightly via a cron job executing:
`SELECT * FROM analytics_training_view WHERE created_at > NOW() - INTERVAL '30 days'`
