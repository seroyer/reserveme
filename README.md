# ReserveMe

A modern web application for managing hardware reservations with user authentication, calendar views, and admin controls.

## Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Hardware Catalog**: Browse available hardware with filtering by category and status
- **Reservation System**: Book hardware with automatic conflict detection
- **Calendar View**: Visual representation of reservations and availability
- **Admin Panel**: Manage hardware inventory and view all reservations
- **Email Notifications**: Automatic confirmation emails for reservations
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, TailwindCSS, React Query, Zustand
- **Backend**: Node.js, Express, TypeScript, Prisma ORM
- **Database**: SQLite
- **Authentication**: JWT with bcrypt
- **Email**: Nodemailer

## Quick Start

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd reserveme
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp server/.env.example server/.env
```

Edit `server/.env` and configure:
- `JWT_SECRET`: A strong random string for JWT signing
- `DATABASE_URL`: Database connection (default SQLite works out of the box)
- SMTP settings for email (optional)

4. Initialize the database:
```bash
npm run db:migrate -w server
```

5. Start the development servers:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## Docker Deployment

### Using Docker Compose (Recommended)

1. Configure environment variables:
```bash
cp .env.docker .env
# Edit .env and set JWT_SECRET to a strong random string
```

2. Build and run:
```bash
docker-compose up -d
```

The application will be available at http://localhost:3000

See [docs/DOCKER.md](./docs/DOCKER.md) for detailed Docker deployment documentation including:
- Production deployment
- Data persistence and backups
- Reverse proxy configuration
- Environment variables
- Troubleshooting

### Using Docker directly

```bash
# Build
docker build -t reserveme .

# Run
docker run -d \
  -p 3000:3000 \
  -e JWT_SECRET=your-secret-key \
  -v reserveme-data:/app/server/data \
  --name reserveme \
  reserveme
```

## Usage

### First Time Setup

1. Register a new account at http://localhost:5173/register
2. To make your account an admin:
   - Run `npm run db:studio -w server`
   - Find your user in the Users table
   - Change the `role` field from `user` to `admin`

### As a User

- Browse available hardware in the Hardware page
- Click "Reserve" on any hardware item
- Select start and end dates for your reservation
- View and manage your reservations in "My Reservations"

### As an Admin

- Access the Admin Panel from the navigation
- Add new hardware items with name, description, category
- Manage hardware status (available, maintenance)
- View all reservations across all users
- Delete hardware (removes associated reservations)

## Development

See [CLAUDE.md](./CLAUDE.md) for detailed development documentation including:
- Project architecture
- API endpoints
- Database schema
- Common development tasks

## Project Structure

```
reserveme/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Page components
│   │   ├── lib/          # API client and utilities
│   │   └── store/        # Zustand state management
│   └── package.json
├── server/          # Express backend
│   ├── src/
│   │   ├── routes/       # API route handlers
│   │   ├── middleware/   # Express middleware
│   │   └── services/     # Business logic (email, etc.)
│   ├── prisma/
│   │   └── schema.prisma # Database schema
│   └── package.json
├── shared/          # Shared TypeScript types
│   └── src/
│       └── index.ts      # Type definitions
└── package.json     # Root workspace configuration
```

## License

MIT
