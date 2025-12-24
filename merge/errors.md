# Integration Error Log

**Purpose**: Track all errors encountered during frontend-backend integration and their resolutions.

---

## Error Format

For each error, document:
- **Date**: When the error occurred
- **Phase**: Which integration phase
- **Component/File**: Where the error occurred
- **Error**: Description and stack trace
- **Root Cause**: Analysis of why it happened
- **Solution**: How it was resolved
- **Prevention**: How to avoid in future

---

## Errors Encountered

### Error #1: Merge Conflicts from Develop Branch
**Date**: 2025-12-25
**Phase**: Phase 4 - Frontend Refactoring
**Component**: Multiple files (79 total)

**Error**: Merge conflicts between main and develop branches affecting backend and frontend files.

**Root Cause**: Development work was done on develop branch while main had diverged with initial frontend setup.

**Files Affected**:
- Backend: main.py, invite.py schema, 4 service files
- Frontend: CLAUDE.md, package.json, api-client.ts, 30+ components/tests
- Root: .gitignore

**Resolution**:
1. Manually merged CLAUDE.md (kept warning + added adapter docs + Bun guidance)
2. Manually merged package.json (kept all dependencies and scripts from both)
3. Manually merged backend/app/main.py (kept dotenv.load_dotenv() + adapter imports)
4. Accepted develop version for backend service files (had latest implementation)
5. Accepted develop version for frontend component files (had latest work)
6. **CRITICAL**: Updated api-client.ts baseURL to `/adaptor/${API_VERSION}` (adapter endpoints)
7. Fixed UserRolesSection.tsx by extracting clean version from develop branch

**Prevention**:
- Work on feature branches and merge regularly to prevent large conflicts
- Use feature flags for incompatible changes
- Keep develop and main synchronized

**Outcome**: ✅ All 79 files resolved and committed successfully

---

### Error #2: UserRolesSection.tsx Had Embedded Conflicts
**Date**: 2025-12-25
**Phase**: Phase 4 - Frontend Refactoring
**File**: `src/app/components/landing/UserRolesSection.tsx`

**Error**: File contained conflict markers even after `git checkout --theirs`

**Root Cause**: The develop branch itself had unresolved conflict markers embedded in the file (likely from a previous incomplete merge).

**Solution**:
Used `git show develop:path/to/file` to extract clean version directly from develop branch and replaced the conflicted file.

**Prevention**:
- Always verify files are clean before committing to develop
- Run `grep -r "<<<<<<< HEAD" .` before commits to catch embedded markers
- Consider pre-commit hooks to prevent conflict markers in commits

**Outcome**: ✅ File replaced with clean version, TypeScript errors cleared

---

---

## Common Error Patterns

### API Contract Violations
- Request schema mismatch (frontend sends fields backend doesn't expect)
- Response schema mismatch (backend returns fields frontend doesn't handle)
- Type mismatches (string vs number, null vs undefined)

### Authentication/Authorization
- Token expiration handling
- Missing Authorization header
- RBAC permission denials
- Family unit isolation violations

### CORS Issues
- Missing origin in backend CORS config
- Preflight request failures
- Credentials not included

### Data Flow
- Optimistic updates failing on backend validation
- React Query cache invalidation issues
- Stale data after mutations

---

_This log will be updated as errors are encountered during implementation._
