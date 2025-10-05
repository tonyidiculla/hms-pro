# HMS Pro - System Architecture

## Overview
HMS Pro is a comprehensive veterinary management platform built with a **three-tier architecture** that ensures security, scalability, and maintainability:

1. **Client Layer**: Next.js 14 with React components
2. **API Layer**: Supabase RPC functions in public schema
3. **Data Layer**: Master data schema with mandatory RLS

## Architectural Decisions

### 1. Master Data Schema Architecture
All business tables reside in the `master_data` schema, providing:
- **Namespace Isolation**: Clear separation from system tables
- **Security Boundaries**: Controlled access through RPC functions
- **Backup Strategy**: Isolated business data for targeted backups
- **Migration Control**: Schema-level versioning and updates

### 2. RPC Function Access Pattern
The `public` schema exclusively hosts RPC functions that control access to `master_data`:
- **Compiled Performance**: Stored procedures execute faster than dynamic queries
- **Business Logic Centralization**: Rules enforced at the database level
- **Consistent Error Handling**: Standardized validation and responses
- **API Versioning**: Function-based versioning without breaking changes

### 3. Mandatory Row Level Security (RLS)
Every table has RLS enabled as a fundamental security requirement:
- **Multi-tenant Isolation**: Organizations cannot access each other's data
- **Role-based Access**: Fine-grained permissions per user role
- **Audit Compliance**: Built-in access logging and control
- **Defense in Depth**: Multiple security layers prevent data breaches

## System Hierarchy
The platform follows a hierarchical structure designed for multi-entity business models:
1. **Organizations** are the top-level entities that can operate diverse business types
2. **Entities** can be hospitals, clinics, pet stores, e-commerce stores, grooming salons, etc.
3. **Users** are assigned to organizations and entities with role-based permissions
4. **Modules** are intelligently filtered by entity type and reused across compatible businesses

## Multi-Entity Support
HMS Pro supports **14+ entity types** across different business models:
- **Healthcare**: Hospitals, clinics, pharmacies, diagnostic centers, mobile clinics
- **Retail**: Pet stores, e-commerce stores, general stores  
- **Services**: Grooming salons, boarding facilities, training centers, breeding facilities

**Key Advantage**: The same organization can operate a veterinary hospital, pet store, and grooming salon using shared modules like Finance, HR, and Purchasing while having entity-specific modules like Surgery (hospitals) or Point-of-Sale (retail).

## User Flow

### 1. Organization Registration (`OrganizationRegistration.tsx`)
- **Purpose**: Create the top-level organization account
- **Data Collected**:
  - Organization details (name, business type, registration number, tax ID)
  - Address information
  - Contact information
  - Subscription tier selection (Basic/Professional/Enterprise)
- **Platform ID**: Generated using format `O[CATEGORY][6-DIGIT-CODE]` (e.g., `OHP123abc`)
- **Default Modules**: Includes three core modules: `outpatient`, `entity_configuration`, `entity_administration`

### 2. Entity Creation (`EntityCreation.tsx`)
- **Purpose**: Create hospital/clinic entities under the organization
- **Data Collected**:
  - Entity details (name, type, license number)
  - Optional module selection (beyond the three required defaults)
  - Contact information and address
  - Operating hours configuration
- **Platform ID**: Generated using format `E[CATEGORY][6-DIGIT-CODE]` (e.g., `EHP456def`)
- **Required Modules**: Automatically includes `outpatient`, `entity_configuration`, `entity_administration`
- **Module Pricing**: Shows cost breakdown for optional premium modules only

### 3. Organization Dashboard (`OrganizationDashboard.tsx`)
- **Purpose**: Central management interface for organizations
- **Features**:
  - Overview of all entities
  - Subscribed modules management
  - Statistics and analytics
  - Entity management actions

## Key Components

