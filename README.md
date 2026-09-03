# TruthVerse

A modern multiplayer party gaming platform built using the MERN Stack.

## Tech Stack

- React
- Node.js
- Express.js
- MongoDB
- Socket.IO

## Status

TruthVerse provides authenticated multiplayer rooms with server-authoritative Socket.IO turns and MongoDB-backed active sessions.

## Setup

Install dependencies in both `client` and `server`, then configure environment variables from the example files:

- `server/.env`: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGINS`, and optional `AI_API_KEY` / `AI_MODEL`
- `client/.env`: `VITE_API_URL` and `VITE_SOCKET_URL`

Run `npm run dev` inside each package directory. The client uses the configured API and Socket.IO origins; the server allows only origins listed in `CLIENT_ORIGINS`.

## Architecture

Express handles authentication and room APIs. Socket.IO handles authenticated room membership and server-authoritative game actions. `GameSession` is the MongoDB source of truth for current phase, player scores, active prompt, and completed turn history. Reconnecting sockets hydrate their state from MongoDB.

## Game History API

`GET /api/game-sessions/:roomCode/history` requires a Bearer token and verifies room membership. Optional query parameters are `page`, `limit`, `playerId`, `round`, `type`, and `mode`. History is returned newest first with score and completion metadata.

## Deployment

Use a production MongoDB URI and JWT secret only in the server environment. Set `CLIENT_ORIGINS` to the exact deployed frontend origin, `VITE_API_URL` to the deployed API base ending in `/api`, and `VITE_SOCKET_URL` to the deployed Socket.IO origin. Never expose MongoDB credentials, JWT secrets, or `AI_API_KEY` to the client.