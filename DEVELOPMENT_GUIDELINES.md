# HMS Pro Development Guidelines

## ⚠️ CRITICAL RULES

### 🚫 NO MOCK DATA POLICY
**NEVER USE MOCK DATA IN ANY COMPONENT OR SERVICE**

- All data must come from real database tables
- No hardcoded test data in production code
- No mock functions or sample data generators
- Always use actual Supabase queries to fetch data
- If data doesn't exist, handle gracefully with empty states
- Use proper error handling instead of fallback mock data

### Why This Rule Exists
- Ensures production readiness
- Prevents confusion between test and real data
- Maintains data integrity
- Forces proper database design
- Ensures all features work with real data scenarios

### Violation Examples ❌
```typescript
// DON'T DO THIS
const mockUsers = { admin: {...}, manager: {...} }
const getMockRoles = () => [...]
const sampleData = [...]

// DON'T DO THIS
if (error) return mockData
```

### Correct Approach ✅
```typescript
// DO THIS INSTEAD
const { data: users, error } = await supabase.from('profiles').select('*')
if (error) {
  console.error('Database error:', error)
  return []
}
return users || []
```

## Database Integration Rules

### Always Use Real Tables
- `master_data.platform_roles` for role definitions
- `master_data.user_to_role_assignment` for user privileges
- `master_data.profiles` for user information
- `org_master` for organization data

### Platform ID Naming Conventions
**IMPORTANT**: Platform IDs use specific naming conventions based on entity type:

- **Users**: `user_platform_id` (e.g., H00000001)
- **Organizations**: `organization_platform_id` (e.g., O00000001)
- **Entities**: `entity_platform_id` (e.g., E00000001)
- **Pets**: `pet_platform_id` (e.g., P00000001)

### Custom Schema Access
The `master_data` schema is custom and NOT directly exposed via standard Supabase client calls.

#### ❌ Don't Do This:
```typescript
// This will fail - custom schemas not exposed
const { data } = await supabase
  .from('master_data.profiles')
  .select('*')
```

#### ✅ Do This Instead:
```typescript
// Method 1: Use RPC functions for custom schema access
const { data } = await supabase
  .rpc('get_user_by_platform_id', { platform_id_param: 'H00000001' })

// Method 2: Access via exposed views/functions
const { data } = await supabase
  .from('profiles') // If exposed as view
  .select('*')
  .eq('user_platform_id', 'H00000001')
```

### Database Setup Requirements
Before the application can work properly, ensure these SQL scripts are executed:
1. `database/profiles_table.sql` - Creates user profiles and schema
2. `database/seed_roles.sql` - Creates platform roles and permissions

### Error Handling
- Log errors to console for debugging
- Return empty arrays/objects for missing data
- Show user-friendly error messages
- Never fallback to mock data

### Development Testing
- Use real database with test data inserted via SQL
- Create seed scripts for development databases
- Use actual API endpoints for all functionality
- Test with real data scenarios including edge cases

## Code Review Checklist
- [ ] No mock data or sample data
- [ ] All data from Supabase queries
- [ ] Proper error handling
- [ ] Real database table references
- [ ] No hardcoded fallback data

---

**Remember: If it's not in the database, it shouldn't be in the app!**