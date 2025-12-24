#!/bin/bash

echo "🚀 Setting up E-Commerce Microservices Platform..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. You'll need Docker for running services with docker-compose."
else
    echo "✅ Docker is installed"
fi

# Install dependencies for all services
echo "📦 Installing dependencies..."

cd api-gateway && npm install && cd ..
cd product-service && npm install && cd ..
cd order-service && npm install && cd ..
cd payment-service && npm install && cd ..
cd user-service && npm install && cd ..
cd notification-service && npm install && cd ..

echo "✅ Dependencies installed"

# Set up Prisma for user service
echo "🔧 Setting up Prisma..."
cd user-service
npx prisma generate
echo "✅ Prisma client generated"
cd ..

echo ""
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Start services with Docker: docker-compose up -d"
echo "2. Or start services manually: See SETUP.md for details"
echo "3. Access RabbitMQ Management: http://localhost:15672 (guest/guest)"
echo ""


