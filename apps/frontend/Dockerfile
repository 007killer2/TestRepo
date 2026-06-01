# packages/frontend/Dockerfile

# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app

# Устанавливаем pnpm
RUN npm install -g pnpm

# Копируем конфигурацию монорепозитория
COPY package.json pnpm-workspace.yaml ./

# Копируем исходники (соблюдая структуру папок)
COPY packages/shared ./packages/shared
COPY packages/frontend ./packages/frontend

# Устанавливаем зависимости
WORKDIR /app/packages/frontend
RUN pnpm install

# Билдим shared (если фронт от него зависит), затем фронт
RUN pnpm --filter shared run build
RUN pnpm --filter frontend run build

# Stage 2: Production
FROM nginx:alpine

# 1. Создаем папку для загрузок внутри контейнера (важно для permissions)
RUN mkdir -p /uploads

# 2. Копируем конфиг Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 3. Копируем собранную статику
WORKDIR /usr/share/nginx/html
COPY --from=builder /app/packages/frontend/dist .

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]