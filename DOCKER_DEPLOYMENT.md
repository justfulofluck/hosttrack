# HostTrack Docker Deployment Guide

This guide explains how to deploy HostTrack using Docker containers and push them to Docker Hub.

## Prerequisites

- Docker installed and running
- Docker Hub account
- Docker CLI logged in (`docker login`)

## Local Testing

### 1. Build and run containers locally:
```bash
docker-compose up --build
```

### 2. Test the application:
- Frontend: http://localhost:80
- Backend API: http://localhost:5000/api/health

### 3. Stop containers:
```bash
docker-compose down
```

## Docker Hub Deployment

### 1. Configure deployment script:
Edit `deploy-dockerhub.sh` and update:
```bash
DOCKER_HUB_USERNAME="your-actual-dockerhub-username"
```

### 2. Run deployment script:
```bash
./deploy-dockerhub.sh
```

### 3. Update production compose file:
Edit `docker-compose.prod.yml` and replace `YOUR_DOCKERHUB_USERNAME` with your actual Docker Hub username.

## Production Deployment

### 1. Pull and run with Docker Hub images:
```bash
# Use the production compose file
docker-compose -f docker-compose.prod.yml up -d
```

### 2. Set environment variables:
Create a `.env` file:
```env
MAIL_USER=your-email@gmail.com
MAIL_PASSWORD=your-app-password
GEMINI_API_KEY=your-gemini-api-key
```

## Container Architecture

### Backend Container (`hosttrack-backend`)
- **Base Image**: Python 3.12-slim
- **Port**: 5000
- **Health Check**: `/api/health`
- **Environment**: Production Flask app

### Frontend Container (`hosttrack-frontend`)
- **Base Image**: Nginx Alpine (multi-stage build)
- **Port**: 80
- **Health Check**: Root path
- **Features**: Gzip compression, static asset caching

## Volumes

- `hosttrack-db`: SQLite database persistence
- `hosttrack-uploads`: Company logo uploads
- `hosttrack-logs`: Application logs

## Networking

- **Network**: `hosttrack-network` (bridge)
- **Frontend → Backend**: Nginx proxies `/api/*` to backend

## Security Considerations

- Environment variables for sensitive data
- Read-only filesystem where possible
- Non-root user execution (future improvement)
- Health checks for container monitoring

## Scaling Notes

This single-container setup is suitable for:
- Development environments
- Small production deployments (1-10 users)
- Testing and demonstration

For larger deployments, consider:
- PostgreSQL instead of SQLite
- Load balancing with multiple containers
- Container orchestration (Kubernetes/Docker Swarm)
- External logging and monitoring

## Troubleshooting

### Container won't start:
```bash
docker-compose logs [service-name]
```

### Health check failing:
```bash
docker exec -it [container-name] curl localhost:[port]/api/health
```

### Permission issues:
```bash
sudo chown -R $USER:$USER ./hosttrack-backend/static/uploads/
```

## Next Steps

1. Replace SQLite with PostgreSQL for better scalability
2. Add Redis for caching and session storage
3. Implement proper logging and monitoring
4. Set up CI/CD pipeline for automated deployments
5. Add HTTPS/TLS termination