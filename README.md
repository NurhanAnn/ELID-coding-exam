## Mini Device Management System

### Run
docker-compose up --build

### Credentials
Postgres user: postgres  
Postgres password: postgres  

### Design Notes
- Backend uses FastAPI and manages device threads.
- Each active device simulates transactions in a background thread.
- PostgreSQL persists devices and transactions.
- Docker Compose orchestrates all services.