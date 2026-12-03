# ==========================================
# Multi-stage Dockerfile for Dokploy / Production (SQLite)
# ==========================================

# 1. Build Stage
FROM node:20-bookworm-slim AS builder
WORKDIR /app

# better-sqlite3 için native derleme araçları
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ ca-certificates && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# 2. Production Runner Stage
FROM node:20-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/app/data/menuqr.db

# Derlenmiş bağımlılıkları taşı, dev bağımlılıklarını ayıkla
COPY package*.json ./
COPY --from=builder /app/node_modules ./node_modules
RUN npm prune --omit=dev

# Derlenmiş server + frontend
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/superadmin.html ./superadmin.html
COPY --from=builder /app/kayit.html ./kayit.html

# Kalıcı SQLite verisi için volume
RUN mkdir -p /app/data
VOLUME ["/app/data"]

EXPOSE 3000

CMD ["node", "dist/server.cjs"]
