# TalentHive

TalentHive is a full-stack recruitment and hiring platform built with React, Spring Boot, and PostgreSQL.


## Project Status

🚧 **Under Development**

### Technology Stack

### Backend

- Java 22
- Spring Boot
- Maven
- Spring Web
- Spring Data JPA
- Bean Validation
- PostgreSQL Driver

### Planned Backend Technologies

- Spring Security
- JWT
- Role-Based Access Control

### Frontend

- React
- JavaScript
- React Router
- Axios

### Database

- PostgreSQL 16
- Docker
- Docker Compose
- Beekeeper Studio

### Development & Version Control

- Git
- GitHub
- GitHub Actions

---

# Project Architecture

TalentHive follows a simple modular-monolith architecture.

```text
React Frontend
      │
      ▼
REST API
      │
      ▼
Spring Boot Backend
      │
      ├── Controller
      ├── Service
      ├── Repository
      ├── Entity
      ├── DTO
      └── Configuration
      │
      ▼
PostgreSQL
```

The application will be expanded gradually as new recruitment features are implemented.

---

# Project Structure

```text
TalentHive/
│
├── backend/                    # Spring Boot backend
│   ├── .mvn/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   ├── mvnw
│   ├── mvnw.cmd
│   └── pom.xml
│
├── frontend/                   # React frontend
│
├── docker-compose.yml           # PostgreSQL Docker configuration
├── .env.example                 # Example environment configuration
├── .gitignore
└── README.md
```

---

# Prerequisites

Before setting up TalentHive, install the following:

| Tool | Required |
|---|---|
| Java | 22 |
| Maven | 3.9+ |
| Node.js | 24+ |
| npm | Included with Node.js |
| Docker Desktop | Latest stable version |
| Git | Latest stable version |

Verify the installations:

```powershell
java -version
mvn -version
node -v
npm -v
docker --version
git --version
```

---

# Clone the Repository

Clone the repository to your local machine:

```powershell
git clone https://github.com/Chandanpreetcp/TalentHive.git
```

Navigate into the project:

```powershell
cd TalentHive
```

Verify the repository:

```powershell
git status
```

You should see the repository on the `main` branch.

---

# Environment Configuration

TalentHive uses environment variables for local database configuration.

The repository contains:

```text
.env.example
```

## Create your local `.env`

From the project root:

```powershell
Copy-Item .env.example .env
```

Open the file:

```powershell
notepad .env
```

Set your local database password:

```properties
DB_HOST=localhost
DB_PORT=9433
DB_NAME=talenthive
DB_USERNAME=talenthive
DB_PASSWORD=your_local_database_password
```

Use your own local database password.


----


## Database Setup

TalentHive uses PostgreSQL 16 through Docker Compose.

### Start PostgreSQL

From the project root:

```powershell
docker compose up -d
```

Check that the container is running:

```powershell
docker ps
```

You should see:

```text
talenthive-postgres
```

PostgreSQL is exposed locally as:

| Setting | Value |
|---|---|
| Host | `localhost` |
| Port | `9433` |
| Database | `talenthive` |
| Username | `talenthive` |

### Verify PostgreSQL

Run:

```powershell
docker exec -it talenthive-postgres psql -U talenthive -d talenthive -c "SELECT current_database(), current_user;"
```

Expected result:

```text
current_database | current_user
-----------------+-------------
talenthive       | talenthive
```

---

## Backend Setup

Navigate to the backend:

```powershell
cd backend
```

### Configure Database Environment Variables


In PowerShell:

```powershell
$env:DB_HOST="localhost"
$env:DB_PORT="9433"
$env:DB_NAME="talenthive"
$env:DB_USERNAME="talenthive"
$env:DB_PASSWORD="your_local_database_password"
```

Replace `your_local_database_password` with local PostgreSQL database password.

### Run Backend Tests

From:

```text
TalentHive/backend
```

run:

```powershell
mvn clean test
```

All tests should pass before starting development work.

### Start the Backend

Run:

```powershell
mvn spring-boot:run
```

The backend will start on:

```text
http://localhost:8090
```

---

## Health Check

TalentHive currently provides a basic health endpoint.

### Endpoint

```http
GET /api/health
```

Open:
```

http://localhost:8090/api/health

```

Expected response:

```json
{
  "status": "UP",
  "service": "talenthive-backend"
}
```

This endpoint can be used to quickly verify that the backend is running correctly.

---

## Frontend Setup

The frontend directory will contain the React application.

Once the frontend is initialized:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm start
```

---


## Keeping Your Local Repository Updated

Before starting new work:

```powershell
git checkout main
git pull origin main
```

---

## Testing

### Backend

From the `backend` directory:

```powershell
mvn clean test
```

### Frontend

Once the frontend is implemented:

```powershell
npm test
```

Additional automated CI checks will be added as the project progresses.

---

## Local Development Services

| Service | Address |
|---|---|
| Backend | `http://localhost:8090` |
| Backend Health | `http://localhost:8090/api/health` |
| PostgreSQL | `localhost:9433` |

The frontend development port will be documented after frontend setup.

---

## Troubleshooting

### PostgreSQL Container Is Not Running

Check:

```powershell
docker ps
```

Start it:

```powershell
docker compose up -d
```

### Backend Cannot Connect to PostgreSQL

Verify the database container:

```powershell
docker ps
```

Verify the environment variables:

```powershell
$env:DB_HOST
$env:DB_PORT
$env:DB_NAME
$env:DB_USERNAME
$env:DB_PASSWORD
```

Expected non-secret values:

```text
localhost
9433
talenthive
talenthive
```

Make sure the password matches the PostgreSQL user's actual password.

### Backend Health Endpoint Returns 404

Make sure the Spring Boot application is running and verify:

```text
http://localhost:8090/api/health
```

Also check the backend console for startup errors.

### Port 9433 Is Already in Use

Check which process/container is using the port:

```powershell
docker ps
```

If another application is using the port, resolve the conflict before starting TalentHive's PostgreSQL container.

---

### Port 8090 Is Already in Use


Check which application is using port 8090 and stop it before starting the TalentHive backend.

---

### Security Notes

Never commit:
```
.env

or any file containing:

Database passwords

JWT secrets

API keys

Cloud credentials

Access tokens

Other private credentials
```

Use .env.example to document required environment variables without exposing their real values.


TalentHive progress tracker
https://docs.google.com/spreadsheets/d/12Z0OGBS0JeFeda0b2CTNp8uL-hk_idWIIRTYuchEyiI/edit?gid=0#gid=0
---

