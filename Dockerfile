FROM node:20-alpine AS base
WORKDIR /app

# Install deps
COPY package.json tsconfig.json next-env.d.ts .gitignore ./
RUN npm install --legacy-peer-deps

# Copy source
COPY app ./app
COPY lib ./lib
COPY types ./types

# Build
RUN npm run build

# Run
EXPOSE 3000
CMD ["npm", "start"]
