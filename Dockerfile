# syntax=docker/dockerfile:1
# Dashboard Ojek Desa: hasil build disajikan nginx, yang sekaligus meneruskan permintaan ke API.
# Satu alamat untuk keduanya diperlukan karena cookie refresh memakai SameSite=Strict (ADR-0022).

FROM node:22.12-bookworm-slim AS build
WORKDIR /app
# corepack memakai versi pnpm dari `packageManager` di package.json. Corepack bawaan Node 22.12
# diganti karena kunci tanda tangan npm yang dikenalnya sudah usang ("Cannot find matching keyid").
RUN npm install --global corepack@0.34.0 && corepack enable
# Husky hanya untuk git hook developer; tidak ada .git di dalam image.
ENV HUSKY=0
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# Kosong = API di alamat yang sama dengan dashboard. Ikut tertanam di berkas browser: bukan rahasia.
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
RUN pnpm build

FROM nginx:1.28-alpine AS runtime
# Resolver dibaca dari /etc/resolv.conf, supaya alamat API dicari ulang saat container-nya diganti.
ENV API_UPSTREAM=http://api:3000 \
  NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/index.html
