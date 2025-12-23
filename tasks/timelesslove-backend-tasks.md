feature/backend/all-phases

## PHASE 1 — Auth & Identity Infrastructure

[ ] Define and document the custom JWT authentication scheme including required claims for all roles and token lifetimes  
[ ] Design user identity model in Supabase that links Supabase Auth entries, backend user profiles, roles, and custom JWT claims  
[ ] Implement registration endpoint supporting:
      • Adult self-signup
      • Teenager signup
      • Child signup (by Adult with username/password provisioning)
      • Grandparent signup  
[ ] Implement secure login endpoint with JWT issuance and refresh token logic  
[ ] Build invitation system for Adults with expiring invite tokens  
[ ] Implement child account provisioning and credential dispatch  
[ ] Implement pet profile creation with simulated email flow  
[ ] Define role permission mapping and validation rules  
[ ] Document all auth API contracts  
[ ] Append timestamp to tasks/bridge.md

## PHASE 2 — User & Family Unit API Foundations

[ ] Design and document Supabase Postgres schema for User, FamilyUnit, Roles, Preferences  
[ ] Implement REST endpoints for FamilyUnit creation and membership management  
[ ] Implement role assignment and update logic  
[ ] Enforce server-side validations and relational constraints  
[ ] Add audit fields (createdAt, updatedAt, modifiedBy) to core tables  
[ ] Document API contracts for family unit flows  
[ ] Append timestamp to tasks/bridge.md

## PHASE 3 — Memories Upload & Processing

[ ] Define memory entity and media metadata schema  
[ ] Implement REST endpoints to register uploaded media references  
[ ] Coordinate with React UI for direct Supabase Storage uploads  
[ ] Implement backend thumbnail generation and media optimization  
[ ] Implement background task pipeline for thumbnail processing  
[ ] Create secure signed URL serving API for uploads and access  
[ ] Document API contracts for memory management  
[ ] Append timestamp to tasks/bridge.md

## PHASE 4 — Memory Feed & Interaction

[ ] Define feed ordering logic (time + engagement weighting)  
[ ] Implement CRUD for reactions including multiple emoji types  
[ ] Implement threaded comment endpoints  
[ ] Implement paginated Memory Feed endpoint with filters  
[ ] Log metrics for feed interactions  
[ ] Document API contracts for feed and interactions  
[ ] Append timestamp to tasks/bridge.md

## PHASE 5 — Role-Based Access & Security

[ ] Implement RBAC middleware for FastAPI JWT auth and permission checks  
[ ] Enforce role restrictions on all REST endpoints  
[ ] Create role behavior test matrix  
[ ] Document permissions logic and API security policy  
[ ] Append timestamp to tasks/bridge.md

## PHASE 6 — Logging, Metrics & Analytics

[ ] Design event schema for domain events (memory posted, reaction, comment)  
[ ] Implement structured logging for key user actions  
[ ] Implement metrics collection (counts, latencies)  
[ ] Store logs/metrics for dashboard and analysis  
[ ] Document analytics event schema and usage  
[ ] Append timestamp to tasks/bridge.md

## PHASE 7 — API Documentation & Quality Assurance

[ ] Generate authoritative OpenAPI spec for all endpoints  
[ ] Review and sync API docs with docs/FRONTEND_DATAMODEL.md  
[ ] Implement contract tests verifying REST API behavior  
[ ] Create swagger/postman collections for validation  
[ ] Document standard error responses and codes  
[ ] Append timestamp to tasks/bridge.md

# After each phase complete:
[ ] Tests  
[ ] Commit  
[ ] Merge

# Always append timestamp to tasks/bridge.md
