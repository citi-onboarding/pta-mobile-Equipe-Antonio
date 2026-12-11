# Web build of the manager app, served by nginx (Railway service `mobile-web`).
# Build from the repository root:
#   docker build -f deploy/web/Dockerfile \
#     --build-arg EXPO_PUBLIC_API_URL=https://... --build-arg EXPO_PUBLIC_ENV=production .
# EXPO_PUBLIC_* values are inlined into the bundle and are public by definition.

FROM node:24.12.0-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml .npmrc ./
# Lifecycle scripts only install git hooks and sync agent skills.
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
ARG EXPO_PUBLIC_API_URL
ARG EXPO_PUBLIC_ENV=production
RUN test -n "$EXPO_PUBLIC_API_URL" \
  && pnpm exec expo export --platform web --output-dir dist \
  && node deploy/web/add-home-screen-tags.mjs dist

FROM nginx:1.27-alpine
COPY deploy/web/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
ENV PORT=8080
