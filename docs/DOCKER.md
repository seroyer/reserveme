# Docker Deployment Guide

This guide explains how to build and run ReserveMe using Docker.

## Quick Start

### Using Docker Compose (Recommended)

1. **Configure environment variables**:
```bash
cp .env.docker .env
# Edit .env and set JWT_SECRET to a strong random string
```

2. **Build and run**:
```bash
docker-compose up -d
```

The application will be available at http://localhost:3000

3. **View logs**:
```bash
docker-compose logs -f reserveme
```

4. **Stop the application**:
```bash
docker-compose down
```

### Using Docker directly

1. **Build the image**:
```bash
docker build -t reserveme .
```

2. **Run the container**:
```bash
docker run -d \
  -p 3000:3000 \
  -e JWT_SECRET=your-secret-key \
  -e DATABASE_URL=file:/app/server/data/prod.db \
  -v reserveme-data:/app/server/data \
  --name reserveme \
  reserveme
```

## Environment Variables

### Required
- `JWT_SECRET` - Secret key for JWT token signing (use a strong random string)

### Optional
- `PORT` - Server port (default: 3000)
- `DATABASE_URL` - Database connection string (default: file:/app/server/data/prod.db)
- `NODE_ENV` - Environment mode (default: production)

### Email Configuration (Optional)
- `SMTP_HOST` - SMTP server hostname
- `SMTP_PORT` - SMTP server port (default: 587)
- `SMTP_USER` - SMTP username
- `SMTP_PASSWORD` - SMTP password
- `EMAIL_FROM` - From address for emails

## Docker Compose Configuration

### Basic Setup

```yaml
version: '3.8'

services:
  reserveme:
    build: .
    ports:
      - "3000:3000"
    environment:
      - JWT_SECRET=your-secret-key-here
      - DATABASE_URL=file:/app/server/data/prod.db
    volumes:
      - reserveme-data:/app/server/data
    restart: unless-stopped

volumes:
  reserveme-data:
```

### With Email Notifications

```yaml
version: '3.8'

services:
  reserveme:
    build: .
    ports:
      - "3000:3000"
    environment:
      - JWT_SECRET=your-secret-key-here
      - DATABASE_URL=file:/app/server/data/prod.db
      - SMTP_HOST=smtp.gmail.com
      - SMTP_PORT=587
      - SMTP_USER=your-email@gmail.com
      - SMTP_PASSWORD=your-app-password
      - EMAIL_FROM=noreply@reserveme.com
    volumes:
      - reserveme-data:/app/server/data
    restart: unless-stopped

volumes:
  reserveme-data:
```

## Data Persistence

The SQLite database is stored in a Docker volume named `reserveme-data`. This ensures your data persists across container restarts and updates.

### Backing Up Data

```bash
# Create a backup
docker run --rm -v reserveme-data:/data -v $(pwd):/backup alpine tar czf /backup/reserveme-backup.tar.gz /data

# Restore from backup
docker run --rm -v reserveme-data:/data -v $(pwd):/backup alpine tar xzf /backup/reserveme-backup.tar.gz -C /
```

## Building for Production

### Multi-Stage Build

The Dockerfile uses a multi-stage build process:

1. **Frontend Builder** - Builds the React application with Vite
2. **Backend Builder** - Compiles TypeScript and generates Prisma client
3. **Production** - Minimal image with only production dependencies and built artifacts

This results in a smaller final image (~200MB) compared to including build tools.

### Optimizations

- Only production dependencies are included
- Frontend is built as static files and served by Express
- Prisma client is pre-generated during build
- Database migrations run automatically on container start

## Creating an Admin User

After the container is running:

1. **Access the application** at http://localhost:3000
2. **Register a new account** through the web interface
3. **Connect to the container**:
```bash
docker exec -it reserveme sh
```

4. **Run Prisma Studio**:
```bash
cd server
npx prisma studio
```

5. **Update the user**:
   - Open Prisma Studio in your browser (http://localhost:5555)
   - Navigate to the Users table
   - Find your user and change `role` from `user` to `admin`

Alternatively, you can use SQLite directly:

```bash
docker exec -it reserveme sh
cd server/data
sqlite3 prod.db "UPDATE User SET role='admin' WHERE email='your-email@example.com';"
```

## Troubleshooting

### Container won't start

Check logs:
```bash
docker-compose logs reserveme
```

Common issues:
- Missing JWT_SECRET environment variable
- Database migration failures
- Port 3000 already in use

### Database issues

Reset the database (WARNING: This deletes all data):
```bash
docker-compose down -v
docker-compose up -d
```

### Build failures

Clean build cache:
```bash
docker-compose build --no-cache
```

### Viewing container logs

```bash
# All logs
docker-compose logs reserveme

# Follow logs in real-time
docker-compose logs -f reserveme

# Last 100 lines
docker-compose logs --tail=100 reserveme
```

## Production Deployment

### Security Considerations

1. **Use strong secrets**:
   - Generate JWT_SECRET with: `openssl rand -base64 32`
   - Never use default values in production

2. **Configure CORS**:
   - Update `server/src/index.ts` to restrict allowed origins
   - Remove wildcard CORS in production

3. **Use HTTPS**:
   - Deploy behind a reverse proxy (nginx, Caddy, Traefik)
   - Obtain SSL certificates (Let's Encrypt recommended)

4. **Regular backups**:
   - Automate database backups
   - Store backups securely off-server

### Reverse Proxy Example (nginx)

```nginx
server {
    listen 80;
    server_name reserveme.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name reserveme.example.com;

    ssl_certificate /etc/letsencrypt/live/reserveme.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/reserveme.example.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Updating the Application

1. **Pull new changes**:
```bash
git pull
```

2. **Rebuild and restart**:
```bash
docker-compose down
docker-compose build
docker-compose up -d
```

Database migrations will run automatically on startup.

## Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Prisma Docker Guide](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-docker)
