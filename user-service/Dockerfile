FROM node:18-slim

WORKDIR /app

# Install OpenSSL for Prisma
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

# Install Prisma CLI
RUN npm install -g prisma

COPY package*.json ./
COPY prisma ./prisma/

# Generate Prisma Client
RUN npm install --omit=dev && npx prisma generate

COPY . .

EXPOSE 3004

CMD ["node", "src/app.js"]


