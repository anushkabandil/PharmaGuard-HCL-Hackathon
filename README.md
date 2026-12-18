# PharmaGuard — Smart Pharmacy Inventory & Expiry Management

PharmaGuard is a full-stack pharmacy inventory management application that helps small pharmacies maintain medicine records, manage individual batches, track expiry dates, record sales, and monitor stock levels. It automatically selects eligible batches using First-Expired, First-Out (FEFO) and prevents expired medicines from being sold.

Built as a focused MVP for the LNCT–HCL Mini Hackathon, the application combines a React dashboard, a Spring Boot REST API, and a MySQL database.

## Features

| Module | Capabilities |
| --- | --- |
| Administrator authentication | Secure login, logout, session management, BCrypt password hashing |
| Dashboard | Medicine count, sellable stock, low-stock alerts, upcoming expiries, daily revenue |
| Medicine management | Add, update, retrieve and search medicines; configure stock thresholds |
| Batch management | Maintain batch numbers, quantities, prices and expiry dates; prevent duplicate batch numbers for a medicine |
| Sales | Select medicines, create multi-item sales, generate batch-level receipts, automatically reduce stock |
| Inventory protection | FEFO allocation, expired-stock exclusion, insufficient-stock prevention, transactional rollback |
| Alerts | Low-stock medicines, approaching-expiry batches and expired batches |
| Reports | Daily transaction count, units sold, total revenue and individual sale receipt lookup |

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, JavaScript, React Router, Axios, Lucide React, CSS |
<<<<<<< HEAD
| Backend | Java 22, Spring Boot 4.2.x, Spring MVC, Spring Data JPA, Hibernate |
=======
| Backend | Java 21, Spring Boot 4.2.x, Spring MVC, Spring Data JPA, Hibernate |
>>>>>>> 4016a67cbd5976740a618bf0cd6b5b0d7873e655
| Security | Spring Security, BCrypt, server-side sessions, CSRF protection, CORS |
| Database | MySQL 8 |
| Development | Maven, npm, Postman, IntelliJ IDEA, VS Code, Git |

## Application Architecture

```mermaid
flowchart LR
    A[Administrator] --> B[React frontend]
    B -->|HTTPS or local HTTP / JSON + session cookie| C[Spring Security]
    C --> D[REST controllers]
    D --> E[Service layer]
    E --> F[Spring Data JPA repositories]
    F --> G[(MySQL)]
    G --> F
    F --> E
    E --> D
    D -->|Response DTOs| B
```

- **Controllers** receive and validate requests and expose REST endpoints.
- **Services** enforce inventory, expiry, sale and reporting rules.
- **Repositories** handle database persistence and locking.
- **DTOs** separate API request/response models from the database entities.
- **Exception handling** provides meaningful HTTP status codes and errors for controller-level failures.

## Database Design

The application uses five core tables.

```mermaid
erDiagram
    MEDICINES ||--o{ BATCHES : contains
    BATCHES ||--o{ SALE_DETAILS : allocated_to
    SALES ||--o{ SALE_DETAILS : includes

    ADMINS {
        bigint id PK
        varchar username UK
        varchar password
    }
    MEDICINES {
        bigint id PK
        varchar name
        varchar manufacturer
        varchar category
        int low_stock_threshold
    }
    BATCHES {
        bigint id PK
        bigint medicine_id FK
        varchar batch_number
        int quantity
        decimal price
        date expiry_date
    }
    SALES {
        bigint id PK
        datetime sale_date
        decimal total_amount
    }
    SALE_DETAILS {
        bigint id PK
        bigint sale_id FK
        bigint batch_id FK
        int quantity
        decimal unit_price
        decimal subtotal
    }
```

- The `admins` table is independent and stores hashed administrator credentials.
- A medicine can have multiple batches with different prices and expiry dates.
- The combination of `medicine_id` and `batch_number` is unique.
- Each sale contains one or more sale details, which reference the actual batches used.
- Sale details preserve the original selling price, so later batch-price changes do not alter historical revenue calculations.

