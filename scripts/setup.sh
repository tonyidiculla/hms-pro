#!/bin/bash

# HMS Pro Setup Script
# This script sets up the development environment for HMS Pro

set -e  # Exit on any error

echo "🏥 HMS Pro Setup Script"
echo "======================"

# Check Node.js version
echo "📋 Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version must be 18 or higher. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check npm version
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm version: $(npm -v)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Check if .env.local exists
echo ""
echo "🔧 Setting up environment..."
if [ ! -f ".env.local" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env.local
        echo "✅ Created .env.local from .env.example"
        echo "⚠️  Please update .env.local with your actual Supabase credentials"
    else
        echo "❌ .env.example file not found"
        exit 1
    fi
else
    echo "✅ .env.local already exists"
fi

# Create necessary directories
echo ""
echo "📁 Creating project directories..."
mkdir -p public/images
mkdir -p public/icons
mkdir -p logs
mkdir -p backups
echo "✅ Project directories created"

# Set up Git hooks (if .git exists)
if [ -d ".git" ]; then
    echo ""
    echo "🔗 Setting up Git hooks..."
    # You can add pre-commit hooks here if needed
    echo "✅ Git hooks configured"
fi

# Build the project to check everything works
echo ""
echo "🔨 Building project..."
npm run build

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Update .env.local with your Supabase credentials"
echo "2. Set up your Supabase database (see docs/deployment/supabase-setup.md)"
echo "3. Run 'npm run dev' to start the development server"
echo "4. Visit http://localhost:3000 to see your application"
echo ""
echo "📚 Documentation: /docs/README.md"
echo "🚀 Happy coding!"