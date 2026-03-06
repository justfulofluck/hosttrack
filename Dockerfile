# Build frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend

COPY hosttrack-frontend/package*.json ./
RUN npm ci

COPY hosttrack-frontend/ ./
RUN npm run build

# Build backend
FROM python:3.12-slim AS backend-builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app/backend

COPY hosttrack-backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY hosttrack-backend/ .

# Final runtime image
FROM python:3.12-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/* \
    && useradd -m -u 1001 -s /bin/bash appuser

WORKDIR /app/backend

COPY --from=backend-builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=backend-builder /usr/local/bin /usr/local/bin
COPY --from=backend-builder /app/backend .

COPY --from=frontend-builder /app/frontend/dist ./static

RUN chown -R appuser:appuser /app

USER appuser

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:5000/api/health || exit 1

CMD ["python", "app.py"]
