# Frontend Setup

This frontend uses React, Vite, Tailwind CSS, and Chart.js.

## Development

1. Copy `.env.example` to `.env.local`
2. Keep `DEV_PROXY_TARGET` pointing to the backend server
3. Leave `VITE_API_BASE_URL` empty in local development so the frontend uses `/api`
4. Run the frontend with `npm run dev`

Recommended `.env.local`:

```env
DEV_PROXY_TARGET=http://localhost:3000
```

Alternative `.env.local` if you explicitly want to skip the proxy:

```env
VITE_API_BASE_URL=http://localhost:3000/api
DEV_PROXY_TARGET=http://localhost:3000
```

What happens in normal development:
- frontend calls `/api/tasks`
- Vite proxy forwards that request to `DEV_PROXY_TARGET`

This is usually better for local development because the React code does not depend on a hardcoded backend host.

## Production

For production, set a real API base URL:

```env
VITE_API_BASE_URL=https://your-domain.com/api
```

The frontend reads that value from `import.meta.env.VITE_API_BASE_URL`.

## API Config Strategy

- Development:
  - recommended: use `.env.local` with `DEV_PROXY_TARGET`
  - leave `VITE_API_BASE_URL` empty so frontend uses `/api`
  - Vite proxy forwards `/api` to the backend
- Production:
  - use `VITE_API_BASE_URL`
  - no hardcoded backend URL is needed inside React components