### Platform ID System
Located in `/src/utils/platform-id.ts`:
- **Format**: `[TYPE][CATEGORY][6-CHAR-CODE]`
- **Types**: U=User, P=Pet, O=Organization, E=Entity, D=Device, etc.
- **Categories**: HP=Hospital, CL=Clinic, OW=Owner, DR=Doctor, etc.
- **Example**: `UDRabc123` = User, Doctor, unique code abc123

### Module System

#### Required Default Modules (No Additional Cost)
Every entity automatically includes these essential modules:
- **Outpatient**: Core appointments, billing, invoicing functionality
- **Entity Configuration**: Settings, preferences, system configuration tools
- **Entity Administration**: User management, roles, permissions, administrative functions

#### Optional Premium Modules (Subscription-based)
- **Inpatient** (₹1,999/month): Residential treatment management
- **Consulting** (₹1,499/month): SOAP notes, surgery notes, detailed consultations
- **Operation Theatre** (₹2,999/month): OT scheduling and management
- **Pharmacy** (₹1,999/month): Medication inventory and dispensing
- **Facility Management** (₹999/month): Housekeeping and maintenance
- **Purchasing** (₹1,499/month): Procurement and vendor management
- **Finance** (₹2,499/month): Advanced accounting and financial reporting
- **Rostering** (₹1,299/month): Staff scheduling and time management
- **HR** (₹1,799/month): Human resources and payroll management

### Subscription Tiers
- **Basic** (₹2,999/month): Core modules + 2 entities (any type)
- **Professional** (₹7,999/month): All modules + 10 entities (mixed types)
- **Enterprise** (Custom): Unlimited entities + custom modules + multi-business support

**Multi-Entity Flexibility**: A single organization can have a hospital (healthcare modules), pet store (retail modules), and grooming salon (service modules) all under one subscription, with shared universal modules like Finance and HR.

## Database Architecture

### Schema Structure
```
┌─────────────────────────────────────────┐
│              PUBLIC SCHEMA              │
├─────────────────────────────────────────┤
│  RPC Functions (API Layer)             │
│  • create_organisation()               │
│  • create_entity()                     │
│  • create_user()                       │
│  • get_organisation()                  │
│  • process_payment()                   │
│  • ... (50+ functions)                 │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│           MASTER_DATA SCHEMA            │
├─────────────────────────────────────────┤
│  Business Tables (with RLS)            │
│  • master_data.organisations           │
│  • master_data.entities                │
│  • master_data.users                   │
│  • master_data.pets                    │
│  • master_data.appointments            │
│  • master_data.invoices                │
│  • ... (15+ tables)                    │
└─────────────────────────────────────────┘
```

### Data Access Pattern
```javascript
// ❌ NEVER directly access tables
const { data } = await supabase
  .from('master_data.organisations')
  .select('*')

// ✅ ALWAYS use RPC functions
const { data } = await supabase.rpc('get_organisation', {
  p_platform_id: 'OORabc123'
})
```

### Security Model
```
User Request
    ↓
JWT Authentication
    ↓
RPC Function Execution (SECURITY DEFINER)
    ↓
Row Level Security Policy Check
    ↓
Data Access (if authorized)
```
  address JSONB,
  contact_info JSONB,
  operating_hours JSONB,
  enabled_modules VARCHAR[],
  settings JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

## Navigation Flow
1. **Start**: User lands on organization registration
2. **Step 1**: Complete organization registration → generates organization platform_id
3. **Step 2**: Create first entity → select modules and configure entity
4. **Step 3**: Access organization dashboard → manage entities and modules

## Integration with Supabase
- **URL**: `http://13.204.36.83`
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime for live updates
- **Storage**: Supabase Storage for file uploads
- **API**: Auto-generated REST API from Supabase

## Security Features
- Platform ID validation and generation
- Role-based access control
- Organization-level data isolation
- Module-based feature access
- Audit trails for all operations

This architecture ensures scalability, modularity, and proper multi-tenant isolation while providing a seamless user experience for veterinary practices of all sizes.