# Stage 1: Build Frontend
FROM node:18-alpine AS frontend-build
WORKDIR /frontend

# Copy frontend package files
COPY hosttrack-frontend/package*.json ./
RUN npm ci

# Copy frontend source
COPY hosttrack-frontend/ .
RUN npm run build

# Stage 2: Setup Backend and Serve
FROM python:3.12-slim
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Install backend dependencies
COPY hosttrack-backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY hosttrack-backend/ .

# Copy built frontend assets to backend's static folder
# We use a wildcard to copy the contents of dist into static/
COPY --from=frontend-build /frontend/dist ./static/

# Create necessary directories
RUN mkdir -p static/uploads/logos backend-log frontend-log instance

# Expose port 5000 (Flask serves both Frontend and API)
EXPOSE 5000

ENV FLASK_APP=app.py
ENV FLASK_ENV=production

# Run Flask
CMD ["python", "app.py"]
