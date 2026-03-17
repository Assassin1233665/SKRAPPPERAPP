# skrapper_app

`skrapper_app` is a React + Vite frontend with a Node.js/Express API server backed by MongoDB.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind, shadcn/ui
- Backend: Express, Mongoose, JWT auth
- Database: MongoDB (`skrapper_app`)

## Environment

Create a `.env` file (already included in this workspace) with:

```env
MONGODB_URI="mongodb+srv://..."
JWT_SECRET="your-secret"
MONGODB_DB_NAME="skrapper_app"
PORT=5000
CLIENT_ORIGIN="http://localhost:8080"
VITE_API_PROXY_TARGET="http://localhost:5000"
```

## Run locally

```sh
npm install
npm run dev
```

`npm run dev` starts both:

- Frontend: `http://localhost:8080`
- API: `http://localhost:5000`

## Notes

- Legacy hosted backend integration has been removed.
- API endpoints are available under `/api/*`.
- Subscription activation endpoint is restricted to `admin@example.com` signed-in user.