## Project Structure

```text
pharmacy/
├── pom.xml
├── src/
│   └── main/
│       ├── java/com/example/pharmacy/
│       │   ├── PharmacyApplication.java
│       │   ├── config/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── exception/
│       │   ├── repository/
│       │   └── service/
│       └── resources/
│           └── application.properties
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   └── UI.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Medicines.jsx
│   │   │   ├── Sales.jsx
│   │   │   ├── Alerts.jsx
│   │   │   └── Reports.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── utils.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Getting Started

### Prerequisites

<<<<<<< HEAD
- Java 22 (the version used for this project)
=======
- Java 21 (the version used for this project)
>>>>>>> 4016a67cbd5976740a618bf0cd6b5b0d7873e655
- Maven or the Maven Wrapper included with the project
- MySQL Server 8
- Node.js compatible with Vite 8: Node 20.19.x or newer in the 20.x release line, or Node 22.12+
- npm

### 1. Prepare MySQL

Start the MySQL server and execute the following query using MySQL Workbench:

```sql
CREATE DATABASE IF NOT EXISTS pharmacy_db;
USE pharmacy_db;
```

Hibernate creates or updates the entity tables during local development when `ddl-auto=update` is enabled.

### 2. Configure the backend

Open `src/main/resources/application.properties` and configure the connection and development settings. The following is a suggested environment-variable-based configuration:

```properties
spring.application.name=pharmacy
server.port=8080

spring.datasource.url=jdbc:mysql://localhost:3306/pharmacy_db
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
spring.jpa.show-sql=false

app.admin.username=${PHARMACY_ADMIN_USERNAME:admin}
app.admin.password=${PHARMACY_ADMIN_PASSWORD:}

server.servlet.session.timeout=30m
server.servlet.session.cookie.http-only=true
server.servlet.session.cookie.same-site=lax
```

Set the following environment variables with your own values. In IntelliJ IDEA, use **Run → Edit Configurations → Environment variables**. If running from a terminal, set them in that terminal before starting Spring Boot.

**Windows PowerShell:**

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
$env:PHARMACY_ADMIN_USERNAME = "admin"
$env:PHARMACY_ADMIN_PASSWORD = "your_own_strong_admin_password"
```

The password used by the admin initializer must contain at least 12 characters and must not exceed BCrypt's 72-byte limit. The initializer runs only when the administrator table is empty; changing environment variables does not reset an existing administrator's password. Never commit real database or administrator passwords.

### 3. Start the backend

From the root of the backend project, use the Maven Wrapper if it is included:

```powershell
.\mvnw.cmd spring-boot:run
```

Alternatively, if Maven is installed:

```bash
mvn spring-boot:run
```

You can also run `PharmacyApplication.java` directly from IntelliJ IDEA.

The backend should start at:

**http://localhost:8080**

### 4. Start the React frontend

Open a second terminal in the root project directory:

```bash
cd frontend
npm install
npm run dev -- --port 5173 --strictPort
```

If you already have a valid `package-lock.json`, you may use `npm ci` for a reproducible install.

The frontend is available at:

**http://localhost:5173**

> Use `localhost` consistently. The backend's CORS settings allow the local React origin on port 5173 and permit session cookies. Opening the backend root directly can return 401 because the backend serves protected APIs rather than the React homepage.

### 5. Sign in

Use the administrator username and password configured in Step 2. Both Spring Boot and MySQL must remain running while using the React application.

## REST API Reference

**Base URL:** `http://localhost:8080/api`

All pharmacy operations require an authenticated administrator session. State-changing requests require a valid CSRF token.

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/auth/csrf` | Obtain the CSRF token |
| POST | `/auth/login` | Authenticate the administrator |
| GET | `/auth/me` | Retrieve the current authenticated user |
| POST | `/auth/logout` | Invalidate the authenticated session |

### Medicines

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/medicines` | Create a medicine |
| GET | `/medicines` | Retrieve all medicines |
| GET | `/medicines?name=para` | Search by medicine name |
| GET | `/medicines/{id}` | Retrieve medicine details |
| PUT | `/medicines/{id}` | Update medicine |
| GET | `/medicines/low-stock` | Retrieve medicines at or below the stock threshold |

