# RoomRent Nepal — Backend

REST API for RoomRent Nepal, a room rental platform. Built with NestJS,
MongoDB/Mongoose, Passport JWT authentication and Socket.IO for real-time chat.

## Requirements

- Node.js 18 or newer
- A running MongoDB instance (local or Atlas)

## Setup

```bash
npm install
cp .env.example .env
```

Then fill in `.env`:

| Variable                | Description                                  |
| ----------------------- | -------------------------------------------- |
| `PORT`                  | Port the API listens on (default `4000`)     |
| `MONGO_URI`             | MongoDB connection string                    |
| `JWT_ACCESS_SECRET`     | Secret for signing access tokens             |
| `JWT_REFRESH_SECRET`    | Secret for signing refresh tokens            |
| `CORS_ORIGIN`           | Allowed frontend origin                      |
| `UPLOAD_DIR`            | Directory for uploaded photos/avatars        |
| `MAX_UPLOAD_SIZE_MB`    | Per-file upload limit                        |
| `FRONTEND_URL`          | Base URL used in emails                      |
| `GMAIL_USER`            | Mail account used to send notifications      |
| `GMAIL_APP_PASSWORD`    | App password for that account                |

> `.env` is git-ignored and must never be committed — it holds real credentials.

## Running

```bash
npm run start:dev    # development, with watch
npm run build        # compile to dist/
npm run start:prod   # run the compiled build
npm run seed         # populate the database with sample data
```

## Modules

| Module          | Responsibility                                        |
| --------------- | ----------------------------------------------------- |
| `auth`          | Register, login, refresh, password reset, JWT strategies |
| `users`         | Profiles, avatar upload, account management           |
| `rooms`         | Listing CRUD, filters, photo upload, availability     |
| `saved-rooms`   | Bookmarked listings                                   |
| `saved-searches`| Stored search filters                                 |
| `conversations` | Renter/landlord messaging over Socket.IO              |
| `reviews`       | Listing reviews and ratings                           |
| `reports`       | Reporting listings and users                          |
| `landlords`     | Public landlord profiles                              |
| `dashboard`     | Landlord statistics                                   |
| `admin`         | Moderation and support queue                          |
| `support`       | Support message intake                                |
| `email`         | Transactional mail via Nodemailer                     |

## Conventions

- All responses are wrapped in a `{ data, meta }` envelope by `TransformInterceptor`.
- Errors are normalised by `HttpExceptionFilter`.
- Route protection uses `JwtAuthGuard` plus `@Roles()` with `RolesGuard`.
