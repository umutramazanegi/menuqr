# ==========================================
# Multi-stage Dockerfile for Dokploy / Production
# ==========================================

# 1. Build Stage
FROM node:20-alpine AS builder
WORKDIR /app

# Install build dependencies
COPY package*.json ./
RUN npm install

# Copy source code and compile frontend + server
COPY . .
RUN npm run build

# 2. Production Runner Stage
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Install only production dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy compiled bundles from builder
COPY --from=builder /app/dist ./dist

# Create volume for persistent local storage fallback if needed
VOLUME ["/app/data"]

EXPOSE 3000

CMD ["node", "dist/server.cjs"]
