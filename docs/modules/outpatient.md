# Outpatient Module Documentation

## Overview
The Outpatient Module is the core module of HMS Pro, providing comprehensive appointment management, billing, invoicing, and payment collection for veterinary practices. This module is included in all subscription tiers and serves as the foundation for daily veterinary operations.

## Key Features

### 📅 Appointment Management
- Online appointment scheduling
- Appointment confirmation and reminders
- Walk-in appointment handling
- Recurring appointment setup
- Appointment status tracking
- Waiting queue management

### 💰 Billing & Invoicing
- Comprehensive billing system
- Automated invoice generation
- Multiple payment method support
- Tax calculation and compliance
- Discount and coupon management
- Payment tracking and reporting

### 🏥 Patient Check-in/Check-out
- Digital check-in process
- Waiting queue with estimated times
- Priority-based appointment handling
- Check-out with billing integration

### 📊 Reporting & Analytics
- Appointment analytics
- Revenue reporting
- Patient flow analysis
- Staff performance metrics

## Core Components

### Appointments
Every appointment in the system contains:

```typescript
interface OutpatientAppointment {
  platform_id: string           // Unique appointment ID (format: AOP123abc)
  entity_id: string             // Hospital/clinic ID
  pet_id: string                // Patient (pet) ID
  owner_id: string              // Pet owner ID
  veterinarian_id?: string      // Assigned veterinarian
  appointment_date: string      // Appointment date
  appointment_time: string      // Appointment time
  duration: number              // Duration in minutes
  type: AppointmentType         // Consultation, checkup, etc.
  status: AppointmentStatus     // Scheduled, completed, etc.
  priority: 'normal' | 'urgent' | 'emergency'
  chief_complaint?: string      // Reason for visit
  notes?: string                // Additional notes
  reminder_sent: boolean        // Reminder notification status
}
```

### Appointment Types
- **Consultation**: General veterinary consultation
- **Checkup**: Routine health examination
- **Vaccination**: Immunization appointments
- **Follow-up**: Post-treatment visits
- **Emergency**: Urgent medical attention
- **Grooming**: Pet grooming services

### Appointment Status Flow
```
Scheduled → Confirmed → Checked-in → In Progress → Completed
                    ↓
                Cancelled / No Show
```

## Billing System

### Invoice Generation
Invoices are automatically generated based on:
- Services provided during appointment
- Medications dispensed
- Additional treatments
- Diagnostic tests performed

### Billing Items
```typescript
interface BillingItem {
  item_id: string
  description: string
  category: 'consultation' | 'treatment' | 'medication' | 'diagnostic'
  quantity: number
  unit_price: number
  total_price: number
  tax_applicable: boolean
  discount_percentage?: number
}
```

### Payment Methods
- **Cash**: Direct cash payments
- **Credit/Debit Card**: Electronic card payments
- **Bank Transfer**: Direct bank transfers
- **Digital Wallet**: UPI, PayTM, etc.
- **Check**: Traditional check payments

### Tax Management
- Configurable tax rates per entity
- GST compliance for Indian regulations
- Tax exemption handling
- Detailed tax reports

## User Interface

### Appointment Scheduling
1. **Calendar View**: Monthly/weekly calendar display
2. **Time Slot Management**: Available time slot visualization
3. **Drag & Drop**: Easy appointment rescheduling
4. **Conflict Detection**: Automatic scheduling conflict alerts

### Patient Check-in
1. **QR Code Check-in**: Mobile-friendly check-in process
2. **Queue Display**: Real-time waiting queue status
3. **Estimated Wait Time**: Dynamic wait time calculation
4. **Priority Queue**: Emergency and urgent cases prioritization

### Billing Interface
1. **Service Selection**: Quick service and medication selection
2. **Price Calculator**: Real-time total calculation
3. **Payment Processing**: Multiple payment method support
4. **Receipt Generation**: Instant receipt printing/emailing

## Workflow Examples

### Standard Appointment Workflow
```mermaid
graph LR
    A[Pet Owner Books] --> B[Appointment Confirmed]
    B --> C[Reminder Sent]
    C --> D[Patient Checks In]
    D --> E[Waiting Queue]
    E --> F[Consultation]
    F --> G[Services Provided]
    G --> H[Billing Generated]
    H --> I[Payment Collected]
    I --> J[Appointment Completed]
```

### Emergency Appointment Workflow
```mermaid
graph LR
    A[Emergency Call] --> B[Immediate Slot]
    B --> C[Priority Check-in]
    C --> D[Urgent Care]
    D --> E[Treatment]
    E --> F[Billing]
    F --> G[Follow-up Scheduled]
```

## Integration Points

