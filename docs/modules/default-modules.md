# Default Entity Modules

Every entity in HMS Pro automatically includes three essential modules that provide core functionality for entity operations.

## 1. Outpatient Module

### Core Features
- **Appointment Scheduling**: Book, reschedule, and cancel appointments
- **Patient Registration**: Register pets and owners
- **Basic Billing**: Generate invoices and process payments
- **Consultation Records**: Basic consultation notes and treatment records
- **Prescription Management**: Issue and track prescriptions

### User Interface Components
- Appointment calendar view
- Patient search and registration forms
- Basic billing and invoice generation
- Simple consultation note templates

### Database Tables Used
- `master_data.appointments`
- `master_data.pets`
- `master_data.users` (pet owners)
- `master_data.invoices`
- `master_data.payments`
- `master_data.consultation_records`

## 2. Entity Configuration Module

### Core Features
- **System Settings**: Configure entity-specific settings and preferences
- **Operating Hours**: Set and manage business hours and holidays
- **Service Categories**: Define consultation types, procedures, and services
- **Pricing Management**: Set prices for different services and procedures
- **Notification Settings**: Configure email, SMS, and system notifications
- **Integration Settings**: API keys, third-party service configurations

### Configuration Categories

#### General Settings
```json
{
  "entity_name": "Happy Paws Clinic",
  "license_number": "VET-2025-001",
  "tax_id": "GST123456789",
  "currency": "INR",
  "timezone": "Asia/Kolkata",
  "language": "en-US"
}
```

#### Operating Hours
```json
{
  "monday": { "open": "08:00", "close": "18:00", "breaks": [{"start": "13:00", "end": "14:00"}] },
  "tuesday": { "open": "08:00", "close": "18:00", "breaks": [{"start": "13:00", "end": "14:00"}] },
  "wednesday": { "open": "08:00", "close": "18:00", "breaks": [{"start": "13:00", "end": "14:00"}] },
  "thursday": { "open": "08:00", "close": "18:00", "breaks": [{"start": "13:00", "end": "14:00"}] },
  "friday": { "open": "08:00", "close": "18:00", "breaks": [{"start": "13:00", "end": "14:00"}] },
  "saturday": { "open": "09:00", "close": "15:00" },
  "sunday": { "closed": true },
  "holidays": ["2025-01-26", "2025-08-15", "2025-10-02"]
}
```

#### Service Pricing
```json
{
  "consultation": {
    "general": { "price": 500, "duration": 30 },
    "specialist": { "price": 800, "duration": 45 },
    "emergency": { "price": 1200, "duration": 60 }
  },
  "procedures": {
    "vaccination": { "price": 200, "duration": 15 },
    "health_checkup": { "price": 300, "duration": 30 },
    "surgery_minor": { "price": 5000, "duration": 120 }
  }
}
```

#### Notification Preferences
```json
{
  "appointment_reminders": {
    "enabled": true,
    "methods": ["sms", "email"],
    "timing": [24, 2] // hours before appointment
  },
  "payment_reminders": {
    "enabled": true,
    "methods": ["email"],
    "overdue_days": [7, 14, 30]
  },
  "system_notifications": {
    "low_inventory": true,
    "staff_scheduling": true,
    "backup_status": true
  }
}
```

### User Interface Components
- Settings dashboard with tabbed navigation
- Operating hours configuration with visual calendar
- Service and pricing management tables
- Notification preference toggles and forms
- Theme and branding customization tools

## 3. Entity Administration Module

### Core Features
- **User Management**: Add, edit, and deactivate staff accounts
- **Role Management**: Define and assign roles with specific permissions
- **Access Control**: Control module access and feature permissions
- **Audit Logging**: Track user actions and system changes
- **Data Backup**: Configure and monitor data backup settings
- **Security Settings**: Password policies, session management

### User Role Hierarchy

#### Administrator
- Full system access
- User management capabilities
- System configuration access
- Financial data access
- Audit log access

#### Manager
- Entity-level management
- Staff scheduling
- Module configuration
- Financial reporting (read-only)
- Patient data access

#### Veterinarian
- Patient management
- Consultation records
- Prescription writing
- Appointment management
- Medical records access

#### Staff
- Appointment scheduling
- Patient registration
- Basic billing operations
- Limited patient data access

#### Receptionist
- Appointment booking
- Patient check-in/check-out
- Basic contact management
- Payment collection

### Permission Matrix

