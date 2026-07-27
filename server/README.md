DevConnect - Minimal backend scaffold

This is a minimal Express.js backend to support the frontend during development.

Features
- JWT access tokens (short lived)
- Refresh token stored in httpOnly cookie
- /auth/login, /auth/refresh, /auth/logout, /auth/me endpoints
- /posts endpoints (list and create)
- Uses MongoDB if MONGODB_URI is set; falls back to an in-memory store when Mongo is not available (recommended: set MONGODB_URI for realistic behavior)

Quick start
1. cd server
2. npm install
3. FRONTEND_ORIGIN=http://localhost:3000 node index.js

Environment variables
- FRONTEND_ORIGIN: allowed CORS origin for the frontend (default http://localhost:3000)
- JWT_SECRET: secret for signing tokens (default: devconnect-secret)
- MONGODB_URI: if provided, the server will attempt to connect to MongoDB

Notes
- This is a dev scaffold. For production, persist users and refresh tokens in a database and follow secure practices for token rotation and revocation.
