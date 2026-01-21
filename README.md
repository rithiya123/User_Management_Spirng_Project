# User Management System with Service Recovery

## Project Overview
A microservices-based user management system with JWT authentication, service recovery mechanisms, circuit breaker pattern, and React frontend.

## Architecture
- **Auth Service**: JWT-based authentication & authorization
- **Recovery Service**: Service recovery, retry mechanisms, circuit breaker
- **Profile Service**: Business service for user profiles
- **Frontend**: React application with real-time monitoring

## Technologies
- Java 17, Spring Boot 3.1.5
- Spring Security, JWT
- PostgreSQL, JPA/Hibernate
- Docker, Docker Compose
- React 18, Material-UI

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Java 17 (optional, for local development)
- Node.js 18+ (optional, for frontend)

### Running with Docker
```bash
# Clone and navigate to project
git clone <repository>
cd user-management-recovery

# Build and run all services
docker-compose up --build

# Run in background
docker-compose up -d --build