| Feature | Admin | Manager | Veterinarian | Staff | Receptionist |
|---------|-------|---------|--------------|-------|--------------|
| User Management | ✅ | ✅ | ❌ | ❌ | ❌ |
| System Settings | ✅ | ✅ | ❌ | ❌ | ❌ |
| Financial Data | ✅ | 👁️ | ❌ | ❌ | ❌ |
| Patient Records | ✅ | ✅ | ✅ | 👁️ | 👁️ |
| Appointments | ✅ | ✅ | ✅ | ✅ | ✅ |
| Prescriptions | ✅ | ✅ | ✅ | ❌ | ❌ |
| Billing | ✅ | ✅ | ✅ | ✅ | ✅ |
| Reports | ✅ | ✅ | 👁️ | ❌ | ❌ |

*✅ = Full Access, 👁️ = Read Only, ❌ = No Access*

### Administration Features

#### User Account Management
- Create new staff accounts with email invitations
- Assign multiple roles to users
- Set entity-specific permissions
- Manage account activation/deactivation
- Reset passwords and manage 2FA

#### Audit Trail
```json
{
  "timestamp": "2025-10-05T14:30:00Z",
  "user_id": "USTabc123",
  "action": "UPDATE_PATIENT_RECORD",
  "entity_id": "ECLdef456",
  "resource": "pets/PPTghi789",
  "changes": {
    "weight": { "from": "5.2", "to": "5.5" },
    "last_visit": { "from": "2025-09-15", "to": "2025-10-05" }
  },
  "ip_address": "192.168.1.100",
  "user_agent": "Mozilla/5.0..."
}
```

#### Security Policies
- Password complexity requirements
- Session timeout configuration
- Login attempt limits
- IP address restrictions
- Two-factor authentication enforcement

### Database Integration

The administration module uses dedicated tables for user management:

```sql
-- User roles and permissions
CREATE TABLE master_data.user_roles (
  user_id VARCHAR(9) REFERENCES master_data.users(platform_id),
  entity_id VARCHAR(9) REFERENCES master_data.entities(platform_id),
  roles TEXT[] NOT NULL,
  permissions JSONB DEFAULT '{}',
  granted_by VARCHAR(9) REFERENCES master_data.users(platform_id),
  granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit log
CREATE TABLE master_data.audit_log (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(9) REFERENCES master_data.users(platform_id),
  entity_id VARCHAR(9) REFERENCES master_data.entities(platform_id),
  action VARCHAR(50) NOT NULL,
  resource_type VARCHAR(50),
  resource_id VARCHAR(9),
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Module Integration

These three modules work together to provide a complete foundation:

1. **Outpatient** provides the core business functionality
2. **Entity Configuration** allows customization for each entity's needs
3. **Entity Administration** ensures proper governance and security

### Data Flow Example

```
Patient books appointment
          ↓
Entity Configuration validates operating hours
          ↓
Outpatient module creates appointment record
          ↓
Entity Administration logs the action
          ↓
Notification sent based on Configuration settings
```

## RPC Functions for Module Management

### get_entity_modules
Returns all modules (required + optional) for an entity:

```javascript
const { data, error } = await supabase.rpc('get_entity_modules', {
  p_entity_id: 'ECLdef456'
})

// Returns:
// {
//   required_modules: ['outpatient', 'entity_configuration', 'entity_administration'],
//   optional_modules: ['pharmacy', 'inpatient'],
//   available_modules: ['consulting', 'operation_theatre', 'finance']
// }
```

### update_entity_configuration
Updates entity-specific settings:

```javascript
const { data, error } = await supabase.rpc('update_entity_configuration', {
  p_entity_id: 'ECLdef456',
  p_settings: {
    operating_hours: { /* updated hours */ },
    pricing: { /* updated pricing */ },
    notifications: { /* notification preferences */ }
  }
})
```

### create_user_role
Assigns roles to users within an entity:

```javascript
const { data, error } = await supabase.rpc('create_user_role', {
  p_user_id: 'USTabc123',
  p_entity_id: 'ECLdef456',
  p_roles: ['veterinarian', 'manager'],
  p_permissions: {
    can_modify_pricing: false,
    can_access_financial_reports: true
  }
})
```

## Implementation Notes

1. **Required Installation**: These modules cannot be disabled or removed
2. **No Additional Cost**: Included in all subscription tiers
3. **Automatic Updates**: Core functionality updates automatically
4. **Customizable**: Settings and configurations are entity-specific
5. **Scalable**: Designed to handle growth from single-vet clinics to large hospitals

This foundation ensures every entity has the essential tools needed for professional veterinary practice management while maintaining security and proper governance.