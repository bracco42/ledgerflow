# LedgerFlow

**A financial transaction processing platform built with Java, Spring Boot, React, and PostgreSQL.**

LedgerFlow is a personal software engineering project focused on financial systems, transaction processing, ledger consistency, distributed architectures, and observability.

The goal is to progressively build a simulated financial platform using engineering practices and technologies commonly found in fintech and banking environments.

> **Disclaimer:** LedgerFlow is an educational project. It does not process real payments or manage real financial assets.

## Project Status

**Currently implemented**
- Spring Boot REST API.
- Account creation and retrieval.
- PostgreSQL database integration.
- Input validation and centralized exception handling.
- Docker-based backend packaging.
- Public backend deployment on Render.
- React and TypeScript frontend.
- Dashboard consuming account data from the backend.
- Cloudflare Workers deployment.
- CORS configuration for frontend/backend communication.

**In development / planned**
- Transaction API.
- Debit and credit operations.
- Internal account transfers.
- Double-entry ledger.
- Transaction history and balance tracking.
- Idempotency and concurrency control.
- Kafka-based asynchronous processing.
- Retry mechanism and Dead Letter Queue (DLQ).
- Transactional Outbox Pattern.
- OpenTelemetry instrumentation.
- Distributed tracing, metrics, and centralized observability.

## Architecture

The project is evolving incrementally, starting with a modular backend and progressively introducing asynchronous processing and distributed components.

### Current architecture

```text
                  ┌──────────────────────┐
                  │      React UI        │
                  │   TypeScript / Vite  │
                  └──────────┬───────────┘
                             │
                             │ HTTPS / REST
                             ▼
                  ┌──────────────────────┐
                  │    Spring Boot API   │
                  │       Java 25        │
                  └──────────┬───────────┘
                             │
                             │ Spring Data JPA
                             ▼
                  ┌──────────────────────┐
                  │     PostgreSQL       │
                  │       Neon           │
                  └──────────────────────┘
```

### Target architecture

```text
                  ┌──────────────────────┐
                  │      React UI        │
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │     Payment API      │
                  │  Spring Boot / REST  │
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │   PostgreSQL         │
                  │  Transaction +       │
                  │  Transactional       │
                  │  Outbox              │
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │        Kafka         │
                  │   Event Streaming    │
                  └──────────┬───────────┘
                             │
               ┌─────────────┼─────────────┐
               ▼             ▼             ▼
        ┌────────────┐ ┌────────────┐ ┌────────────┐
        │ Transaction│ │   Ledger   │ │Notification│
        │  Processor │ │  Service   │ │  Service   │
        └────────────┘ └────────────┘ └────────────┘

                  Observability Layer
             OpenTelemetry / Jaeger /
                 Prometheus / Grafana
```

*The target architecture represents planned evolution, not the current implementation.*

## Technology Stack

### Backend
- Java 25
- Spring Boot 4
- Spring Web
- Spring Data JPA
- Hibernate
- Maven
- Bean Validation

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React

### Database
- PostgreSQL
- Neon

### Infrastructure and Deployment
- Docker
- Docker Compose
- Render — backend hosting
- Cloudflare Workers — frontend hosting
- GitHub — source code and version control

### Planned Technologies
- Apache Kafka — asynchronous event processing.
- OpenTelemetry — instrumentation and telemetry collection.
- Jaeger — distributed tracing.
- Prometheus — metrics collection.
- Grafana — monitoring and dashboards.
- JUnit and Mockito — automated testing.
- Testcontainers — integration testing with real infrastructure.

## Implemented Features

### Account Management API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/accounts` | Create an account |
| GET | `/api/accounts` | Retrieve all accounts |
| GET | `/api/accounts/{id}` | Retrieve an account by ID |
| GET | `/actuator/health` | Application health status |

### Account Creation

Example request:

```json
{
  "accountNumber": "ACC001",
  "accountHolder": "John Doe",
  "initialBalance": 1000.00
}
```

