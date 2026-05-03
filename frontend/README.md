# Frontend Setup

This frontend uses React, Vite, Tailwind CSS, and Chart.js.

## Development

1. Copy `.env.example` to `.env.local`
2. Keep `DEV_PROXY_TARGET` pointing to the backend server
3. Run the frontend with `npm run dev`

Example:

```env
VITE_API_BASE_URL=
DEV_PROXY_TARGET=http://localhost:3000
```

In development, the frontend can call `/api/tasks` and Vite will proxy the request to the backend target from `DEV_PROXY_TARGET`.

## Production

For production, set a real API base URL:

```env
VITE_API_BASE_URL=https://your-domain.com/api
```

The frontend reads that value from `import.meta.env.VITE_API_BASE_URL`.

## API Config Strategy

- Development:
  - frontend uses `/api`
  - Vite proxy forwards `/api` to the backend
- Production:
  - frontend uses `VITE_API_BASE_URL`
  - no hardcoded backend URL is needed inside React components
```
