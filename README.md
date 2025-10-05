# HMS Pro - Veterinary Management System

A comprehensive, modular platform designed for veterinary hospitals of all sizes. Manage everything from outpatient appointments to complex inpatient care, with integrated billing, pharmacy management, and much more.

## Features

### Required Default Modules (All Entities)
Every entity automatically includes these essential modules:
- **Outpatient Management** - Appointments, billing, invoicing, payment collection
- **Entity Configuration** - Settings, operating hours, pricing, notifications
- **Entity Administration** - User management, roles, audit logging, security

### Premium Optional Modules (Subscription-based)
- **Inpatient Care** - Residential treatment with detailed monitoring
- **Doctor Consulting** - SOAP notes, surgery notes, vaccinations, discharge summaries
- **Operation Theatre** - OT management and surgery scheduling
- **Pharmacy** - Medication inventory and prescription management
- **Facility Management** - Housekeeping and facility maintenance  
- **Purchasing** - Procurement and vendor management
- **Finance** - Advanced accounting and financial management
- **Staff Rostering** - 24x7 staff assignment and scheduling
- **Human Resources** - Staffing, performance management, and learning

## Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Backend**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS
- **Authentication**: Supabase Auth
- **Database**: PostgreSQL with Supabase
- **Real-time Updates**: Supabase Realtime

## Getting Started

### Quick Setup
Run our automated setup script:
```bash
./scripts/setup.sh
```

This script will:
- Check prerequisites (Node.js 18+, npm 8+)
- Install dependencies
- Set up environment files
- Create necessary directories
- Build the project

### Database Setup

1. **Create RPC Functions**: Go to your Supabase SQL Editor and run:
   ```sql
   -- Copy contents from database/rpc-functions/master-data-complete.sql
   ```

2. **Test Database Connection**:
   ```bash
   node database/queries/master-query-tool.js health
   ```

3. **Query Users**:
   ```bash
   # Find specific user
   node database/queries/master-query-tool.js user H00000001
   
   # Browse available users
   node database/queries/master-query-tool.js sample-users 10
   ```

### Manual Setup

#### Prerequisites
- Node.js 18+ 
- npm 8+
- Access to Supabase instance

#### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd hms-pro
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Update `.env.local` with your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=http://13.204.36.83
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Additional Setup
For comprehensive setup including database configuration, see:
- [Environment Setup Guide](./docs/deployment/environment-setup.md)
- [Supabase Configuration](./docs/deployment/supabase-setup.md)

## Architecture

### Multi-Tenant Design
- **Organizations** can manage multiple hospital entities
- **Modular subscription-based** features
- **Role-based access control** for different user types
- **Scalable** for clinics of any size

### Platform ID System
HMS Pro uses a unique platform ID system for all entities:

| Entity | Format | Example | Usage |
|--------|---------|---------|-------|
| Users | `user_platform_id` | H00000001 | Staff, veterinarians, admins |
| Organizations | `organization_platform_id` | O00000001 | Veterinary practice groups |
| Entities | `entity_platform_id` | E00000001 | Individual hospitals/clinics |
| Pets | `pet_platform_id` | P00000001 | Patient animals |

### Database Architecture
- **Custom Schema**: All business data stored in `master_data` schema
- **RPC Functions**: Database access through secure stored procedures
- **Row Level Security**: Multi-tenant data isolation
- **No Direct Schema Access**: Frontend uses RPC functions exclusively
Every entity in the system has a unique Platform ID with the format:
- 1 character type (U=User, P=Pet, O=Organisation, E=Entity, etc.)
- 2 character category (OW=Owner, DR=Doctor, HP=Hospital, etc.)
- 6 character alphanumeric code

Example: `UOWa1b2c3` (User, Owner, unique code)

## User Roles

- **super_admin** - Platform super administrator
- **org_admin** - Organisation administrator
- **entity_admin** - Hospital/clinic administrator
- **veterinarian** - Doctor/vet
- **vet_technician** - Veterinary technician
- **nurse** - Veterinary nurse
- **receptionist** - Front desk staff
- **pharmacist** - Pharmacy staff
- **pet_owner** - Pet owner/customer

## Database Schema

The application uses Supabase (PostgreSQL) with the following main entities:
- Users (with multiple roles)
- Organisations
- Entities (Hospitals/Clinics)
- Pets (Patients)
- Appointments
- Medical Records
- Invoices and Payments

## Documentation

Comprehensive documentation is available in the `/docs` directory:

- **[Complete Documentation](./docs/README.md)** - Full documentation index
- **[Project Structure](./PROJECT_STRUCTURE.md)** - Detailed codebase organization
- **[API Documentation](./docs/api/getting-started.md)** - REST API reference
- **[User Guides](./docs/user-guides/organization-setup.md)** - Step-by-step tutorials
- **[Architecture](./docs/architecture/ARCHITECTURE.md)** - System design overview
- **[Deployment](./docs/deployment/environment-setup.md)** - Setup and deployment guides

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler
- `npm test` - Run tests
- `npm db:generate` - Generate Supabase types

### Project Structure

```
hms-pro/
├── src/                 # Source code
│   ├── app/            # Next.js 13+ app directory
│   ├── components/     # Reusable UI components
│   ├── modules/        # Feature modules (outpatient, inpatient, etc.)
│   ├── types/          # TypeScript type definitions
│   ├── lib/            # Core libraries and configurations
│   └── utils/          # Utility functions
├── docs/               # Comprehensive documentation
├── scripts/            # Setup and deployment scripts
├── tests/              # Test files
└── config/             # Configuration files
```

For detailed structure information, see [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md).

## Contributing

We welcome contributions! Please see our [Contributing Guidelines](./CONTRIBUTING.md) for details on:
- Code of conduct
- Development process
- Coding standards
- Testing requirements
- Pull request process

Quick start for contributors:
1. Fork the repository
2. Run `./scripts/setup.sh` to set up your environment
3. Create a feature branch
4. Make your changes and add tests
5. Submit a pull request

## Support

### Documentation
- [Full Documentation](./docs/README.md)
- [User Guides](./docs/user-guides/)
- [API Reference](./docs/api/)
- [Troubleshooting](./docs/deployment/environment-setup.md#troubleshooting)

### Community
- GitHub Issues: Bug reports and feature requests
- Discussions: Questions and community support
- Documentation: Comprehensive guides and tutorials

### Contact
- Technical Issues: Create a GitHub issue
- Security Issues: security@hmspro.com
- General Questions: Use GitHub discussions

## License

This project is proprietary software. All rights reserved.

---

**HMS Pro** - Empowering veterinary practices with modern technology 🐾