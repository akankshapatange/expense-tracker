# Backend setup (Expense Tracker)

Create a `.env` file in `backend/` with the following variables:

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/expense-tracker
JWT_SECRET=dev_secret_change_me
JWT_EXPIRE=7d
NODE_ENV=development
```

Then run:

```
npm install
npm run dev
```

Endpoints:
- `GET /api/health` – server up
- `GET /api/ready` – reports DB status
- `POST /api/auth/register` – { name, email, password }
- `POST /api/auth/login` – { email, password }
# Backend (Expense Tracker)

This folder contains the Express backend for the Expense Tracker app.

Quick start (local MongoDB):

1. Ensure MongoDB is running locally (mongod).
2. Copy `.env.example` to `.env` and adjust `MONGODB_URI` if necessary.
3. Install dependencies and start the server:

```powershell
cd backend
npm install
node src/server.js
```

4. Verify readiness and health endpoints:

```powershell
Invoke-RestMethod 'http://localhost:5000/api/ready'
Invoke-RestMethod 'http://localhost:5000/api/health'
```

5. Quick DB test endpoints:

- POST http://localhost:5000/api/test  { "name": "alice" }
- GET  http://localhost:5000/api/test

These endpoints store and return documents from the `test` collection so you can verify persistence.
