# ACREScout Backend

Node.js API for storing ACREScout enquiry form submissions in MongoDB.

## Setup

Requires Node.js 20.19 or newer.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`. Set the MongoDB connection string, frontend origin, a unique admin password, and a random session secret.

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/acrescout
   CLIENT_ORIGIN=http://localhost:5173
   ADMIN_USERNAME=AcreScoutAdmin
   ADMIN_PASSWORD=replace-with-a-strong-password
   ADMIN_SESSION_SECRET=replace-with-a-random-secret-at-least-32-characters
   ```

3. Start MongoDB locally, or use a MongoDB Atlas connection string.

4. Install dependencies and start the API:

   ```bash
   npm install
   npm run dev
   ```

On each start, the API creates or updates the admin account using `ADMIN_USERNAME` and `ADMIN_PASSWORD`. The password is stored as a scrypt hash.

## API

- `GET /api/health` — checks that the API process is running.
- `POST /api/enquiries` — creates an enquiry.
- `POST /api/auth/login` — signs in and sets an HTTP-only session cookie.
- `GET /api/auth/session` — returns the signed-in admin session.
- `POST /api/auth/logout` — clears the admin session.
- `GET /api/enquiries` — returns enquiries newest first; requires an admin session.

Example request:

```json
{
  "name": "Asha Patil",
  "phone": "+91 98765 43210",
  "email": "asha@example.com",
  "type": "Residential Plots",
  "message": "Please share details about available plots."
}
```

The website's `/admin` page uses the login and enquiry APIs. For production, set `CLIENT_ORIGIN` to the deployed frontend origin, use HTTPS and a protected MongoDB Atlas connection string, and configure a fresh `ADMIN_SESSION_SECRET`.