### With Other Modules
- **Consulting Module**: Clinical notes and treatment records
- **Pharmacy Module**: Medication dispensing and inventory
- **Inpatient Module**: Admission conversion
- **Finance Module**: Revenue and accounting integration

### External Integrations
- **SMS Gateway**: Appointment reminders
- **Email Service**: Confirmation and receipts
- **Payment Gateway**: Online payment processing
- **Calendar Systems**: Staff calendar integration

## Configuration Options

### Entity-Level Settings
```typescript
interface OutpatientSettings {
  appointment_duration: number        // Default appointment length
  max_appointments_per_day: number   // Daily appointment limit
  advance_booking_days: number       // How far ahead to allow booking
  cancellation_policy: string        // Cancellation terms
  reminder_hours: number[]           // When to send reminders [24, 2]
  payment_terms: string              // Payment policy
  emergency_slots: number            // Reserved emergency slots
}
```

### Appointment Types Configuration
Customize appointment types with:
- Duration settings
- Pricing templates
- Required information fields
- Color coding for calendar display

### Staff Scheduling
- Veterinarian availability
- Time slot configurations
- Break time management
- Holiday scheduling

## Reporting Features

### Appointment Reports
- Daily appointment summary
- Monthly booking trends
- No-show analysis
- Cancellation patterns

### Revenue Reports
- Daily revenue summary
- Service-wise revenue breakdown
- Payment method analysis
- Outstanding payments report

### Patient Flow Reports
- Average wait times
- Peak hour analysis
- Check-in/check-out efficiency
- Patient satisfaction metrics

## Mobile Features

### Pet Owner Mobile App
- Online appointment booking
- Appointment reminders
- Digital check-in
- Payment history
- Medical records access

### Staff Mobile Interface
- Appointment management
- Patient check-in processing
- Quick billing
- Schedule management

## Best Practices

### Appointment Scheduling
1. **Buffer Time**: Leave buffer time between appointments
2. **Emergency Slots**: Reserve slots for emergencies
3. **Confirmation Calls**: Confirm appointments day before
4. **Clear Policies**: Communicate cancellation policies clearly

### Billing Management
1. **Transparent Pricing**: Display all charges clearly
2. **Multiple Payment Options**: Offer various payment methods
3. **Immediate Billing**: Generate bills immediately after service
4. **Receipt Management**: Provide instant receipts

### Queue Management
1. **Realistic Wait Times**: Provide accurate wait time estimates
2. **Communication**: Keep patients informed of delays
3. **Priority System**: Handle emergencies appropriately
4. **Comfort**: Ensure comfortable waiting areas

## Troubleshooting

### Common Issues

#### Double Booking
- **Cause**: System synchronization delays
- **Solution**: Implement conflict detection
- **Prevention**: Regular system maintenance

#### Payment Processing Errors
- **Cause**: Gateway connectivity issues
- **Solution**: Multiple payment gateway setup
- **Prevention**: Regular payment system testing

#### No-Show Management
- **Cause**: Poor reminder system
- **Solution**: Multi-channel reminders (SMS, email, call)
- **Prevention**: Clear booking confirmation process

### Performance Optimization
- Database indexing on appointment dates
- Caching for frequently accessed data
- Batch processing for reports
- Regular database maintenance

## API Endpoints

### Core Endpoints
```
GET    /appointments              # List appointments
POST   /appointments              # Create appointment
GET    /appointments/{id}         # Get specific appointment
PUT    /appointments/{id}         # Update appointment
DELETE /appointments/{id}         # Cancel appointment

GET    /invoices                  # List invoices  
POST   /invoices                  # Create invoice
GET    /invoices/{id}             # Get specific invoice
PUT    /invoices/{id}             # Update invoice

GET    /payments                  # List payments
POST   /payments                  # Record payment
GET    /payments/{id}             # Get payment details
```

### Query Examples
```javascript
// Get today's appointments for entity
GET /appointments?entity_id=eq.EHP123abc&appointment_date=eq.2025-10-05

// Get unpaid invoices
GET /invoices?status=neq.paid&due_date=lt.2025-10-05

// Get payments for specific period
GET /payments?payment_date=gte.2025-10-01&payment_date=lte.2025-10-31
```

## Support and Training

### Training Materials
- Video tutorials for each feature
- Step-by-step user guides
- Best practices documentation
- Common workflow examples

### Support Channels
- In-app help and tooltips
- Knowledge base articles
- Email support for technical issues
- Phone support for urgent matters

### Advanced Features (Coming Soon)
- AI-powered appointment scheduling
- Predictive analytics for no-shows
- Automated follow-up scheduling
- Integration with telemedicine platforms

---

**Next Steps**: Once comfortable with the Outpatient Module, consider adding the [Consulting Module](./consulting.md) for comprehensive medical record management.