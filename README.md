# StayPilot – Hotel Management App

A Vercel-ready React + Vite hotel management dashboard.

## Features
- Dashboard overview with room, booking, revenue and occupancy stats
- Add, edit and delete rooms
- Create, search, update and cancel bookings
- Booking status and payment status controls
- Responsive layout for desktop and mobile
- Demo data is saved in the browser using localStorage

## Run locally (Windows PowerShell or CMD)
1. Install Node.js.
2. Open this project folder in VS Code.
3. Open Terminal in VS Code.
4. Run:

```powershell
npm install
npm run dev
```

5. Open the local URL shown in the terminal.

## Build check
```powershell
npm run build
```

## Deploy to Vercel
1. Push this project to a new GitHub repository.
2. In Vercel, click **Add New → Project**.
3. Import the GitHub repository.
4. Framework Preset: **Vite**.
5. Build Command: `npm run build`.
6. Output Directory: `dist`.
7. Click **Deploy**.

The included `vercel.json` supports client-side routing.

## Important data note
This is a working frontend demo. Rooms and bookings are stored in the browser's localStorage, so they remain in that browser but are not shared between staff or devices. For a real hotel with multiple users and permanent shared records, connect a backend/database such as Supabase or PostgreSQL and add authentication.
