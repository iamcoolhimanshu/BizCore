# BizCore - Centralized Business Platform API

Enterprise Spring Boot REST API Backend for **BizCore** (Enterprise Sales, Retail Sales & POS, Marketing, and Core RBAC/Setup).

---

## 🚀 Quick Start Guide

### Prerequisites
- **Java Development Kit (JDK)**: Java 8 or Java 11+
- **Apache Maven**: 3.6+ (or use the included `./mvnw` wrapper)
- **PostgreSQL Database**: Neon PostgreSQL (or PostgreSQL 14+)

---

## ⚙️ Configuration

Application settings and datasource configuration are located in:
`src/main/resources/application.properties`

```properties
server.port=9393
spring.datasource.url=jdbc:postgresql://<your-neon-host>:5432/neondb?sslmode=require&channel_binding=require
spring.datasource.username=neondb_owner
spring.datasource.password=...
```

---

## 📦 Build & Run

### 1. Build project:
```bash
./mvnw clean package -DskipTests
```
*(On Windows Command Prompt / PowerShell, use `mvnw.cmd clean package -DskipTests`)*

### 2. Run application:
```bash
./mvnw spring-boot:run
```
Or run the generated JAR:
```bash
java -jar target/surecrm-backend.jar
```

The server will start listening on port `9393` (or configured `server.port`).

---

## 📁 Project Structure

```
├── .mvn/                   # Maven wrapper configuration
├── src/
│   ├── main/
│   │   ├── java/           # Java source code:
│   │   │   └── com/realnet/
│   │   │       ├── config/         # Security, CORS, Swagger, FileUpload configs
│   │   │       ├── controller/     # REST API Controllers
│   │   │       ├── entity/         # JPA Domain Entities
│   │   │       ├── repository/     # Spring Data Repositories
│   │   │       ├── service/        # Business Logic Services
│   │   │       └── utils/          # Helper utilities & DTOs
│   │   └── resources/      # Application resources:
│   │       ├── application.properties  # App & DB configuration
│   │       ├── schema.sql              # Database schema definitions
│   │       ├── data.sql                # Initial master data
│   │       └── uploads/                # Branding assets, report HTML templates
│   └── test/               # Unit & Integration tests
├── pom.xml                 # Maven dependencies & build plugins
└── mvnw / mvnw.cmd         # Maven wrapper scripts
```

---

## 🌐 Modules Covered
- **Core CRM**: Leads, Accounts, Contacts, Deals, Pipelines & Opportunities
- **Field Service & Work Orders**: Field workflows, technician dispatch, attendance & geo-tracking
- **E-Commerce & Dealer Portal**: Ordering APIs, customer tickets, warranties & cart management
- **TMS & WMS**: Freight bookings, vehicle tracking, goods receipt notes & inventory management
- **POS & Billing**: Cash register, invoices, tax calculations & payment processing