The API currently supports:
- Unique account numbers.
- UUID-based account identifiers.
- Balance validation.
- Request validation.
- Centralized exception handling.
- HTTP 409 for duplicate account numbers.
- HTTP 404 for accounts not found.
- HTTP 400 for invalid requests.

## Roadmap

### Phase 1 — Account Management API
- [x] Spring Boot application.
- [x] Account entity and repository.
- [x] Account creation endpoint.
- [x] Account retrieval endpoints.
- [x] Input validation.
- [x] Centralized exception handling.
- [x] PostgreSQL integration.
- [x] Docker configuration.
- [x] Backend deployment.
- [x] Frontend deployment.
- [x] Frontend/backend API integration configuration.

### Phase 2 — Transaction Processing
- [ ] Transaction entity and persistence.
- [ ] Create transaction endpoint.
- [ ] Debit and credit operations.
- [ ] Internal account transfers.
- [ ] Transaction status management.
- [ ] Transaction history.
- [ ] Idempotency keys.
- [ ] Database transaction management.
- [ ] Concurrency control.
- [ ] Automated integration tests.

### Phase 3 — Ledger and Financial Consistency
- [ ] Double-entry bookkeeping.
- [ ] Debit and credit entries.
- [ ] Immutable ledger records.
- [ ] Balance reconciliation.
- [ ] Atomic transfer operations.
- [ ] Financial consistency tests.

### Phase 4 — Asynchronous Processing
- [ ] Apache Kafka integration.
- [ ] Event-driven transaction processing.
- [ ] Kafka producers and consumers.
- [ ] Retry policies.
- [ ] Dead Letter Queue.
- [ ] Transactional Outbox Pattern.
- [ ] Consumer idempotency.

### Phase 5 — Observability
- [ ] OpenTelemetry integration.
- [ ] Distributed tracing.
- [ ] Metrics instrumentation.
- [ ] Structured logging.
- [ ] Jaeger integration.
- [ ] Prometheus integration.
- [ ] Grafana dashboards.

### Phase 6 — Quality and Reliability
- [ ] Unit testing.
- [ ] Integration testing.
- [ ] Testcontainers.
- [ ] Load testing.
- [ ] API documentation with OpenAPI/Swagger.
- [ ] CI/CD pipeline.

## Running Locally

### Prerequisites

- Java 25
- Docker
- Docker Compose
- Node.js and npm

### 1. Clone the repository

```bash
git clone https://github.com/bracco42/ledgerflow.git
cd ledgerflow
```

### 2. Configure environment variables

Configure the database connection using environment variables:

```bash
export DB_URL="jdbc:postgresql://localhost:5432/ledgerflow"
export DB_USERNAME="ledgerflow"
export DB_PASSWORD="your_local_password"
```

Do not commit credentials or `.env` files.

### 3. Start PostgreSQL

```bash
docker compose up -d
```

### 4. Start the backend

```bash
./mvnw spring-boot:run
```

Backend default address:

```text
http://localhost:8080
```

### 5. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0
```

Frontend default address:

```text
http://localhost:5173
```

### 6. Run backend tests

```bash
./mvnw clean test
```

### 7. Build the frontend

```bash
cd frontend
npm run build
```

## Deployment

| Component | Platform |
|---|---|
| Frontend | Cloudflare Workers |
| Backend | Render |
| Database | Neon PostgreSQL |
| Source Code | GitHub |

Public frontend:

https://ledgerflow.bracco42.workers.dev/

Backend API:

https://ledgerflow-x1x4.onrender.com/

## Engineering Principles

The project is designed around important financial software engineering principles:

- Data consistency and integrity.
- Idempotent operations.
- Atomic database transactions.
- Reliable event processing.
- Separation of concerns.
- Clear API contracts.
- Centralized error handling.
- Automated testing.
- Observability and troubleshooting.
- Incremental architectural evolution.

## Author

**Bernard Diniz Bracco**

Software Engineer | Senior Systems Analyst

[LinkedIn](https://www.linkedin.com/in/bernard-diniz-bracco/)

[GitHub](https://github.com/bracco42)

---

*LedgerFlow is an ongoing personal project for learning, experimentation, and demonstrating software engineering practices in financial systems.*
