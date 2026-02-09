#!/bin/bash

# HostTrack Docker Hub Deployment Script
# This script builds and pushes Docker images to Docker Hub

set -e

# Configuration
DOCKER_HUB_USERNAME="bgtuser"
BACKEND_IMAGE_NAME="hosttrack-backend"
FRONTEND_IMAGE_NAME="hosttrack-frontend"
TAG="latest"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed or not in PATH"
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    print_error "Docker is not running"
    exit 1
fi

# Check if user is logged in to Docker Hub
print_status "Checking Docker Hub login..."
if ! docker info | grep -q "Username"; then
    print_warning "You are not logged in to Docker Hub"
    print_status "Please run 'docker login' and try again"
    exit 1
fi

# Update username if different from config
LOGGED_IN_USER=$(docker info | grep "Username" | sed 's/.*Username: //')
if [ "$LOGGED_IN_USER" != "$DOCKER_HUB_USERNAME" ]; then
    print_warning "Logged in user ($LOGGED_IN_USER) differs from configured user ($DOCKER_HUB_USERNAME)"
    DOCKER_HUB_USERNAME="$LOGGED_IN_USER"
    print_status "Using logged in username: $DOCKER_HUB_USERNAME"
fi

# Build backend image
print_status "Building backend image..."
docker build -t "${DOCKER_HUB_USERNAME}/${BACKEND_IMAGE_NAME}:${TAG}" ./hosttrack-backend/
if [ $? -eq 0 ]; then
    print_status "Backend image built successfully"
else
    print_error "Failed to build backend image"
    exit 1
fi

# Build frontend image
print_status "Building frontend image..."
docker build -t "${DOCKER_HUB_USERNAME}/${FRONTEND_IMAGE_NAME}:${TAG}" ./hosttrack-frontend/
if [ $? -eq 0 ]; then
    print_status "Frontend image built successfully"
else
    print_error "Failed to build frontend image"
    exit 1
fi

# Push backend image
print_status "Pushing backend image to Docker Hub..."
docker push "${DOCKER_HUB_USERNAME}/${BACKEND_IMAGE_NAME}:${TAG}"
if [ $? -eq 0 ]; then
    print_status "Backend image pushed successfully"
else
    print_error "Failed to push backend image"
    exit 1
fi

# Push frontend image
print_status "Pushing frontend image to Docker Hub..."
docker push "${DOCKER_HUB_USERNAME}/${FRONTEND_IMAGE_NAME}:${TAG}"
if [ $? -eq 0 ]; then
    print_status "Frontend image pushed successfully"
else
    print_error "Failed to push frontend image"
    exit 1
fi

# Success message
print_status "Deployment completed successfully!"
echo ""
echo "Images pushed to Docker Hub:"
echo "  Backend: ${DOCKER_HUB_USERNAME}/${BACKEND_IMAGE_NAME}:${TAG}"
echo "  Frontend: ${DOCKER_HUB_USERNAME}/${FRONTEND_IMAGE_NAME}:${TAG}"
echo ""
echo "To pull and run these images:"
echo "  docker pull ${DOCKER_HUB_USERNAME}/${BACKEND_IMAGE_NAME}:${TAG}"
echo "  docker pull ${DOCKER_HUB_USERNAME}/${FRONTEND_IMAGE_NAME}:${TAG}"
echo ""
echo "Update docker-compose.yml with your Docker Hub username:"