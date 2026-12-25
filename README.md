# LedgerFlow

**A financial transaction processing platform built with Java, Spring Boot, React, and PostgreSQL.**

LedgerFlow is a personal software engineering project focused on financial systems, account management, transaction processing, data consistency, concurrency control, and reliable backend architecture.

The project progressively implements engineering practices commonly found in fintech and banking environments, with an emphasis on transactional integrity, maintainable architecture, and automated testing.

> **Disclaimer:** LedgerFlow is an educational project. It does not process real payments or manage real financial assets. The current demo API does not implement authentication and should not be used with sensitive or real financial data.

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
- Database transaction management with `@Transactional`.
- Pessimistic locking for concurrent transfers.
- Insufficient funds validation.
- Paginated transaction history endpoint.
- Integration tests with Testcontainers and PostgreSQL.
- Responsive React and TypeScript frontend.
- Financial dashboard with account and transaction metrics.
- Account listing and account creation interface.
- Internal transfers interface.
- Transaction history interface with pagination and search.
- Dashboard transaction overview and cash flow indicators.
- Automatic data refresh after successful transfers.
- Backend deployment on Render.
- Frontend deployment on Cloudflare Workers.

### In Progress / Planned

- Spring Security and authentication.
- User identity and account ownership authorization.
- Idempotency keys for transfer requests.
- Transaction status management.
- Apache Kafka integration.
- Transactional Outbox Pattern.
- Consumer idempotency.
- Retry mechanisms and Dead Letter Queues.
- OpenTelemetry instrumentation.
- Distributed tracing, metrics, and centralized observability.
- API documentation with OpenAPI/Swagger.
- CI/CD pipeline and load testing.

## Architecture

### Current Architecture

LedgerFlow currently follows a modular monolithic architecture.

```text
              React + TypeScript
                Vite / Frontend
                      |
                      | HTTPS / REST
                      |
                      v
               Spring Boot API
                   Java 25
                      |
              Spring Data JPA
                 Hibernate
                      |
                      v
                  PostgreSQL
                     Neon
```

The backend is responsible for account management, transfer processing, and transaction history. The frontend consumes the REST API and displays the financial information.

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

The transfer operation runs inside a database transaction.

Both account balance updates and transfer persistence share the same transaction, ensuring that the operation is atomic. Pessimistic locking and a consistent account-locking order help protect against concurrent updates and reduce deadlock risk.

This is the current synchronous implementation. Asynchronous event processing through Kafka and the Transactional Outbox Pattern is part of the planned architecture.

## Technology Stack

### Backend

- Java 25
- Spring Boot 4
- Spring Web
- Spring Data JPA
- Hibernate
- Bean Validation
- Spring Boot Actuator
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

- Spring Security
- OAuth 2.0 / OpenID Connect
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

Implemented features:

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

### 3. Transaction History

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/transfers` | Retrieve paginated transfer history |

The endpoint returns transfer records ordered by creation date when requested.

Example:

```http
GET /api/transfers?page=0&size=10&sort=createdAt,desc
```

The response uses Spring Data's paginated response structure, including:

- Transfer records.
- Total number of transactions.
- Total number of pages.
- Current page.
- Page size.

The frontend provides:

- Transaction history table.
- Transaction date and time.
- Source and destination account details.
- Transfer amounts.
- Transaction identifiers.
- Pagination controls.
- Search by account number, account holder, or transaction ID within the currently loaded page.
- Manual refresh.

### 4. Financial Dashboard

The dashboard displays financial indicators based on data retrieved from the backend.

Implemented components:

- Total balance across registered accounts.
- Total number of registered accounts.
- Total number of recorded transfers.
- Processed transfer volume.
- Transaction volume overview for the last seven days.
- Incoming and outgoing transfer volume indicators.
- Account and transaction data refresh.

The dashboard loads the latest 100 transfers for its transaction-based visualizations. The transaction count is retrieved from the paginated API response.

### 5. Frontend

The responsive React application currently provides:

- Financial dashboard.
- Account listing.
- Account creation.
- Internal account transfers.
- Transaction history.
- Pagination and transaction search.
- Account balance visualization.
- API integration with the Spring Boot backend.
- Responsive navigation and layouts.

## Roadmap

The roadmap prioritizes security, reliable transaction processing, asynchronous integration, and observability.

### Phase 1 — Account Management and Transaction Processing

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
- [x] Transfer entity and persistence.
- [x] Internal account transfer endpoint.
- [x] Debit and credit operations.
- [x] Database transaction management.
- [x] Atomic transfer operations.
- [x] Concurrency control.
- [x] Insufficient funds validation.
- [x] Integration tests.
- [x] Paginated transaction history API.
- [x] Transaction history frontend.
- [x] Responsive financial dashboard.

### Phase 2 — Authentication and Security

- [ ] Spring Security integration.
- [ ] Google OAuth 2.0 / OpenID Connect authentication.
- [ ] User identity and persistence.
- [ ] Account ownership model.
- [ ] Authorization rules for account access.
- [ ] Protection of account and transfer endpoints.
- [ ] Security-focused integration tests.

### Phase 3 — Idempotency and Transaction Reliability

- [ ] Idempotency keys for transfer requests.
- [ ] Persistent idempotency records.
- [ ] Safe response replay for repeated requests.
- [ ] Validation of request payloads associated with existing keys.
- [ ] Transaction status management.
- [ ] Idempotency and concurrency tests.

### Phase 4 — Asynchronous Processing

- [ ] Apache Kafka integration.
- [ ] Spring Kafka producers and consumers.
- [ ] Transfer completion events.
- [ ] Transactional Outbox Pattern.
- [ ] Outbox event publisher.
- [ ] Consumer idempotency.
- [ ] Retry policies.
- [ ] Dead Letter Queue.
- [ ] Integration and failure-recovery tests.

### Phase 5 — Observability

- [ ] OpenTelemetry instrumentation.
- [ ] Distributed tracing.
- [ ] Trace context propagation across Kafka messages.
- [ ] Metrics instrumentation.
- [ ] Structured logging.
- [ ] OpenTelemetry Collector.
- [ ] Jaeger integration.
- [ ] Prometheus integration.
- [ ] Grafana dashboards.

### Phase 6 — Quality and Delivery

- [x] Integration testing with Testcontainers.
- [ ] Expanded unit and integration test coverage.
- [ ] API documentation with OpenAPI/Swagger.
- [ ] Load testing.
- [ ] CI/CD pipeline with GitHub Actions.
- [ ] Architecture and deployment documentation.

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

From the repository root:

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

For local browser testing, make sure the backend CORS configuration allows the local frontend origin.

### 6. Run backend tests

From the repository root:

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
- Security and authorization as explicit architectural concerns.

## Author

**Bernard Diniz Bracco**

Software Engineer | Senior Systems Analyst

- [LinkedIn](https://www.linkedin.com/in/bernard-diniz-bracco/)
- [GitHub](https://github.com/bracco42)

---

*LedgerFlow is an ongoing personal project focused on learning, experimentation, and demonstrating software engineering practices in financial systems.*