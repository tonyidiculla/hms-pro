# Project Structure

This document provides an overview of the HMS Pro project structure and organization.

## Repository Structure

```
hms-pro/
├── README.md                 # Project overview and quick start
├── package.json             # Node.js dependencies and scripts
├── next.config.js           # Next.js configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
├── .env.example            # Environment variables example
├── .gitignore              # Git ignore patterns
├── .eslintrc.json          # ESLint configuration
├── .prettierrc             # Prettier configuration
├── postcss.config.js       # PostCSS configuration
│
├── src/                    # Source code
│   ├── app/               # Next.js 13+ app directory
│   │   ├── layout.tsx     # Root layout component
│   │   ├── page.tsx       # Home page
│   │   └── globals.css    # Global styles
│   │
│   ├── components/        # Reusable UI components
│   │   ├── AppRouter.tsx              # Main application router
│   │   ├── OrganizationRegistration.tsx  # Organization signup
│   │   ├── EntityCreation.tsx         # Hospital/clinic creation
│   │   └── OrganizationDashboard.tsx  # Main dashboard
│   │
│   ├── modules/          # Feature modules
│   │   ├── outpatient/   # Core outpatient management
│   │   ├── inpatient/    # Inpatient care
│   │   ├── consulting/   # Doctor consulting
│   │   ├── operation-theatre/  # Surgery management
│   │   ├── pharmacy/     # Medication management
│   │   ├── facility-management/  # Housekeeping
│   │   ├── purchasing/   # Procurement
│   │   ├── finance/      # Accounting
│   │   ├── rostering/    # Staff scheduling
│   │   └── hr/          # Human resources
│   │
│   ├── types/           # TypeScript type definitions
│   │   ├── index.ts     # Core types (Organization, Entity, User, Pet)
│   │   ├── supabase.ts  # Supabase-generated types
│   │   └── modules/     # Module-specific types
│   │       ├── outpatient.ts
│   │       ├── inpatient.ts
│   │       ├── consulting.ts
│   │       └── ...
│   │
│   ├── lib/             # Utilities and configurations
│   │   └── supabase.ts  # Supabase client configuration
│   │
│   ├── hooks/           # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useOrganization.ts
│   │   └── useEntity.ts
│   │
│   └── utils/           # Utility functions
│       └── platform-id.ts  # Platform ID generation
│
├── public/              # Static assets
│   ├── images/
│   ├── icons/
│   └── favicon.ico
│
├── docs/                # Comprehensive documentation
│   ├── README.md        # Documentation overview
│   ├── architecture/    # System architecture docs
│   │   ├── ARCHITECTURE.md      # System design overview
│   │   ├── database-schema.md   # Database structure
│   │   ├── api-design.md        # API specifications
│   │   └── security.md          # Security model
│   │
│   ├── modules/         # Module-specific documentation
│   │   ├── outpatient.md
│   │   ├── inpatient.md
│   │   ├── consulting.md
│   │   └── ...
│   │
│   ├── api/            # API documentation
│   │   ├── getting-started.md
│   │   ├── organizations.md
│   │   ├── entities.md
│   │   └── ...
│   │
│   ├── user-guides/    # User documentation
│   │   ├── organization-setup.md
│   │   ├── entity-management.md
│   │   └── module-configuration.md
│   │
│   └── deployment/     # Deployment guides
│       ├── environment-setup.md
│       ├── supabase-setup.md
│       └── docker.md
│
├── scripts/            # Build and deployment scripts
│   ├── setup.sh       # Initial setup script
│   ├── deploy.sh      # Deployment script
│   └── backup.sh      # Backup script
│
├── tests/              # Test files
│   ├── __mocks__/
│   ├── components/
│   ├── utils/
│   └── setup.ts
│
└── config/             # Configuration files
    ├── database.sql   # Database schema
    ├── nginx.conf     # Nginx configuration
    └── docker-compose.yml
```

## Key Directories Explained

### `/src/app/` - Next.js App Router
- Uses Next.js 13+ App Router architecture
- `layout.tsx`: Root layout with global providers
- `page.tsx`: Main entry point that renders AppRouter
- `globals.css`: Global styles with Tailwind CSS

### `/src/components/` - UI Components
- **AppRouter.tsx**: Manages navigation flow between registration, entity creation, and dashboard
- **OrganizationRegistration.tsx**: Multi-step organization signup form
- **EntityCreation.tsx**: Hospital/clinic creation with module selection
- **OrganizationDashboard.tsx**: Main dashboard with entity and module management

### `/src/modules/` - Feature Modules
Each module contains:
- Components specific to that module
- Types and interfaces
- Business logic and utilities
- Module-specific hooks

