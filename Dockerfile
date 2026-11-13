FROM node:24-alpine AS build
WORKDIR /build
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.28-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/security-headers.conf /etc/nginx/security-headers.conf
COPY deploy/hero-frame-headers.conf /etc/nginx/hero-frame-headers.conf
COPY --from=build /build/dist /usr/share/nginx/html
EXPOSE 8080
