# Real-time Polling Backend

This project is a complete backend implementation for the Move37 Ventures Real-Time Polling challenge.
Technologies: Node.js, Express, Prisma (PostgreSQL), Socket.io (WebSockets).

## What is included
- RESTful API for Users, Polls (with options), Votes
- Prisma schema modeling 1-to-many and many-to-many (Vote as join table)
- Socket.io WebSocket server to broadcast live poll results to clients viewing a poll
- Example `.env.example`, package.json and helpful scripts

## Quick setup (local)
1. Copy `.env.example` to `.env` and set `DATABASE_URL` to your Postgres connection string.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Generate Prisma client and run migrations:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
5. API runs on `http://localhost:4000` by default.

## API Endpoints (summary)
- `POST /api/users` - create user `{ name, email, password }`
- `GET /api/users/:id` - get user
- `POST /api/polls` - create poll `{ question, options: ["a","b"], creatorId }`
- `GET /api/polls/:id` - get poll with options and vote counts
- `POST /api/polls/:id/vote` - cast vote `{ userId, optionId }`

## Real-time (Socket.io)
- Clients connect to Socket.io and join room `poll:<pollId>` to receive live updates.
- When a vote is cast the server broadcasts `vote:update` with the latest counts to `poll:<pollId>`.

## Notes
- Passwords are hashed using bcrypt.
- Vote endpoint prevents the same user from voting the same option multiple times by design; however
  additional rules (one vote per poll per user) can be implemented easily.

