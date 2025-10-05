# HMS Pro Documentation

Welcome to the HMS Pro (Hospital Management System Pro) documentation. This comprehensive guide covers everything you need to know about the veterinary hospital management platform.

## 📚 Documentation Structure

### [Architecture](./architecture/)
- [System Architecture](./architecture/ARCHITECTURE.md) - Complete system design and organization flow
- [Database Schema](./architecture/database-schema.md) - Database design and relationships
- [API Design](./architecture/api-design.md) - REST API specifications
- [Security Model](./architecture/security.md) - Authentication and authorization

### [Modules](./modules/)
- [Default Modules](./modules/default-modules.md) - Required modules for all entities
  - Outpatient Module - Core appointments and billing
  - Entity Configuration - Settings and preferences
  - Entity Administration - User management and security
- [Premium Modules](./modules/) - Optional subscription-based modules
  - [Inpatient Module](./modules/inpatient.md) - Residential treatment management
  - [Consulting Module](./modules/consulting.md) - SOAP notes and medical records
  - [Operation Theatre](./modules/operation-theatre.md) - Surgery scheduling and management
  - [Pharmacy Module](./modules/pharmacy.md) - Medication inventory and prescriptions
  - [Additional Modules](./modules/) - Finance, HR, Rostering, etc.

### [API Documentation](./api/)
- [Getting Started](./api/getting-started.md) - API authentication and setup
- [Organizations API](./api/organizations.md) - Organization management endpoints
- [Entities API](./api/entities.md) - Hospital/clinic entity endpoints
- [Users API](./api/users.md) - User management and roles
- [Pets API](./api/pets.md) - Pet/patient management
- [Appointments API](./api/appointments.md) - Appointment scheduling

### [User Guides](./user-guides/)
- [Organization Setup](./user-guides/organization-setup.md) - Initial organization registration
- [Entity Management](./user-guides/entity-management.md) - Creating and managing entities
- [Module Configuration](./user-guides/module-configuration.md) - Enabling and configuring modules
- [User Management](./user-guides/user-management.md) - Managing staff and roles
- [Daily Operations](./user-guides/daily-operations.md) - Common workflows

### [Deployment](./deployment/)
- [Environment Setup](./deployment/environment-setup.md) - Development and production setup
- [Supabase Configuration](./deployment/supabase-setup.md) - Database setup and configuration
- [Docker Deployment](./deployment/docker.md) - Containerized deployment
- [CI/CD Pipeline](./deployment/cicd.md) - Automated deployment process

## 🚀 Quick Start

1. **For Developers**: Start with [Architecture](./architecture/ARCHITECTURE.md) and [API Documentation](./api/getting-started.md)
2. **For Users**: Begin with [Organization Setup](./user-guides/organization-setup.md)
3. **For Admins**: Check [Deployment](./deployment/environment-setup.md) and [Supabase Configuration](./deployment/supabase-setup.md)

## 🔧 Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **Authentication**: Supabase Auth with role-based access control
- **Database**: PostgreSQL with Supabase
- **Deployment**: Vercel (Frontend), Supabase (Backend)

## 📋 Platform Features

### Multi-Tenant Architecture
- Organizations can manage multiple hospital entities
- Modular subscription-based features
- Role-based access control
- Scalable for clinics of any size

### Core Modules
- **Outpatient Management** - Appointments, billing, invoicing
- **Inpatient Care** - Residential treatment with monitoring
- **Doctor Consulting** - SOAP notes, surgery notes, records
- **Operation Theatre** - Surgery scheduling and management
- **Pharmacy** - Medication inventory and prescriptions

### Platform ID System
Every entity has a unique Platform ID:
- Format: `[TYPE][CATEGORY][6-CHAR-CODE]`
- Examples: `UDRabc123` (User-Doctor), `EHPdef456` (Entity-Hospital)

## 🤝 Contributing

Please read our [Contributing Guidelines](../CONTRIBUTING.md) before submitting pull requests.

## 📄 License

This project is proprietary software. All rights reserved.

## 📧 Support

For technical support and questions:
- Documentation Issues: Create an issue in this repository
- Feature Requests: Use the feature request template
- Bug Reports: Use the bug report template

---

**Last Updated**: October 2025  
**Version**: 0.1.0