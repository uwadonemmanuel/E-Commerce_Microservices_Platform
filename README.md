# E-Commerce Microservices Platform

A scalable, event-driven microservices architecture for e-commerce operations. Built with Node.js, MongoDB, PostgreSQL, Redis, RabbitMQ, and Docker.

## 🏗️ Architecture Overview

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   API       │────▶│   Product    │────▶│  MongoDB    │
│  Gateway    │     │   Service    │     │  (Products) │
└─────────────┘     └──────────────┘     └─────────────┘
       │                    │
       │                    ▼
       │            ┌──────────────┐
       │            │   RabbitMQ   │
       │            │ Message Bus  │
       │            └──────────────┘
       │                    │
       ▼                    ▼
┌──────────────┐     ┌─────────────┐     ┌─────────────┐
│    Order     │────▶│   Payment   │────▶│    Redis    │
│   Service    │     │   Service   │     │   (Cache)   │
└──────────────┘     └─────────────┘     └─────────────┘
       │                    │
       ▼                    ▼
┌─────────────┐      ┌─────────────┐
│  MongoDB    │      │   Stripe    │
│  (Orders)   │      │   Paystack  │
└─────────────┘      └─────────────┘
```

## 🚀 Services

1. **API Gateway** (Port 3000) - Routes requests, authentication, rate limiting
2. **Product Service** (Port 3001) - Catalog management, inventory
3. **Order Service** (Port 3002) - Order processing, cart management
4. **Payment Service** (Port 3003) - Payment processing (Stripe/Paystack)
5. **User Service** (Port 3004) - Authentication, user profiles (PostgreSQL/Prisma)
6. **Notification Service** (Port 3005) - Email/SMS notifications

## 📋 Prerequisites

- Node.js 18+
- Docker & Docker Compose
- VS Code (recommended)

## 🛠️ Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone repository
git clone <repository>
cd ecommerce-microservices

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Option 2: Manual Setup (Development)

```bash
# Install dependencies for each service
cd api-gateway && npm install
cd ../product-service && npm install
cd ../order-service && npm install
cd ../payment-service && npm install
cd ../user-service && npm install
cd ../notification-service && npm install

# Start services individually (in separate terminals)
cd api-gateway && npm run dev
cd product-service && npm run dev
cd order-service && npm run dev
cd payment-service && npm run dev
cd user-service && npm run dev
cd notification-service && npm run dev
```

## 🔧 Environment Variables

Create `.env` files in each service directory or use environment variables:

```bash
# API Gateway
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Payment Service
STRIPE_SECRET_KEY=sk_test_your_stripe_key
PAYSTACK_SECRET_KEY=sk_test_your_paystack_key

# Notification Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
```

## 🧪 Testing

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

### API Examples

```bash
# Register user
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","name":"John Doe"}'

# Login
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get products (no auth required)
curl http://localhost:3000/api/products

# Create order (requires auth)
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {"productId":"PRODUCT_ID","quantity":2}
    ],
    "shippingAddress": {
      "street":"123 Main St",
      "city":"New York",
      "state":"NY",
      "zipCode":"10001",
      "country":"USA"
    }
  }'
```

## 📊 Monitoring

- **RabbitMQ Management**: http://localhost:15672 (guest/guest)
- **Redis**: Use Redis CLI or RedisInsight
- **MongoDB**: Use MongoDB Compass or mongo shell
- **PostgreSQL**: Use pgAdmin or psql

## 🏃 Running in VS Code

1. Open the project in VS Code
2. Install recommended extensions (if any)
3. Use the integrated terminal to run services
4. Use the debugger for debugging individual services

## 🧪 Running Tests

```bash
# Run tests for a specific service
cd product-service && npm test

# Run all tests
npm run test:all
```

## 🚀 Deployment

```bash
# Build all services
docker-compose build

# Deploy to production
docker-compose -f docker-compose.prod.yml up -d

# Scale services
docker-compose up -d --scale product-service=3
```

## 📚 Key Features

- ✅ Microservices architecture
- ✅ Event-driven communication (RabbitMQ)
- ✅ Redis caching
- ✅ Payment gateway integration (Stripe/Paystack)
- ✅ Docker containerization
- ✅ API Gateway pattern
- ✅ JWT authentication
- ✅ Rate limiting
- ✅ PostgreSQL with Prisma (User Service)
- ✅ MongoDB with Mongoose (Product, Order, Payment Services)
- ✅ RESTful APIs
- ✅ Error handling & logging

## 📁 Project Structure

```
ecommerce-microservices/
├── api-gateway/
├── product-service/
├── order-service/
├── payment-service/
├── user-service/
├── notification-service/
├── shared/
├── docker-compose.yml
└── README.md
```

## 🔐 Security Notes

- Change all default passwords and secrets in production
- Use environment variables for sensitive data
- Enable HTTPS in production
- Implement proper CORS policies
- Use rate limiting to prevent abuse

## 📝 License

MIT

---

**Created by:** Senior Backend Developer  
**Technologies:** Node.js, MongoDB, PostgreSQL, Redis, RabbitMQ, Docker, Prisma, Express


