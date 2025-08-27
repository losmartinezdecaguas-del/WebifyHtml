# Overview

This is a Batman-themed computer interface application called "Batcomputer" that simulates a secure government/superhero database system. The application features a multi-level security clearance system with role-based access control, allowing different users (Batman, Robin, Oracle, Field Agents) to access different modules based on their clearance levels. The interface includes surveillance systems, criminal databases, communications, and various Batman-universe themed components with a dark, high-tech aesthetic.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: Vanilla JavaScript with modern ES6+ features and modular architecture
- **UI Design**: Custom CSS with Batman-themed dark color palette and cyberpunk aesthetics
- **Component System**: Modular JavaScript classes for different system components (AuthSystem, ModuleSystem, BatcomputerApp)
- **Icon System**: Lucide icons for modern iconography
- **Fonts**: JetBrains Mono for code/technical elements and Inter for general text
- **Responsive Design**: CSS Grid and Flexbox for adaptive layouts

## Backend Architecture (Prepared)
- **Runtime**: Node.js with Express.js framework configured for future implementation
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API structure prepared with Vite build system
- **Database Integration**: Drizzle ORM configured for PostgreSQL integration
- **Session Management**: Express sessions with PostgreSQL store configuration

## Authentication & Authorization System
- **Multi-tier Security**: Four clearance levels (Delta, Gamma, Beta, Alpha) with hierarchical access
- **Role-based Access**: Different user types (Batman, Robin, Oracle, Field Agent) with varying permissions
- **Session Management**: Local storage-based session handling with timeout functionality
- **Password Security**: Client-side password hashing utilities implemented

## Module System Architecture
- **Modular Design**: Separate modules for Overview, Surveillance, Database, and Communications
- **Dynamic Loading**: Module activation based on user clearance level
- **Event-driven**: Custom event bus system for inter-module communication
- **Access Control**: Clearance-level gating for sensitive modules

## Styling Architecture
- **CSS Custom Properties**: Comprehensive design system with Batman color palette
- **Component-based CSS**: Separate stylesheets for base styles and component-specific styles
- **Dark Theme**: Optimized for dark mode with cyan accents and high contrast
- **Animation System**: Smooth transitions and loading animations for enhanced UX

# External Dependencies

## Frontend Libraries
- **Lucide Icons**: Modern icon system for UI elements
- **Google Fonts**: JetBrains Mono and Inter font families
- **CSS Reset**: Custom CSS reset and normalization

## Development Tools (Configured)
- **Vite**: Modern build tool for development and production builds
- **TypeScript**: Type safety and modern JavaScript features
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer
- **ESBuild**: Fast JavaScript bundler for server-side code

## Backend Dependencies (Ready for Integration)
- **Express.js**: Web application framework
- **Drizzle ORM**: Type-safe database ORM for PostgreSQL
- **Neon Database**: Serverless PostgreSQL database service
- **React Query**: Server state management (configured for future React migration)
- **Zod**: Schema validation library
- **Connect-PG-Simple**: PostgreSQL session store for Express

## UI Framework (Prepared)
- **Shadcn/ui**: Modern React component library built on Radix UI
- **Radix UI**: Primitive UI components for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Class Variance Authority**: Component variant management