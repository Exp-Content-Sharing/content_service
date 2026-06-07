# Stage 1: Build
FROM node:25-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./

# Install all dependencies (including devDependencies for tsc)
RUN npm ci

COPY . .

# Build the TypeScript code
RUN npm run build

# Stage 2: Production
FROM node:25-alpine

WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

# Copy compiled code from builder
COPY --from=builder /usr/src/app/dist ./dist

# Start the application
CMD ["npm", "start"]
