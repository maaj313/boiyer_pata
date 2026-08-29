# Boiyer Pata

Boiyer Pata is a starter application for a future book lending and membership management system. This repository currently contains only a minimal React frontend and an Express backend with an optional MongoDB connection.

## Prerequisites

- Node.js 18 or later
- npm
- MongoDB (optional while starting the backend; required when the app begins using data)

## Project structure

```text
frontend/  # React + Vite user interface
backend/   # Express + Mongoose API
```

## Setup

### 1. Install dependencies

Open two terminals and install dependencies for each app:

```bash
cd frontend
npm install
```

```bash
cd backend
npm install
```

### 2. Configure the backend environment (optional)

Copy the example environment file if you have a MongoDB connection string:

```bash
cd backend
cp .env.example .env
```

Then set `MONGODB_URI` in `backend/.env`. You can start the backend without this file; it will clearly report that MongoDB is not configured and continue serving the health-check route. Set a long, random `JWT_SECRET` before using registration or login.

## Run locally

### Start the backend

```bash
cd backend
npm run dev
```

The API health check is available at [http://localhost:5000/api/health](http://localhost:5000/api/health).

### Start the frontend

```bash
cd frontend
npm run dev
```

Open the local URL printed by Vite, usually [http://localhost:5173](http://localhost:5173).

## Available now

- A starter page titled **Boiyer Pata**
- `GET /api/health` for confirming that the API is running
- Optional MongoDB connection configuration through environment variables

No authentication, book catalog, membership, lending, admin, or payment features have been implemented yet.
