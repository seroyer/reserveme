# ReserveMe - Quick Start Guide

Choose your preferred deployment method:

## Option 1: Docker (Recommended for Production)

**Fastest way to get started:**

```bash
# 1. Configure environment
cp .env.docker .env
# Edit .env and set JWT_SECRET=<random-string>

# 2. Run with Docker Compose
docker-compose up -d

# 3. Access the app
open http://localhost:3000
```

**Commands:**
```bash
# View logs
docker-compose logs -f

# Stop
docker-compose down

# Restart after code changes
docker-compose down && docker-compose build && docker-compose up -d
```

**Create admin user:**
```bash
# 1. Register at http://localhost:3000/register
# 2. Update user role:
docker exec -it reserveme sh
cd server/data
sqlite3 prod.db "UPDATE User SET role='admin' WHERE email='your@email.com';"
```

See [docs/DOCKER.md](./docs/DOCKER.md) for detailed deployment guide.

---

## Option 2: Local Development

**Prerequisites:** Node.js 18+

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp server/.env.example server/.env
# Edit server/.env and set JWT_SECRET

# 3. Initialize database
npm run db:migrate -w server

# 4. Start development servers
npm run dev
```

**Access:**
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

**Create admin user:**
```bash
# 1. Register at http://localhost:5173/register
# 2. Open Prisma Studio:
npm run db:studio -w server
# 3. Navigate to Users table and change role to 'admin'
```

**Development commands:**
```bash
# Run only frontend
npm run dev:client

# Run only backend
npm run dev:server

# Build for production
npm run build

# Database management
npm run db:studio -w server
npm run db:migrate -w server
```

See [CLAUDE.md](./CLAUDE.md) for comprehensive development documentation.

---

## First Steps After Setup

1. **Register an account** - Go to /register
2. **Make yourself admin** - Follow admin user creation steps above
3. **Add hardware** - Use Admin Panel → Hardware Management
4. **Create a reservation** - Browse Hardware → Reserve

## Need Help?

- Development: See [CLAUDE.md](./CLAUDE.md)
- Docker deployment: See [docs/DOCKER.md](./docs/DOCKER.md)
- General usage: See [README.md](./README.md)
