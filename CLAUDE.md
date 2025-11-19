# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ReserveMe is a full-stack hardware reservation web application built with:
- **Frontend**: React + TypeScript (Vite) with TailwindCSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT-based with bcrypt password hashing
- **Notifications**: Nodemailer for email notifications

The application allows users to browse available hardware, create reservations with conflict detection, and manage their bookings. Administrators can manage hardware inventory and view all reservations.

## Development Commands

### Initial Setup
```bash
# Install dependencies for all workspaces
npm install

# Set up environment variables
cp server/.env.example server/.env
# Edit server/.env and configure:
# - JWT_SECRET (use a strong random string)
# - DATABASE_URL (default: "file:./dev.db")
# - SMTP settings (optional, for email notifications)

# Initialize and migrate database
npm run db:migrate -w server

# Generate Prisma client
npm run db:generate -w server
```

### Development
```bash
# Run both client and server in development mode
npm run dev

# Run client only (port 5173)
npm run dev:client

# Run server only (port 3000)
npm run dev:server

# Open Prisma Studio (database GUI)
npm run db:studio
```

### Building
```bash
# Build both client and server for production
npm run build

# Build client only
npm run build:client

# Build server only
npm run build:server
```

### Database Operations
```bash
# Create a new migration
npm run db:migrate -w server

# Push schema changes without migration
npm run db:push -w server

# Generate Prisma client after schema changes
npm run db:generate -w server

# Open Prisma Studio
npm run db:studio -w server
```

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f reserveme

# Stop
docker-compose down

# Build Docker image manually
docker build -t reserveme .

# Run container
docker run -d -p 3000:3000 -e JWT_SECRET=your-secret -v reserveme-data:/app/server/data reserveme
```

See [docs/DOCKER.md](./docs/DOCKER.md) for comprehensive Docker deployment documentation.

## Architecture

### Monorepo Structure
The project is organized as a npm workspace monorepo:
- `/client` - React frontend application
- `/server` - Express backend API
- `/shared` - Shared TypeScript types and interfaces

### Data Flow
1. **Authentication**: User registers/logs in → Backend validates → Returns JWT token → Frontend stores token in localStorage and Zustand store
2. **Hardware Browsing**: Frontend fetches hardware list → Backend queries Prisma → Returns hardware with current status
3. **Reservations**: User creates reservation → Backend checks for conflicts → Validates dates → Creates reservation → Sends email confirmation → Returns reservation data

### Key Patterns

#### Backend (server/)
- **Route Structure**: Routes defined in `/server/src/routes/` (auth.ts, hardware.ts, reservations.ts)
- **Authentication Middleware**: JWT verification in `/server/src/middleware/auth.ts` - Use `authenticate` middleware for protected routes, `requireAdmin` for admin-only routes
- **Validation**: Zod schemas validate request bodies before processing
- **Conflict Detection**: `hasConflict()` function in reservations.ts checks for overlapping date ranges using OR queries
- **Database Access**: Prisma Client instance created per route file - Consider refactoring to singleton if performance issues arise

#### Frontend (client/)
- **State Management**: Zustand for auth state (persisted to localStorage), React Query for server state
- **API Client**: Centralized axios instance in `/client/src/lib/api.ts` with automatic token injection via interceptor
- **Routing**: React Router with route guards (PrivateRoute, AdminRoute) that check auth state
- **UI Structure**: Pages in `/client/src/pages/`, shared components in `/client/src/components/`
- **Date Handling**: date-fns for formatting - Always parse dates from API responses as they come as strings

#### Shared Types (shared/)
- All data models defined as TypeScript interfaces
- API request/response types ensure type safety across client-server boundary
- Import from `@reserveme/shared` in both client and server

### Database Schema

**Users Table**:
- `id`, `email` (unique), `password` (hashed), `name`, `role` (admin/user)
- Relations: One-to-many with Reservations

**Hardware Table**:
- `id`, `name`, `description`, `category`, `status` (available/reserved/maintenance), `imageUrl` (optional)
- Relations: One-to-many with Reservations

**Reservations Table**:
- `id`, `userId` (FK), `hardwareId` (FK), `startDate`, `endDate`, `status` (pending/confirmed/cancelled/completed), `notes` (optional)
- Relations: Many-to-one with Users and Hardware
- Indexes: userId, hardwareId, [startDate, endDate] for efficient conflict checking

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - Authenticate and receive JWT token

#### Hardware
- `GET /api/hardware` - List all hardware (public, supports ?category and ?status filters)
- `GET /api/hardware/:id` - Get hardware details with active reservations
- `POST /api/hardware` - Create hardware (admin only)
- `PUT /api/hardware/:id` - Update hardware (admin only)
- `DELETE /api/hardware/:id` - Delete hardware (admin only, cascades to reservations)

#### Reservations
- `GET /api/reservations` - List reservations (users see only their own unless admin, supports ?userId, ?hardwareId, ?status filters)
- `GET /api/reservations/:id` - Get reservation details (own reservations only unless admin)
- `POST /api/reservations` - Create reservation (validates dates, checks conflicts, sends email)
- `PUT /api/reservations/:id` - Update reservation (own reservations only unless admin, re-validates conflicts if dates change)
- `DELETE /api/reservations/:id` - Cancel reservation (sets status to 'cancelled')

### Security Considerations

- Passwords hashed with bcrypt (salt rounds: 10)
- JWT tokens expire after 7 days
- User authorization enforced on backend - users can only access/modify their own reservations unless admin
- SQL injection prevented by Prisma's parameterized queries
- CORS enabled for development - configure allowed origins for production in server/src/index.ts
- Input validation with Zod schemas on all POST/PUT endpoints

### Email Notifications

Email service in `/server/src/services/email.ts`:
- `sendReservationConfirmation()` - Sent when reservation is created
- `sendReservationReminder()` - Can be used for scheduled reminders (not currently automated)
- Gracefully handles missing SMTP configuration by logging and continuing

### Common Development Tasks

**Adding a new hardware field**:
1. Update Prisma schema in `server/prisma/schema.prisma`
2. Run `npm run db:migrate -w server` to create migration
3. Update TypeScript interface in `shared/src/index.ts`
4. Update API request/response types if needed
5. Update frontend forms and display components

**Adding a new API endpoint**:
1. Add route handler in appropriate file in `server/src/routes/`
2. Add Zod validation schema if accepting request body
3. Update API client in `client/src/lib/api.ts`
4. Use React Query mutation or query in frontend component

**Creating an admin user**:
Currently requires manual database update. Use Prisma Studio:
1. Run `npm run db:studio -w server`
2. Find the user in the Users table
3. Change `role` field from `user` to `admin`

Alternatively, you can add a seed script or modify the initial registration to create an admin user.
