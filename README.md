# Twitter Clone Backend

Demo Backend for a Twitter/X inspired clone.
It handles authentication, users, posts, feed, search, trends, and suggestions.
This repository is focused on the API and database layer.

## Tech stack

- Node.js
- TypeScript
- Express
- Prisma
- PostgreSQL
- Zod
- JSON Web Tokens

## Features

- Sign up and sign in with email and password
- JWT based protected routes
- Create posts and replies
- Like and unlike posts
- Follow and unfollow users
- User profile read and update
- Home feed from followed users with pagination
- Post search by text with pagination
- Trending hashtags generated from post content
- User suggestions for who to follow

## Setup and Run

1. Install dependencies

```bash
npm install
```

2. Create and update your `.env` file with your PostgreSQL connection and JWT secret (read `.env.example`)

3. Run database migrations and generate Prisma client

```bash
npx prisma migrate dev
npx prisma generate
```

4. Start the API in development mode

```bash
npm run dev
```

The server runs on port `4000` by default if `PORT` is not set.

## Environment Variables

Required variables used by the API

| Variable       | Description                                                      |
| -------------- | ---------------------------------------------------------------- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma and the `pg` adapter |
| `JWT_SECRET`   | Secret used to sign and verify JWT tokens                        |
| `BASE_URL`     | Base URL used to build public asset URLs in API responses        |

## Database Notes

- PostgreSQL is required
- Prisma schema is in `prisma/schema.prisma`
- Initial migration is already included in `prisma/migrations/`
- There is no seed script configured

## API Overview

Base path is the root of the server and routes are not prefixed with `/api`.
Most endpoints require authentication.

Auth

- `POST /auth/signup` creates a user and returns a JWT token
- `POST /auth/signin` signs in and returns a JWT token

How to use auth

- Send the token in the `Authorization` header as `Bearer <token>`
- Example protected request: `GET /feed`

Posts

- Create post or reply with `POST /post`
- Read a post with `GET /post/:id`
- List replies with `GET /post/:id/answers`
- Toggle like with `POST /post/:id/like`

Users

- Get profile summary with `GET /user/:id`
- Get user posts with `GET /user/:id/posts?page=0`
- Toggle follow with `POST /user/:id/follow`
- Update current user profile with `PUT /user`

Discovery and timeline

- Feed from followed users with `GET /feed?page=0`
- Search posts with `GET /search?q=hello&page=0`
- Trending hashtags with `GET /trending`
- Follow suggestions with `GET /suggestions`

Health checks

- `GET /ping` public health check
- `GET /private-ping` JWT protected health check

## Project Structure

- `src/server.ts` Express app setup and server start
- `src/routers/main.ts` Main route definitions
- `src/controllers/` Request handlers by feature
- `src/services/` Database access and business logic
- `src/schemas/` Zod validation schemas
- `src/utils/` JWT and URL helpers
- `src/libs/prisma.ts` Prisma client and PostgreSQL adapter setup
- `prisma/schema.prisma` Database models
- `prisma/migrations/` SQL migrations