### Batches

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/medicines/{medicineId}/batches` | Add a batch |
| GET | `/medicines/{medicineId}/batches` | Retrieve batches for a medicine |
| PUT | `/medicines/{medicineId}/batches/{batchId}` | Update a batch |
| GET | `/medicines/expiring?days=30` | Retrieve batches expiring within the specified number of days |
| GET | `/medicines/expired` | Retrieve expired batches |

### Sales and Reports

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/sales` | Create a sale and automatically reduce stock |
| GET | `/sales/{id}` | Retrieve a sale and its batch-level receipt |
| GET | `/reports/daily-sales` | Retrieve today's sales summary |
| GET | `/reports/daily-sales?date=YYYY-MM-DD` | Retrieve the selected day's sales summary |

## Sample API Requests

For POST and PUT operations, send JSON with `Content-Type: application/json`. When using Postman, include the current CSRF token and keep the session cookie enabled.

### Add a medicine

`POST /api/medicines`

```json
{
  "name": "Paracetamol 500mg",
  "manufacturer": "Cipla",
  "category": "Pain Relief",
  "lowStockThreshold": 10
}
```

### Add a batch

`POST /api/medicines/1/batches`

```json
{
  "batchNumber": "B101",
  "quantity": 50,
  "price": 25.00,
  "expiryDate": "2027-06-30"
}
```

Use the medicine ID returned from the create-medicine endpoint. The date is illustrative; choose an appropriate future expiry date when testing.

### Create a sale

`POST /api/sales`

```json
{
  "items": [
    {
      "medicineId": 1,
      "quantity": 5
    }
  ]
}
```

The frontend sends only medicine IDs and requested quantities. The backend selects batches, validates availability, calculates the final price, updates stock and returns a receipt.

### Daily sales report (example response)

`GET /api/reports/daily-sales`

```json
{
  "date": "2026-12-17",
  "totalTransactions": 1,
  "totalQuantitySold": 5,
  "totalRevenue": 125.00
}
```

## Authentication Flow

1. The frontend requests a CSRF token from `GET /api/auth/csrf`.
2. It sends the administrator's username and password to `POST /api/auth/login`, including the returned token header and session cookie.
3. Spring Security verifies the credentials against the BCrypt hash and establishes an authenticated session.
4. Subsequent API requests include the `JSESSIONID` cookie; Axios obtains a fresh CSRF token before state-changing requests.
5. The session is invalidated on logout or expiration.

When testing with Postman, fetch a new CSRF token after successful login before making further POST or PUT requests. Use **No Auth** rather than Bearer Token authentication.

## Inventory and Sale Processing

PharmaGuard uses **First-Expired, First-Out (FEFO)** to allocate non-expired medicine batches in increasing order of expiry date. If two batches share an expiry date, their IDs provide a deterministic tie-breaker.

```mermaid
flowchart TD
    A[Create sale request] --> B[Validate requested medicines and quantities]
    B --> C[Lock eligible batches in expiry order]
    C --> D{Sufficient non-expired stock?}
    D -->|No| E[Reject sale and roll back]
    D -->|Yes| F[Allocate quantities and calculate prices]
    F --> G[Reduce batch stock]
    G --> H[Save sale and sale details]
    H --> I[Commit transaction and return receipt]
```

### Example

A customer requests 12 units of a medicine.

| Batch | Initial quantity | Unit price | Status | Quantity sold |
| --- | ---: | ---: | --- | ---: |
| B101 | 5 | ₹20 | Earliest valid expiry | 5 |
| B102 | 10 | ₹22 | Later valid expiry | 7 |
| B103 | 100 | ₹10 | Expired | 0 |

- **Total sale:** (5 × ₹20) + (7 × ₹22) = ₹254
- **Remaining sellable stock:** 3 units
- **Expired stock:** 100 units, unchanged and unavailable for sale

