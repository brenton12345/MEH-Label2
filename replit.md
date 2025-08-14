# KitchenLabel Pro

## Overview

KitchenLabel Pro is a commercial kitchen food safety labeling system designed for restaurants and food service operations. The application automates HACCP compliance by generating and managing food safety labels with preparation dates, storage locations, staff information, and optional weight and portion tracking. It features a React frontend with TypeScript, Express.js backend, PostgreSQL database with Drizzle ORM, and integrates with thermal printers for label production.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development/bundling
- **UI Library**: shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom kitchen-themed color variables and design system
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **API Design**: RESTful API with structured error handling and request logging middleware
- **Database ORM**: Drizzle ORM for type-safe database operations and migrations
- **Validation**: Zod schemas shared between frontend and backend for consistent data validation
- **Session Management**: PostgreSQL-based session storage with connect-pg-simple

### Database Schema
- **Food Items**: Master catalog with categories, shelf life, storage requirements, and allergen information
- **Staff**: User management with roles and active status tracking
- **Storage Locations**: Physical storage areas with temperature classifications and locked status for system locations
- **Labels**: Core entity linking food items, staff, storage locations with preparation dates, optional weight, and portion tracking
- **Print Queue**: Manages label printing workflow and status tracking

### Storage Location Management
- **Market Eatinghouse**: Locked system location that cannot be deleted or modified
- **Custom Location**: One additional fillable location option for user customization
- **Deletion Protection**: Locked locations are protected from deletion via API restrictions

### Key Design Patterns
- **Shared Schema**: Common TypeScript types and Zod schemas in `/shared` directory for consistency
- **Denormalized Data**: Strategic duplication of frequently accessed data (names, etc.) for performance
- **Component Architecture**: Modular UI components with clear separation of concerns
- **Error Boundaries**: Comprehensive error handling at both API and UI levels
- **Responsive Design**: Mobile-first approach with progressive enhancement

## External Dependencies

### Database
- **Neon Database**: PostgreSQL cloud provider for production database hosting
- **Drizzle Kit**: Database migration and schema management tooling

### UI Components
- **Radix UI**: Comprehensive primitive component library for accessible UI elements
- **Lucide React**: Icon library providing consistent iconography throughout the application
- **Embla Carousel**: Carousel component for enhanced user interface interactions

### Development Tools
- **Vite**: Modern build tool with hot module replacement and optimized production builds
- **ESBuild**: Fast JavaScript bundler for server-side code compilation
- **TanStack Query**: Server state management with caching, background updates, and optimistic updates

### Printer Integration
- **Thermal Printer Support**: Direct integration with commercial kitchen thermal label printers
- **Label Templates**: Standardized label layouts compliant with food safety regulations

### Validation & Forms
- **Zod**: Runtime type validation ensuring data integrity across the application stack
- **React Hook Form**: Performant form library with minimal re-renders and built-in validation

The application is architected for high reliability in commercial kitchen environments, with offline-first considerations for label creation and robust error handling for critical food safety workflows.