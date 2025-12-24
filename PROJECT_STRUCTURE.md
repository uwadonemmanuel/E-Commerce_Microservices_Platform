# Project Structure

```
ecommerce-microservices/
├── api-gateway/              # API Gateway Service
│   ├── src/
│   │   ├── app.js           # Main application
│   │   └── app.test.js      # Tests
│   ├── Dockerfile
│   ├── package.json
│   └── .dockerignore
│
├── product-service/          # Product Service
│   ├── src/
│   │   ├── app.js
│   │   ├── models/
│   │   │   └── Product.js
│   │   ├── controllers/
│   │   │   └── productController.js
│   │   ├── routes/
│   │   │   └── productRoutes.js
│   │   ├── events/
│   │   │   └── eventPublisher.js
│   │   └── utils/
│   │       └── cache.js
│   ├── Dockerfile
│   ├── package.json
│   └── .dockerignore
│
├── order-service/            # Order Service
│   ├── src/
│   │   ├── app.js
│   │   ├── models/
│   │   │   └── Order.js
│   │   ├── controllers/
│   │   │   └── orderController.js
│   │   ├── routes/
│   │   │   └── orderRoutes.js
│   │   ├── events/
│   │   │   └── eventPublisher.js
│   │   └── utils/
│   │       └── productValidator.js
│   ├── Dockerfile
│   ├── package.json
│   └── .dockerignore
│
├── payment-service/           # Payment Service
│   ├── src/
│   │   ├── app.js
│   │   ├── models/
│   │   │   └── Payment.js
│   │   ├── controllers/
│   │   │   └── paymentController.js
│   │   ├── routes/
│   │   │   └── paymentRoutes.js
│   │   ├── events/
│   │   │   └── eventPublisher.js
│   │   └── integrations/
│   │       └── paymentProviders.js
│   ├── Dockerfile
│   ├── package.json
│   └── .dockerignore
│
├── user-service/              # User Service (PostgreSQL + Prisma)
│   ├── src/
│   │   ├── app.js
│   │   ├── controllers/
│   │   │   └── userController.js
│   │   ├── routes/
│   │   │   └── userRoutes.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   └── utils/
│   │       ├── prisma.js
│   │       ├── auth.js
│   │       └── cache.js
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── Dockerfile
│   ├── package.json
│   └── .dockerignore
│
├── notification-service/      # Notification Service
│   ├── src/
│   │   ├── app.js
│   │   ├── services/
│   │   │   ├── emailService.js
│   │   │   └── smsService.js
│   │   └── events/
│   │       └── eventListener.js
│   ├── Dockerfile
│   ├── package.json
│   └── .dockerignore
│
├── shared/                    # Shared utilities
│   ├── utils/
│   │   ├── logger.js
│   │   └── errors.js
│   ├── middleware/
│   │   └── errorHandler.js
│   └── README.md
│
├── scripts/
│   └── setup.sh              # Setup script
│
├── .vscode/                   # VS Code configuration
│   ├── settings.json
│   ├── launch.json
│   └── extensions.json
│
├── docker-compose.yml         # Docker Compose configuration
├── package.json               # Root package.json
├── .gitignore
├── README.md                  # Main documentation
├── SETUP.md                   # Setup guide
└── PROJECT_STRUCTURE.md      # This file
```

## Service Ports

- **API Gateway**: 3000
- **Product Service**: 3001
- **Order Service**: 3002
- **Payment Service**: 3003
- **User Service**: 3004
- **Notification Service**: 3005

## Database Ports

- **MongoDB**: 27017
- **PostgreSQL**: 5432
- **Redis**: 6379
- **RabbitMQ**: 5672 (AMQP), 15672 (Management UI)

## Key Technologies

- **Node.js**: Runtime environment
- **Express**: Web framework
- **MongoDB + Mongoose**: Product, Order, Payment services
- **PostgreSQL + Prisma**: User service
- **Redis**: Caching and rate limiting
- **RabbitMQ**: Message queue for event-driven communication
- **Docker**: Containerization
- **JWT**: Authentication
- **Stripe/Paystack**: Payment processing
- **Nodemailer**: Email notifications
- **Twilio**: SMS notifications