The service uses transaction boundaries and pessimistic stock locking to avoid partial sales and reduce concurrency conflicts. A batch is considered valid through its recorded expiry date in the current implementation. Both expiry checks and daily reports use the backend's local date/time.

## Error Handling

| HTTP status | Typical meaning |
| --- | --- |
| 200 OK | Successful retrieval or update |
| 201 Created | Medicine, batch or sale created |
| 204 No Content | Logout succeeded |
| 400 Bad Request | Validation or malformed input |
| 401 Unauthorized | Invalid credentials or unauthenticated access |
| 403 Forbidden | Missing/invalid CSRF token or denied permission |
| 404 Not Found | Requested entity does not exist |
| 409 Conflict | Duplicate batch, insufficient stock or concurrent update conflict |
| 500 Internal Server Error | Unexpected backend failure |

The global exception handler formats controller and service errors. Security filter errors can have a different response structure.

## Testing Checklist

Use an isolated development database or test medicines. Choose expiry dates relative to the day of testing: one batch expiring soon, one expiring later and one already expired.

- [ ] Administrator login and authenticated session restoration after refresh
- [ ] Invalid credentials and unauthorized API access
- [ ] Add, update, retrieve and search medicines
- [ ] Add and update batches; reject duplicate batch numbers
- [ ] Low-stock alerts based on non-expired stock
- [ ] Expiring and expired batch alerts
- [ ] Sale creation and FEFO batch allocation
- [ ] Automatic stock reduction and persisted sale receipt
- [ ] Insufficient-stock rejection and rollback
- [ ] Expired medicine sale prevention
- [ ] Daily transaction count, quantity and revenue totals
- [ ] Sale receipt lookup by ID
- [ ] Logout and access protection
- [ ] Concurrent sale attempts against the same batch

Build the frontend from its own directory:

```bash
cd frontend
npm run build
```

The test checklist is intended for local verification; a successful build alone does not demonstrate that every API or concurrent transaction works.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `Unknown database 'pharmacy_db'` | Create the database and verify the datasource URL. |
| npm `ENOENT` for `package.json` | Run npm commands inside the `frontend` directory. |
| Default Vite starter page | Ensure `frontend/src/App.jsx` and other source files were replaced, saved and reloaded. |
| 401 at `localhost:8080` | Access the frontend on port 5173 or authenticate before calling protected APIs. |
| 403 on login or POST/PUT requests | Obtain the CSRF token using the same session cookie and use the returned token header. |
| Browser CORS error | Confirm the frontend runs on `http://localhost:5173` and the backend is running on port 8080. |
| Tables are missing | Verify entity package scanning, datasource configuration, `ddl-auto`, and restart Spring Boot. |
| Admin credentials changed but login still fails | The initializer only creates an account if the admins table is empty. Use the account's existing password or implement a controlled reset. |

## Current Scope and Future Improvements

PharmaGuard is a single-administrator inventory MVP. It does not yet include multiple pharmacy locations, supplier/purchase-order workflows, payment integrations or patient records.

Potential future improvements:

- Inventory adjustment records, audit logging and version checks for manual stock updates.
- Multi-user role management and separate pharmacy locations.
- Purchase and supplier management.
- Exportable sales reports and printable sale receipts.
- Automated integration and concurrency tests.
- Managed database migrations, HTTPS, secure cookies, backups and observability for production deployments.

For a production deployment, replace Hibernate schema updates with versioned database migrations, enable HTTPS and secure session cookies, define the deployed frontend origin explicitly, and store credentials outside source control.

## Source Control

Before committing, exclude generated output and local secrets such as:

```gitignore
target/
node_modules/
dist/
.env
.env.*
!.env.example
*.log
.idea/
.vscode/
```

Commit the source files, Maven configuration, frontend package manifest and package lock file. Do not commit actual credentials.

---

PharmaGuard — Smart Pharmacy Inventory & Expiry Management
