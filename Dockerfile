
# ---- Base build image ----
FROM node:20-bullseye AS build
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy rest of source
COPY . .

# Build client (Vite) and server (esbuild)
RUN npm run build

# ---- Production image ----
FROM node:20-bullseye
WORKDIR /app

# Copy built assets and only what's needed for runtime
COPY --from=build /app/package*.json ./
COPY --from=build /app/dist ./dist
# Static assets from Vite build are placed under dist/client by your vite config;
# the server code is bundled to dist/index.js by your package.json build script.

# Install only production deps (if any)
RUN npm ci --omit=dev

ENV NODE_ENV=production
# Render/most PaaS set PORT. Default 5000 matches your server/index.ts
ENV PORT=5000

# Required: Postgres URL (Neon, Supabase, RDS, etc.)
# Example: postgres://user:pass@host/db?sslmode=require
# ENV DATABASE_URL=

# Start the app (Express serves API + built client on PORT)
CMD ["node", "dist/index.js"]
