# Smart Complaint Escalation System

A full MERN application for municipal complaint intake, SLA tracking, escalation management, and public transparency.

## Structure

- `server/` Express, MongoDB, JWT auth, Multer uploads, SLA cron, seed data
- `client/` React, Vite, TailwindCSS, Axios, React Router, Recharts

## Environment

Server `.env`

```bash
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart_complaints
JWT_SECRET=your_jwt_secret_here
CLIENT_URL=http://localhost:5173
```

Client `.env`

```bash
VITE_API_URL=http://localhost:5000/api
```

## Install

```bash
cd server
npm install
cd ../client
npm install
```

## Run

```bash
cd ..
cd "fullstack project"
npm run seed
```

```bash
cd "fullstack project"
npm run server
```

```bash
cd "fullstack project"
npm run client
```

You can also run the scripts directly inside `server/` and `client/`:

```bash
cd server
npm run seed
npm run dev
```

```bash
cd client
npm run dev
```

## Seeded Users

- Admin: `admin@municipality.gov` / `Admin@123`
- Officer: `road.officer@municipality.gov` / `Officer@123`
- Citizen: `citizen.one@example.com` / `Citizen@123`
- Citizen: `citizen.two@example.com` / `Citizen@123`

## Verification

- Backend seed executed successfully against `mongodb://localhost:27017/smart_complaints`
- Frontend production build completed successfully with Vite
