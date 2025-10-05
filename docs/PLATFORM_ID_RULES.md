# Platform ID Rules and Constraints

## Immutability Rule

**CRITICAL: Platform IDs are IMMUTABLE once created.**

Once a platform ID is assigned to any entity (organization, user, entity, pet, etc.), it must NEVER be changed. Platform IDs serve as permanent identifiers that may be:
- Referenced in external systems
- Used in API integrations
- Printed on physical materials (ID cards, tags, etc.)
- Used in audit logs and historical records

## Platform ID Format

Platform IDs follow the pattern defined in the `platform_id_types` table:

```
[TYPE_CODE][CATEGORY_CODE][6-CHAR-RANDOM]
```

### Examples by Entity Type

| Entity | Type Code | Category Code | Example | Description |
|--------|-----------|---------------|---------|-------------|
| Organization/Company | C | 00 | C00WRBBFJ | Company - default category |
| Hospital Entity | E | 01 | E01XYZ123 | Hospital entity |
| E-Store Entity | E | 02 | E02ABC456 | E-commerce store entity |
| Retail Store Entity | E | 03 | E03DEF789 | Physical retail store |
| User (Human) | H | 00 | H00GHI012 | Platform user |
| Pet (Canine) | A | 01 | A01JKL345 | Dog/canine |
| Pet (Feline) | A | 02 | A02MNO678 | Cat/feline |
| Device | D | 01-04 | D01PQR901 | Pet tracking device |

## Generation Rules

1. **Automatic Generation**: Platform IDs are generated automatically by the database during record creation
2. **Uniqueness**: Each platform ID must be globally unique across all entity types
3. **Random Component**: The 6-character random code uses alphanumeric characters (A-Z, 0-9)
4. **Type-Category Lookup**: Valid type and category codes are defined in `platform_id_types` table
5. **Active Types Only**: Only active (`is_active = true`) type-category combinations can be used

## Database Implementation

### During Creation
Platform IDs should be generated during the `_create` RPC function calls:
- `org_master_create` - generates `organization_platform_id`
- `hospital_master_create` - generates `entity_platform_id`
- `profiles_create` - generates `user_platform_id`
- etc.

### Update Restrictions
Update functions (`_update` RPC calls) should NOT allow modification of platform ID fields:
- The `organization_platform_id` field should be excluded from updateable fields
- Any attempt to update platform IDs should be rejected or ignored

## Migration Handling

If legacy records exist without platform IDs:
1. Generate platform IDs using the correct type-category combination
2. Update records ONCE using a migration script
3. Document the migration with before/after IDs
4. Mark records as migrated to prevent re-processing

## Current Organization Platform IDs

As of October 2025:
- **FD Tech**: `C00WRBBFJ`
- **Fusionduo Technologies LLP**: `C00OTMNRU`
- **Test Org 2**: `C00ZXQQT6`
- **Fusionduo Technologies LLP** (second): `C005TCZLY`

These IDs are now permanent and must never be changed.

## Enforcement

### Application Layer
- UI should not provide any mechanism to edit platform IDs
- API endpoints should reject any updates to platform ID fields
- Admin interfaces should display platform IDs as read-only

### Database Layer
- Consider adding database triggers to prevent platform ID updates
- RPC update functions should ignore platform ID parameters
- Add constraints to ensure platform IDs are set on creation

### Code Review
- Any code that attempts to modify platform IDs should be flagged in code review
- Migration scripts that update platform IDs require special approval and documentation
