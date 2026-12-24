# LedgerFlow

**A financial transaction processing platform built with Java, Spring Boot, React, and PostgreSQL.**

LedgerFlow is a personal software engineering project focused on financial systems, account management, transaction processing, data consistency, concurrency control, and reliable backend architecture.

The project progressively implements concepts and engineering practices commonly found in fintech and banking environments.

> **Disclaimer:** LedgerFlow is an educational project. It does not process real payments or manage real financial assets.

## Live Demo

- **Frontend:** https://ledgerflow.bracco42.workers.dev/
- **Backend API:** https://ledgerflow-x1x4.onrender.com/
- **Repository:** https://github.com/bracco42/ledgerflow

## Project Status

### Implemented

- Spring Boot REST API.
- Account creation and retrieval.
- PostgreSQL database integration.
- UUID v7 account and transfer identifiers.
- Input validation and centralized exception handling.
- Atomic internal account transfers.
- Database transaction management.
- Pessimistic locking for concurrent transfers.
- Insufficient funds validation.
- Integration tests with Testcontainers.
- React and TypeScript frontend.
- Dashboard displaying account information from the backend.
- Account creation interface.
- Internal transfers interface.
- Automatic account balance refresh after successful transfers.
- Backend deployment on Render.
- Frontend deployment on Cloudflare Workers.

### Planned

- Double-entry bookkeeping and immutable ledger entries.
- Transaction history.
- Idempotency keys.
- Apache Kafka integration.
- Transactional Outbox Pattern.
- Retry mechanisms and Dead Letter Queues.
- OpenTelemetry instrumentation.
- Distributed tracing, metrics, and centralized observability.
- CI/CD pipeline and load testing.

## Architecture

### Current Architecture

```text
             React + TypeScript
                 Vite / UI
                     |
                     | HTTPS / REST
                     |
                     v
              Spring Boot API
                  Java 25
                     |
             Spring Data JPA
                     |
                     v
                PostgreSQL
                   Neon
```

The backend handles account management and internal transfers, while the frontend consumes the REST API.

### Transfer Processing Flow

```text
        User initiates transfer
                  |
                  v
          Transfer REST API
                  |
                  v
          Transfer Service
                  |
          Validate request
                  |
                  v
       Lock accounts in stable
            UUID order
                  |
                  v
        Check available balance
                  |
                  v
        Debit source account
                  |
                  v
       Credit destination account
                  |
                  v
         Persist transfer record
                  |
                  v
        Commit database transaction
```

The transfer operation runs inside a database transaction. Account locking and transactional consistency help prevent concurrent operations from producing inconsistent balances.

*This is the current synchronous implementation. Asynchronous event processing is part of the planned architecture.*

## Technology Stack

### Backend

- Java 25
- Spring Boot 4
- Spring Web
- Spring Data JPA
- Hibernate
- Bean Validation
- Maven

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React

### Database

- PostgreSQL
- Neon

### Testing

- JUnit
- Spring Boot Test
- Testcontainers
- PostgreSQL container for integration testing

### Infrastructure and Deployment

- Docker
- Docker Compose
- Render — backend hosting
- Cloudflare Workers — frontend hosting
- GitHub — source code and version control

### Planned Technologies

- Apache Kafka
- OpenTelemetry
- Jaeger
- Prometheus
- Grafana

## Implemented Features

### 1. Account Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/accounts` | Create an account |
| GET | `/api/accounts` | Retrieve all accounts |

Account creation supports an initial balance for demonstration and account initialization purposes.

Example request:

```json
{
  "accountNumber": "ACC001",
  "accountHolder": "John Doe",
  "initialBalance": 1000.00
}
```

Features:

- Unique account numbers.
- UUID v7 identifiers.
- Initial balance validation.
- Request validation.
- Centralized exception handling.

### 2. Internal Account Transfers

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/transfers` | Transfer funds between accounts |

Example request:

```json
{
  "sourceAccountId": "SOURCE-ACCOUNT-UUID",
  "destinationAccountId": "DESTINATION-ACCOUNT-UUID",
  "amount": 150.00
}
```

The endpoint returns the created transfer, including its identifier, source account, destination account, amount, and creation timestamp.

Implemented business rules:

- Source and destination accounts must exist.
- Source and destination accounts must be different.
- Transfer amounts must be positive.
- Amounts support a maximum of two decimal places.
- Transfers are rejected when the source account has insufficient funds.
- Source and destination account updates are performed atomically.
- Account locking is performed in a stable UUID order to reduce deadlock risk.
- Transfer persistence and balance updates share the same database transaction.

Insufficient funds return HTTP 422.

Other errors are handled through centralized exception handling, including invalid requests and accounts not found.

### 3. Frontend

The React application currently provides:

- Financial dashboard.
- Account listing.
- Account creation.
- Internal account transfers.
- Account balance visualization.
- API integration with the Spring Boot backend.

The dashboard uses actual backend account data. Transaction history and other unfinished features are not represented as real financial data.

## Roadmap

### Phase 1 — Account Management API

- [x] Spring Boot application.
- [x] Account entity and repository.
- [x] Account creation endpoint.
- [x] Account retrieval endpoint.
- [x] Input validation.
- [x] Centralized exception handling.
- [x] PostgreSQL integration.
- [x] Docker configuration.
- [x] Backend deployment.
- [x] Frontend deployment.

### Phase 2 — Transaction Processing

- [x] Transfer entity and persistence.
- [x] Internal account transfer endpoint.
- [x] Debit and credit operations.
- [x] Database transaction management.
- [x] Atomic transfer operations.
- [x] Concurrency control.
- [x] Insufficient funds validation.
- [x] Integration tests.

- [ ] Transaction history.
- [ ] Idempotency keys.
- [ ] Transaction status management.

### Phase 3 — Ledger and Financial Consistency

- [ ] Double-entry bookkeeping.
- [ ] Debit and credit ledger entries.
- [ ] Immutable ledger records.
- [ ] Balance reconciliation.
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

- [ ] Expanded unit test coverage.
- [x] Integration testing with Testcontainers.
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

Use the credentials configured for your local PostgreSQL instance.

Never commit credentials or `.env` files.

### 3. Start PostgreSQL

```bash
docker compose up -d postgres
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

The frontend uses `VITE_API_URL` to configure the backend API address.

**Note:** The current CORS configuration allows the deployed frontend origin. For browser-based local testing, the local frontend origin must be explicitly allowed in the appropriate development configuration.

### 6. Run backend tests

```bash
./mvnw clean test
```

Docker must be available for Testcontainers integration tests.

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

## Engineering Principles

LedgerFlow is designed around the following software engineering principles:

- Data consistency and integrity.
- Atomic database transactions.
- Concurrency control.
- Separation of concerns.
- Clear API contracts.
- Centralized exception handling.
- Automated integration testing.
- Reliable transaction processing.
- Incremental architectural evolution.

## Author

**Bernard Diniz Bracco**

Software Engineer | Senior Systems Analyst

- [LinkedIn](https://www.linkedin.com/in/bernard-diniz-bracco/)
- [GitHub](https://github.com/bracco42)

---

*LedgerFlow is an ongoing personal project focused on learning, experimentation, and demonstrating software engineering practices in financial systems.*