# ==============================================================================
# Dockerfile Service 1 — Front End React.js (Production Build) + Express.js API
# Base image node:22-bookworm-slim (glibc) agar kompatibel penuh dengan native
# binding Linux GNU Rolldown & LightningCSS yang dipakai Vite 8.
# ==============================================================================
FROM node:22-bookworm-slim AS builder

WORKDIR /app
ENV CYPRESS_INSTALL_BINARY=0

COPY package.json package-lock.json .npmrc ./
RUN npm ci --include=optional --include=dev --no-audit --no-fund

COPY index.html vite.config.js ./
COPY resources ./resources
COPY public ./public

# Kompilasi React 19 menjadi berkas statis produksi di /app/dist
RUN npm run build

# ------------------------------------------------------------------------------
FROM node:22-bookworm-slim AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV CYPRESS_INSTALL_BINARY=0

COPY package.json package-lock.json .npmrc ./
RUN npm ci --omit=dev --include=optional --no-audit --no-fund && npm cache clean --force

COPY app.js server.js ./
COPY backend ./backend
COPY public/aset ./public/aset
COPY public/uploads ./public/uploads
COPY --from=builder /app/dist ./dist

EXPOSE 5000

CMD ["npm", "start"]
