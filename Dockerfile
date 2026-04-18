# Stage 1 — Build React app
FROM node:20-alpine AS builder
WORKDIR /app

# Copy package files first (for better caching)
COPY package.json package-lock.json ./
RUN npm ci

# Copy env file
COPY .env.docker .env

# Copy ALL source files BEFORE building
COPY . .

# Now build — index.html and src/ are present
RUN npm run build

# Stage 2 — Serve with Nginx
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]