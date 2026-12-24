# Quick Notes

An app for creating, reading, updating and deleting notes.

![Quick Notes application](screenshots/quick-notes.png?raw=true)

## Tech stack

- **Frontend:** React, Vite, JavaScript
- **Backend:** C#, ASP.NET Core Minimal API
- **Database:** PostgreSQL
- **Data access:** Dapper, Npgsql

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/download/)

## Run locally

1. Create a PostgreSQL database and run the SQL:
   ```sql
   CREATE TABLE IF NOT EXISTS note (
       id SERIAL PRIMARY KEY,
       content TEXT NOT NULL
   );
   ```

2. Create a settings file locally:
   ```bash
   cd server
   cp appsettings.Development.example.json appsettings.Development.json
   ```
   Enter your database details in `appsettings.Development.json` and start the API:
   ```bash
   dotnet run
   ```

3. Open a second terminal and start the client:
   ```bash
   cd client
   npm install
   npm run dev
   ```

4. Open the address, for example http://localhost:5173, that the terminal shows.

The client connects to the API at `http://localhost:5124/api` by default. To change this, set `VITE_API_BASE_URL` in `client/.env`.