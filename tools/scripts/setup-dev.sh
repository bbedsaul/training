#!/bin/bash

# Training Platform Development Setup Script
# This script sets up the development environment for new developers

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored message
print_status() {
    echo -e "${BLUE}==>${NC} $1"
}

print_success() {
    echo -e "${GREEN}[OK]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if a command exists
check_command() {
    if ! command -v "$1" &> /dev/null; then
        print_error "$1 is not installed. Please install it first."
        return 1
    fi
    print_success "$1 is installed"
    return 0
}

# Get version of a command
get_version() {
    $1 --version 2>/dev/null | head -n 1
}

echo ""
echo "============================================"
echo "  Training Platform Development Setup"
echo "============================================"
echo ""

# Check prerequisites
print_status "Checking prerequisites..."
echo ""

# Check Node.js
if ! check_command "node"; then
    exit 1
fi
NODE_VERSION=$(node --version)
NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1 | tr -d 'v')
if [ "$NODE_MAJOR" -lt 18 ]; then
    print_error "Node.js version 18+ is required. Found: $NODE_VERSION"
    exit 1
fi
echo "  Version: $NODE_VERSION"

# Check pnpm
if ! check_command "pnpm"; then
    print_warning "pnpm is not installed. Installing via npm..."
    npm install -g pnpm
fi
echo "  Version: $(pnpm --version)"

# Check Docker (optional but recommended)
if command -v docker &> /dev/null; then
    print_success "Docker is installed"
    echo "  Version: $(docker --version)"
else
    print_warning "Docker is not installed. Redis will need to be installed manually."
fi

# Check git
if ! check_command "git"; then
    exit 1
fi

echo ""

# Setup environment file
print_status "Setting up environment..."
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env
        print_success "Created .env from .env.example"
        print_warning "Please update .env with your actual credentials"
    else
        print_error ".env.example not found!"
        exit 1
    fi
else
    print_success ".env already exists"
fi

echo ""

# Install dependencies
print_status "Installing dependencies..."
pnpm install
print_success "Dependencies installed"

echo ""

# Start Docker containers
if command -v docker &> /dev/null; then
    print_status "Starting Docker containers (Redis)..."
    if [ -f "tools/docker/docker-compose.yml" ]; then
        docker-compose -f tools/docker/docker-compose.yml up -d
        print_success "Docker containers started"
    else
        print_warning "docker-compose.yml not found. Skipping Docker setup."
    fi
else
    print_warning "Skipping Docker setup (Docker not installed)"
fi

echo ""

# Build shared libraries
print_status "Building shared libraries..."
pnpm exec nx run-many --target=build --projects=shared-types,utils,database --parallel
print_success "Shared libraries built"

echo ""

# Setup complete
echo "============================================"
echo -e "${GREEN}  Setup Complete!${NC}"
echo "============================================"
echo ""
echo "Next steps:"
echo "  1. Update .env with your Supabase and API credentials"
echo "  2. Run 'pnpm dev' to start the development servers"
echo "  3. Frontend: http://localhost:4200"
echo "  4. API Gateway: http://localhost:3000"
echo ""
echo "Useful commands:"
echo "  pnpm dev           - Start web + API gateway"
echo "  pnpm dev:all       - Start all services"
echo "  pnpm dev:backend   - Start all backend services"
echo "  pnpm test          - Run all tests"
echo "  pnpm lint          - Run linter"
echo "  pnpm format        - Format code"
echo ""
