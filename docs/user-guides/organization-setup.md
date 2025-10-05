# Organization Setup Guide

This guide walks you through setting up your organization and creating your first hospital entity in HMS Pro.

## Overview

HMS Pro follows a hierarchical structure:
1. **Organization** - Your business entity that subscribes to modules
2. **Entities** - Individual hospitals/clinics under your organization
3. **Users** - Staff members and pet owners with specific roles

## Step 1: Organization Registration

### Access the Registration Page
1. Navigate to the HMS Pro application
2. You'll be automatically directed to the organization registration form

### Fill in Organization Details

#### Basic Information
- **Organization Name**: Your business name (e.g., "ABC Veterinary Services")
- **Business Type**: Select from:
  - Veterinary Clinic
  - Animal Hospital
  - Veterinary Chain
  - Pet Care Center
  - Other
- **Registration Number**: Your business registration number (optional)
- **Tax ID/GST Number**: For billing and compliance (optional)

#### Address Information
- **Street Address**: Complete physical address
- **City**: Business location city
- **State**: State/province
- **Postal Code**: ZIP/postal code
- **Country**: Business country

#### Contact Information
- **Phone Number**: Primary business phone
- **Email Address**: Primary business email
- **Website**: Business website URL (optional)

#### Subscription Plan Selection
Choose the plan that fits your needs:

| Plan | Price | Features |
|------|-------|----------|
| **Basic** | ₹2,999/month | Outpatient Module, Up to 2 entities, Basic support |
| **Professional** | ₹7,999/month | All modules, Up to 10 entities, Priority support |
| **Enterprise** | Custom pricing | Unlimited entities, Custom integrations, 24/7 support |

### Complete Registration
1. Review all information
2. Click "Create Organization"
3. Your organization will be created with a unique Platform ID (format: `OHP123abc`)

## Step 2: Entity Creation

After organization registration, you'll be directed to create your first hospital/clinic entity.

### Entity Details
- **Entity Name**: Specific name for this location (e.g., "Main Branch Hospital")
- **Entity Type**: Select from:
  - Hospital (full-service facility)
  - Clinic (smaller practice)
  - Pharmacy (medication dispensing)
  - Pet Store (retail location)
- **License Number**: Veterinary practice license (optional)

### Module Selection
Choose which modules this entity will use:

#### Core Module (Always Included)
- **Outpatient Management**: Appointments, billing, invoicing ✅

#### Optional Modules
Select based on your needs and subscription:
- **Inpatient Care** (₹1,999/month): Residential treatment
- **Doctor Consulting** (₹1,499/month): SOAP notes, medical records
- **Operation Theatre** (₹2,999/month): Surgery scheduling
- **Pharmacy** (₹1,999/month): Medication inventory
- **Facility Management** (₹999/month): Housekeeping, maintenance
- **Purchasing** (₹1,499/month): Procurement, vendors
- **Finance** (₹2,499/month): Accounting, financial management
- **Staff Rostering** (₹1,299/month): 24/7 staff scheduling
- **Human Resources** (₹1,799/month): Staff management, performance

💡 **Note**: You can only select modules included in your organization subscription.

### Contact Information
- **Phone Number**: Entity-specific phone
- **Email Address**: Entity-specific email
- **Street Address**: Entity location (can be different from organization)
- **City & Postal Code**: Location details

### Operating Hours
Set up your business hours:
- Configure hours for each day of the week
- Mark closed days
- Set break times if applicable
- Add holiday schedules

### Complete Entity Setup
1. Review module selection and pricing
2. Verify contact information
3. Click "Create Entity"
4. Entity will be created with unique Platform ID (format: `EHP456def`)

## Step 3: Accessing Your Dashboard

After entity creation, you'll access the Organization Dashboard where you can:

### View Organization Overview
- Total entities count
- Subscribed modules
- User statistics
- Monthly revenue tracking

### Manage Entities
- View all your hospital/clinic entities
- See enabled modules for each entity
- Access entity management tools
- Create additional entities

### Module Management
- View all subscribed modules
- See which entities have each module enabled
- Upgrade subscription to access more modules

## Step 4: Next Steps

### User Management
1. **Invite Staff Members**:
   - Add veterinarians, technicians, receptionists
   - Assign appropriate roles
   - Set entity access permissions

2. **Configure User Roles**:
   - Veterinarian: Full clinical access
   - Vet Technician: Clinical support
   - Receptionist: Appointments, billing
   - Administrator: Full system access

### System Configuration
1. **Set Up Appointment Types**:
   - Consultation, Check-up, Vaccination
   - Emergency, Surgery, Follow-up
   - Custom appointment types

2. **Configure Billing**:
   - Service pricing
   - Tax rates
   - Payment methods
   - Invoice templates

3. **Module-Specific Setup**:
   - **Pharmacy**: Add medication inventory
   - **Operation Theatre**: Set up OT schedules
   - **Inpatient**: Configure rooms and beds

### Training and Onboarding
1. **Staff Training**:
   - Schedule training sessions for each module
   - Provide user guides and documentation
   - Set up practice environments

2. **Data Migration**:
   - Import existing patient records
   - Transfer appointment history
   - Set up recurring appointments

## Troubleshooting

### Common Issues

#### "Module not available" Error
- Check your subscription tier
- Verify module is included in your plan
- Contact support to upgrade subscription

#### Platform ID Validation Errors
- Platform IDs are auto-generated
- Don't manually enter Platform IDs
- Contact support if you see invalid ID errors

#### Email/Phone Validation Issues
- Ensure email format is correct
- Phone numbers should include country code
- Remove any special characters

### Getting Help

#### Documentation
- [API Documentation](../api/getting-started.md)
- [Module Guides](../modules/)
- [User Management](./user-management.md)

#### Support Channels
- **In-App Help**: Click the help icon in dashboard
- **Email Support**: support@hmspro.com
- **Documentation**: Full guides available in `/docs`
- **Community**: User community forum

#### Contact Information
- **Technical Support**: Available 9 AM - 6 PM IST
- **Emergency Support**: Available for Enterprise customers
- **Training Support**: Available for Professional and Enterprise customers

## Best Practices

### Organization Setup
- Use clear, descriptive names for organizations and entities
- Keep contact information up to date
- Choose subscription tier based on growth plans
- Plan module selection based on current and future needs

### Security
- Use strong passwords for admin accounts
- Enable two-factor authentication
- Regularly review user access permissions
- Keep backup of critical data

### Efficiency
- Start with core modules and add others gradually
- Train staff on one module at a time
- Use the dashboard analytics to monitor usage
- Regularly review and optimize workflows

---

**Need Help?** Contact our support team or check the [FAQ section](./faq.md) for common questions.