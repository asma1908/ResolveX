# ResolveX – Incident Management Platform

A runnable starter MVP built with Java 17+, Spring Boot, React, Vite and an H2 database.
It includes incident CRUD, filtering, dashboard counts, priority calculation, and a simple
rule-based team suggestion. It is a foundation—not the complete advanced product yet.

## Requirements
- Java 17 or newer
- Maven 3.8+ (or use your IDE's Maven support)
- Node.js 20+ and npm

## Run the backend
```bash
cd backend
mvn spring-boot:run
```
Backend: http://localhost:8080  
H2 console: http://localhost:8080/h2-console  
JDBC URL: `jdbc:h2:mem:resol​​vexdb` (use `jdbc:h2:mem:resolvexdb`), user `sa`, blank password.

## Run the frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).

## Notes
- H2 is used initially so the project runs without installing MySQL.
- Data is in-memory and resets when the backend restarts.
- To move to MySQL later, update `backend/src/main/resources/application.properties`,
  add the MySQL driver dependency, and configure your database credentials.
- The current version has no real authentication yet. Do not expose it publicly as a
  production service until authentication, authorization, validation, tests and deployment
  hardening are completed.
