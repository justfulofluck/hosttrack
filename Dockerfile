# Multi-stage build for HostTrack (Flask + React) without Nginx
# Stage 1: Build React frontend
FROM node:18-alpine AS frontend-build

WORKDIR /app/frontend

# Copy package files
COPY hosttrack-frontend/package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY hosttrack-frontend/ ./

# Build React application
RUN npm run build

# Stage 2: Prepare Python backend
FROM python:3.12-slim AS backend-prep

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY hosttrack-backend/requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Stage 3: Final combined image
FROM python:3.12-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy Python dependencies from backend-prep stage
COPY --from=backend-prep /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=backend-prep /usr/local/bin /usr/local/bin

# Copy backend application code
COPY hosttrack-backend/ ./

# Copy built React frontend
COPY --from=frontend-build /app/frontend/dist ./static

# Create necessary directories
RUN mkdir -p static/uploads/logos backend-log frontend-log

# Create Flask static serving configuration
RUN echo "from flask import send_from_directory" > static_serving.py && \
    echo "from flask import current_app" >> static_serving.py && \
    echo "" >> static_serving.py && \
    echo "def serve_react_app(path):" >> static_serving.py && \
    echo "    if path.startswith('api/'):" >> static_serving.py && \
    echo "        return None  # Let API routes handle this" >> static_serving.py && \
    echo "    if path.startswith('static/'):" >> static_serving.py && \
    echo "        return send_from_directory('static', path[7:])" >> static_serving.py && \
    echo "    # For React Router, serve index.html for non-API routes" >> static_serving.py && \
    echo "    return send_from_directory('static', 'index.html')" >> static_serving.py

# Expose port
EXPOSE 5000

# Set environment variables
ENV FLASK_APP=app.py
ENV FLASK_ENV=production
ENV PYTHONPATH=/app

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:5000/api/health || exit 1

# Run the application
CMD ["python", "app.py"]