# Setup Guide

This guide will help you set up and run the E-Commerce Microservices platform.

## Prerequisites

- Node.js 18+ installed
- Docker and Docker Compose installed
- VS Code (recommended)

## Quick Start with Docker

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecommerce-microservices
   ```

2. **Start all services with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Check service status**
   ```bash
   docker-compose ps
   ```

4. **View logs**
   ```bash
   docker-compose logs -f
   ```

5. **Stop services**
   ```bash
   docker-compose down
   ```

## Manual Setup (Development)

### 1. Install Dependencies

```bash
# Install dependencies for all services
npm run install:all

# Or install individually
cd api-gateway && npm install
cd ../product-service && npm install
cd ../order-service && npm install
cd ../payment-service && npm install
cd ../user-service && npm install
cd ../notification-service && npm install
```

### 2. Set Up Databases

#### MongoDB
- Install MongoDB locally or use Docker:
  ```bash
  docker run -d -p 27017:27017 --name mongodb mongo:6
  ```

#### PostgreSQL
- Install PostgreSQL locally or use Docker:
  ```bash
  docker run -d -p 5432:5432 \
    -e POSTGRES_USER=admin \
    -e POSTGRES_PASSWORD=password123 \
    -e POSTGRES_DB=ecommerce \
    --name postgres postgres:15-alpine
  ```

#### Redis
- Install Redis locally or use Docker:
  ```bash
  docker run -d -p 6379:6379 --name redis redis:7-alpine
  ```

#### RabbitMQ
- Install RabbitMQ locally or use Docker:
  ```bash
  docker run -d -p 5672:5672 -p 15672:15672 \
    -e RABBITMQ_DEFAULT_USER=guest \
    -e RABBITMQ_DEFAULT_PASS=guest \
    --name rabbitmq rabbitmq:3-management-alpine
  ```

### 3. Set Up User Service Database

```bash
cd user-service
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Configure Environment Variables

Create `.env` files in each service directory or set environment variables:

**api-gateway/.env**
```
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-in-production
PRODUCT_SERVICE_URL=http://localhost:3001
ORDER_SERVICE_URL=http://localhost:3002
PAYMENT_SERVICE_URL=http://localhost:3003
USER_SERVICE_URL=http://localhost:3004
NOTIFICATION_SERVICE_URL=http://localhost:3005
REDIS_URL=redis://localhost:6379
```

**product-service/.env**
```
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://localhost:27017/products
RABBITMQ_URL=amqp://localhost:5672
REDIS_URL=redis://localhost:6379
```

**order-service/.env**
```
NODE_ENV=development
PORT=3002
MONGODB_URI=mongodb://localhost:27017/orders
RABBITMQ_URL=amqp://localhost:5672
REDIS_URL=redis://localhost:6379
PRODUCT_SERVICE_URL=http://localhost:3001
```

**payment-service/.env**
```
NODE_ENV=development
PORT=3003
MONGODB_URI=mongodb://localhost:27017/payments
RABBITMQ_URL=amqp://localhost:5672
STRIPE_SECRET_KEY=sk_test_your_stripe_key
PAYSTACK_SECRET_KEY=sk_test_your_paystack_key
```

**user-service/.env**
```
NODE_ENV=development
PORT=3004
DATABASE_URL=postgresql://admin:password123@localhost:5432/ecommerce
JWT_SECRET=your-super-secret-jwt-key-change-in-production
REDIS_URL=redis://localhost:6379
```

**notification-service/.env**
```
NODE_ENV=development
PORT=3005
RABBITMQ_URL=amqp://localhost:5672
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
```

### 5. Start Services

Open multiple terminal windows and run:

```bash
# Terminal 1 - API Gateway
npm run dev:gateway

# Terminal 2 - Product Service
npm run dev:product

# Terminal 3 - Order Service
npm run dev:order

# Terminal 4 - Payment Service
npm run dev:payment

# Terminal 5 - User Service
npm run dev:user

# Terminal 6 - Notification Service
npm run dev:notification
```

Or use VS Code's debugger with the "All Services" compound configuration.

## Testing the Services

### Health Checks

```bash
# API Gateway
curl http://localhost:3000/health

# Product Service
curl http://localhost:3001/health

# Order Service
curl http://localhost:3002/health

# Payment Service
curl http://localhost:3003/health

# User Service
curl http://localhost:3004/health

# Notification Service
curl http://localhost:3005/health
```

### Example API Calls

```bash
# Register a user
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'

# Login
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'

# Get products
curl http://localhost:3000/api/products

# Create a product (direct to service)
curl -X POST http://localhost:3001/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Product",
    "description": "A test product",
    "price": 29.99,
    "stock": 100,
    "category": "Electronics",
    "sku": "TEST-001"
  }'
```

## VS Code Setup

1. Open the project in VS Code
2. Install recommended extensions (VS Code will prompt you)
3. Use the debugger configurations in `.vscode/launch.json`
4. Use the "All Services" compound configuration to run all services at once

## Troubleshooting

### Services won't start
- Check if ports are already in use
- Verify database connections
- Check environment variables

### Database connection errors
- Ensure databases are running
- Check connection strings in `.env` files
- For PostgreSQL, run migrations: `cd user-service && npx prisma migrate dev`

### RabbitMQ connection errors
- Ensure RabbitMQ is running
- Check RabbitMQ management UI: http://localhost:15672 (guest/guest)

## Next Steps

- Read the main [README.md](./README.md) for architecture details
- Check individual service READMEs for service-specific documentation
- Review the API documentation for endpoint details


