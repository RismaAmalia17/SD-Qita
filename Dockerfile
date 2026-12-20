# ==============================================================================
# Dockerfile Service 1 — Front End React.js (Production Build) + Express.js API
# ==============================================================================
FROM node:22-alpine AS builder

WORKDIR /app
ENV CYPRESS_INSTALL_BINARY=0

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.js ./
COPY resources ./resources
COPY public ./public

# Kompilasi React 19 menjadi berkas statis produksi di /app/dist
RUN npm run build

# ------------------------------------------------------------------------------
FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV CYPRESS_INSTALL_BINARY=0

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY app.js server.js ./
COPY backend ./backend
COPY public/aset ./public/aset
COPY public/uploads ./public/uploads
COPY --from=builder /app/dist ./dist

EXPOSE 5000

CMD ["npm", "start"]
