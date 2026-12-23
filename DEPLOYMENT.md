# Deployment

The Vite frontend is hosted on Vercel. The FastAPI API is a separate Render web
service; `render.yaml` configures it from the repository root.

## Deploy the API to Render

1. In Render, choose **New → Blueprint** and connect `romus524/Byimana-ai` on
   the `main` branch.
2. Deploy the `byimana-api` service defined in `render.yaml`. Render generates
   `JWT_SECRET_KEY` automatically.
3. After the service is live, verify its `/health` endpoint. Copy the service's
   `https://...onrender.com` URL.
4. In the Render service's environment settings, set
   `CORS_ALLOWED_ORIGINS` to the exact Vercel site origin, such as
   `https://your-project.vercel.app`. Add comma-separated origins if there are
   multiple production domains, then redeploy.

The SQLite authentication database uses the service filesystem by default.
Render's free service filesystem is ephemeral, so accounts can be lost when
the service restarts or redeploys. For persistent accounts, attach a persistent
disk mounted at `/var/data` and set `AUTH_DATABASE_URL` to
`sqlite:////var/data/auth.db`.

## Configure the Vercel frontend

Keep the Vercel project's root directory set to `frontend`, with build command
`npm run build` and output directory `dist`. In **Project Settings → Environment
Variables**, add:

- `VITE_API_BASE_URL`: the Render service URL, with no trailing slash.
- `VITE_GOOGLE_CLIENT_ID`: the Google OAuth client ID, if Google sign-in is
  enabled.

Redeploy the frontend after changing environment variables. If Google
sign-in is enabled, also add the production Vercel origin to the authorized
JavaScript origins for that OAuth client.

Vite environment variables are included in browser code. Only use public
configuration values there; never put secrets in `VITE_*` variables.