**Core Modules:**
- `outpatient/`: Appointments, billing, payment collection
- `inpatient/`: Residential treatment management
- `consulting/`: SOAP notes, medical records
- `operation-theatre/`: Surgery scheduling
- `pharmacy/`: Medication inventory

**Additional Modules:**
- `facility-management/`: Housekeeping, maintenance
- `purchasing/`: Procurement, vendor management
- `finance/`: Accounting, financial reporting
- `rostering/`: Staff scheduling
- `hr/`: Human resources management

### `/src/types/` - Type Definitions
- **index.ts**: Core platform types (Organization, Entity, User, Pet)
- **supabase.ts**: Auto-generated Supabase database types
- **modules/**: Module-specific type definitions

### `/src/lib/` - Core Libraries
- **supabase.ts**: Supabase client configuration for database access

### `/src/utils/` - Utility Functions
- **platform-id.ts**: Platform ID generation and validation system

### `/docs/` - Documentation
Comprehensive documentation organized by category:
- **architecture/**: System design and technical architecture
- **modules/**: Feature-specific documentation
- **api/**: REST API documentation
- **user-guides/**: End-user guides and tutorials
- **deployment/**: Environment setup and deployment guides

### `/scripts/` - Automation Scripts
- **setup.sh**: Initial project setup and dependency installation
- **deploy.sh**: Automated deployment procedures
- **backup.sh**: Database and file backup scripts

### `/tests/` - Testing
- Unit tests for components and utilities
- Integration tests for API endpoints
- Mock data and test utilities

### `/config/` - Configuration Files
- Database schema files
- Server configuration (Nginx, Docker)
- Environment-specific configurations

## Module Architecture

Each module follows a consistent structure:

```
module-name/
├── components/          # Module-specific UI components
│   ├── ModuleList.tsx
│   ├── ModuleForm.tsx
│   └── ModuleDetails.tsx
├── hooks/              # Module-specific React hooks
│   ├── useModuleData.ts
│   └── useModuleActions.ts
├── types.ts            # Module type definitions
├── utils.ts            # Module utility functions
└── index.ts           # Module exports
```

## File Naming Conventions

### Components
- **PascalCase**: `OrganizationRegistration.tsx`
- **Descriptive**: Component purpose clear from name
- **Suffix**: `.tsx` for React components

### Utilities and Hooks
- **camelCase**: `platformId.ts`, `useAuth.ts`
- **Prefix**: Hooks start with `use`
- **Suffix**: `.ts` for TypeScript files

### Types
- **PascalCase**: `Organisation`, `Entity`, `ModulePermission`
- **Descriptive**: Clear purpose and scope
- **Interfaces**: Prefer interfaces over types for object shapes

### Files and Directories
- **kebab-case**: `platform-id.ts`, `operation-theatre/`
- **Lowercase**: Directory names
- **Descriptive**: Clear purpose from name

## Configuration Files

### Package.json Scripts
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit",
    "test": "jest",
    "test:watch": "jest --watch",
    "db:generate": "supabase gen types typescript --project-id YOUR_PROJECT_ID --schema public > src/types/supabase.ts"
  }
}
```

### Environment Files
- `.env.example`: Template with all required variables
- `.env.local`: Development environment (not committed)
- `.env.production`: Production environment (secure)

## Development Workflow

### 1. Feature Development
```bash
# Create feature branch
git checkout -b feature/new-module

# Develop feature
# - Add types in /src/types/modules/
# - Create components in /src/modules/module-name/
# - Add documentation in /docs/modules/
# - Write tests in /tests/

# Test changes
npm run test
npm run type-check
npm run lint

# Commit changes
git add .
git commit -m "feat: add new module functionality"
```

### 2. Documentation Updates
- Update relevant documentation for any changes
- Keep API documentation in sync with code changes
- Add user guides for new features
- Update architectural diagrams if needed

### 3. Testing Strategy
- Unit tests for utility functions
- Component tests for UI components
- Integration tests for API endpoints
- End-to-end tests for critical user flows

## Best Practices

### Code Organization
- Keep components small and focused
- Use TypeScript for type safety
- Follow consistent naming conventions
- Document complex business logic

### File Structure
- Group related files together
- Use index files for clean imports
- Keep module boundaries clear
- Separate concerns appropriately

### Documentation
- Keep documentation up-to-date
- Include code examples
- Document API changes
- Maintain user guides

### Version Control
- Use meaningful commit messages
- Keep commits focused and small
- Use feature branches
- Maintain clean git history

This project structure supports scalability, maintainability, and team collaboration while providing comprehensive documentation and clear separation of concerns.