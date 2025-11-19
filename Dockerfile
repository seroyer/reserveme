# Build stage for frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# Copy workspace files
COPY package*.json ./
COPY client/package*.json ./client/
COPY shared/package*.json ./shared/

# Install dependencies
RUN npm ci

# Copy source files
COPY shared ./shared
COPY client ./client

# Build frontend
RUN npm run build:client

# Build stage for backend
FROM node:20-alpine AS backend-builder

WORKDIR /app

# Copy workspace files
COPY package*.json ./
COPY server/package*.json ./server/
COPY shared/package*.json ./shared/

# Install dependencies
RUN npm ci

# Copy source files
COPY shared ./shared
COPY server ./server

# Generate Prisma client
RUN npm run db:generate -w server

# Build backend
RUN npm run build:server

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install production dependencies only
COPY package*.json ./
COPY server/package*.json ./server/
COPY shared/package*.json ./shared/

RUN npm ci --only=production

# Copy built backend
COPY --from=backend-builder /app/server/dist ./server/dist
COPY --from=backend-builder /app/server/prisma ./server/prisma
COPY --from=backend-builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=backend-builder /app/server/node_modules/.prisma ./server/node_modules/.prisma

# Copy built frontend
COPY --from=frontend-builder /app/client/dist ./client/dist

# Copy shared
COPY --from=backend-builder /app/shared/dist ./shared/dist

# Create directory for SQLite database
RUN mkdir -p /app/server/data

# Expose port
EXPOSE 3000

# Set environment to production
ENV NODE_ENV=production

# Run database migrations and start server
CMD cd server && npx prisma migrate deploy && node dist/index.js
