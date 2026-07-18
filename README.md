# 🎫 Event Registration & QR Code Check-In System

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Sequelize_ORM-4479A1?logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-black?logo=jsonwebtokens&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue)

A Node.js + Express REST API for managing events and attendee registrations. Users sign up, browse events, and register with one click — the system automatically generates a unique ticket ID and QR code, emails it to them, and lets admins scan that QR code at the door to check attendees in.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [How It Works](#how-it-works)
- [Data Model](#data-model)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Authentication & Security](#authentication--security)
- [Possible Future Enhancements](#possible-future-enhancements)
- [License](#license)
- [Author](#author)

## Overview

This repository contains the **backend API only** — there's no bundled frontend. It's designed to be consumed by a separate client (web or mobile) or exercised directly with a tool like Postman, Insomnia, or curl.

At a high level, the system supports three levels of activity:

- **Anyone** can browse published events.
- **Registered users** can sign up and register for events, receiving a QR-coded ticket by email.
- **Admins** can create/update/delete events, manage user roles, and check attendees in by scanning their QR code.

## Features

- **JWT authentication** with both cookie and Bearer-token support
- **Role-based access control** (`user` / `admin`) for protected routes
- **Event management** — create, update, delete, and list events, with optional image upload
- **One-click registration** with automatic capacity and duplicate-registration checks
- **Auto-generated tickets** (`EVT-000001`-style IDs) with a matching **QR code** encoding the ticket, user, and event
- **Automatic email delivery** of the registration confirmation (QR code attached) and password-reset links, via Gmail/Nodemailer
- **QR-based check-in** for admins, validated against the database with duplicate-check-in protection
- **Scheduled job** (`node-cron`, every 5 minutes) that automatically marks events as `completed` once their end time passes
- **Centralized error handling** with distinct dev/production responses, covering Sequelize, JWT, and file-upload (Multer) errors
- **Password reset flow** with hashed, time-limited (15 minute) reset tokens

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express 5 |
| Database | MySQL |
| ORM | Sequelize |
| Auth | JSON Web Tokens (`jsonwebtoken`) + `bcrypt` |
| Validation | `express-validator` |
| File uploads | `multer` |
| QR codes | `qrcode` |
| Email | `nodemailer` (Gmail) |
| Scheduling | `node-cron` |
| Security | `helmet`, `cors`, `cookie-parser` |
| Dev tooling | `nodemon` |

## How It Works

```mermaid
sequenceDiagram
    actor User
    actor Admin
    participant API as Express API
    participant DB as MySQL
    participant Mail as Gmail (Nodemailer)

    User->>API: Register / Login
    API->>DB: Create or verify user
    API-->>User: JWT (cookie + response body)

    User->>API: POST /api/events/{id}/register
    API->>DB: Check capacity, status, duplicate entry
    API->>DB: Create registration, assign ticketId
    API->>API: Generate QR code (ticketId, userId, eventId)
    API->>Mail: Send confirmation email with QR attached
    Mail-->>User: Ticket email with QR code

    Admin->>API: POST /api/checkin (scanned QR data)
    API->>DB: Validate ticketId / userId / eventId match
    API->>DB: Mark registration as checked in
    API-->>Admin: Check-in confirmed
```

A background job also runs every 5 minutes (and once on startup) to flip any `upcoming` event to `completed` once its end time has passed.

## Data Model

```mermaid
erDiagram
    USER ||--o{ EVENT : creates
    USER ||--o{ REGISTRATION : makes
    EVENT ||--o{ REGISTRATION : receives

    USER {
        int id PK
        string name
        string email UK
        string password
        string role
        datetime changedPasswordAt
        string resetPasswordToken
        datetime resetPasswordExpires
    }

    EVENT {
        int id PK
        string title
        string description
        string venue
        date date
        time startTime
        time endTime
        int capacity
        int registeredCount
        string status
        string image
        int createdBy FK
    }

    REGISTRATION {
        int id PK
        int userId FK
        int eventId FK
        string ticketId UK
        string qrCode
        boolean checkedIn
    }
```

- **User** — `role` is either `user` or `admin` (defaults to `user`).
- **Event** — `status` is one of `upcoming`, `completed`, or `cancelled` (defaults to `upcoming`); `registeredCount` increments automatically on each successful registration.
- **Registration** — links a `User` to an `Event`; `ticketId` and the QR code are generated automatically at registration time.

## Project Structure

```
├── empty.env                    # Template for your .env file
├── package.json
└── src/
    ├── app.js                   # Express app & middleware setup
    ├── server.js                # Entry point: connects DB, syncs models, starts server
    ├── config/
    │   └── db.js                 # Sequelize MySQL connection
    ├── controllers/
    │   ├── authController.js
    │   ├── checkinController.js
    │   ├── errorController.js
    │   ├── eventController.js
    │   └── registrationController.js
    ├── jobs/
    │   └── eventStatusJob.js      # Cron job: auto-complete finished events
    ├── middlewares/
    │   ├── authMiddleware.js      # JWT verification ("protect")
    │   ├── roleMiddleware.js      # Role-based access control
    │   ├── uploadMiddleware.js    # Multer config for event images
    │   └── validateMiddleware.js  # express-validator error formatting
    ├── models/
    │   ├── index.js               # Model associations
    │   ├── eventModel.js
    │   ├── registrationModel.js
    │   └── userModel.js
    ├── routes/
    │   ├── authRouter.js
    │   ├── checkinRouter.js
    │   ├── eventRouter.js
    │   └── registrationRouter.js
    ├── services/
    │   ├── checkinService.js
    │   ├── emailService.js
    │   ├── eventService.js
    │   └── qrService.js
    ├── templates/
    │   └── confirmationEmail.html
    ├── utils/
    │   ├── appError.js
    │   ├── catchAsync.js
    │   └── generateToken.js
    └── validations/
        ├── authValidation.js
        └── eventValidation.js
```

> Uploaded event images and generated QR codes are written to `src/uploads/` at runtime (the folders are created automatically if missing). This directory is git-ignored.

## Getting Started

### Prerequisites

- Node.js 18+
- A running MySQL server
- A Gmail account with an [App Password](https://support.google.com/accounts/answer/185833) (used for sending emails — a regular Gmail password won't work if 2FA is enabled)

### Installation

```bash
git clone https://github.com/M-Subhaaan/InternGrow_Event_Registration_With_QR_Code.git
cd InternGrow_Event_Registration_With_QR_Code
npm install
```

### Configure environment variables

Copy the template and fill in your own values:

```bash
cp empty.env .env
```

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Port the server listens on | `5000` |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_NAME` | MySQL database name | `event_registration` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `yourpassword` |
| `JWT_SECRET` | Secret used to sign JWTs | a long random string |
| `JWT_SECRET_EXPIRES_IN` | JWT expiry | `7d` |
| `COOKIE_EXPIRES` | Auth cookie lifetime, in days | `7` |
| `EMAIL_USER` | Gmail address used to send emails | `you@gmail.com` |
| `EMAIL_PASS` | Gmail **App Password** | `xxxx xxxx xxxx xxxx` |
| `FRONTEND_URL` | Base URL used to build password-reset links | `http://localhost:3000` |

### Set up the database

Create an empty database matching `DB_NAME`. Tables are created and kept in sync automatically on startup (via `sequelize.sync({ alter: true })`), so no manual migrations are needed:

```sql
CREATE DATABASE event_registration;
```

### Run the server

```bash
npm run dev     # development, auto-restarts on changes (nodemon)
npm start       # production
```

On success you'll see:

```
✅ MySQL Connected
✅ Tables Synced
🚀 Server Running on Port 5000
```

## API Reference

All endpoints are prefixed with `/api`. Protected routes require a JWT, sent either as an `Authorization: Bearer <token>` header or via the `jwt` cookie set at login.

### Auth — `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register a new user account |
| POST | `/login` | Public | Log in and receive a JWT |
| POST | `/register/admin` | Admin | Create a new admin account |
| POST | `/users/:userId/promote` | Admin | Promote a user to admin |
| POST | `/users/:userId/demote` | Admin | Demote an admin to a regular user |
| POST | `/forgotPassword` | Public | Email a password-reset link (valid 15 min) |
| POST | `/reset/password/:token` | Public | Reset password using the emailed token |

### Events — `/api/events`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/` | Admin | Create an event (`multipart/form-data`, optional `image` field) |
| GET | `/` | Public | List all events, newest first |
| GET | `/:id` | Public | Get a single event by ID |
| PUT | `/:id` | Admin | Update an event |
| DELETE | `/:id` | Admin | Delete an event |

### Registration — `/api/events`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/:eventId/register` | Authenticated | Register for an event; generates a ticket, QR code, and confirmation email |

### Check-in — `/api/checkin`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/` | Admin | Validate a scanned QR code and mark the attendee as checked in |

### Example: registering a user

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Ayesha Khan",
  "email": "ayesha@example.com",
  "password": "SuperSecret123"
}
```

```json
{
  "status": "success",
  "token": "<jwt>",
  "data": {
    "user": {
      "id": 1,
      "name": "Ayesha Khan",
      "email": "ayesha@example.com",
      "role": "user"
    }
  }
}
```

### Example: registering for an event

```http
POST /api/events/3/register
Authorization: Bearer <jwt>
```

```json
{
  "status": "success",
  "data": {
    "registration": {
      "id": 12,
      "userId": 1,
      "eventId": 3,
      "ticketId": "EVT-000012",
      "qrCode": "src/uploads/qr/EVT-000012.png",
      "checkedIn": false
    }
  }
}
```

### Example: checking in an attendee (admin scans the QR code)

```http
POST /api/checkin
Authorization: Bearer <admin-jwt>
Content-Type: application/json

{
  "ticketId": "EVT-000012",
  "userId": 1,
  "eventId": 3
}
```

```json
{
  "status": "success",
  "data": {
    "ticketId": "EVT-000012",
    "userId": 1,
    "eventId": 3,
    "checkedIn": true
  }
}
```

## Authentication & Security

- Passwords are hashed with **bcrypt** before storage.
- JWTs are issued on register/login and can be sent as a Bearer header or read from an **httpOnly, sameSite=strict** cookie (marked `secure` outside development).
- Changing a password immediately invalidates older tokens (checked against `changedPasswordAt`).
- Password-reset tokens are random, **SHA-256 hashed** before being stored, and expire after 15 minutes.
- **Helmet** sets protective HTTP headers; **CORS** is enabled via the `cors` package (open by default — restrict allowed origins for production).
- Event image uploads are restricted to JPEG/PNG/WEBP and capped at 5MB.
- A centralized error handler returns full stack traces only when `NODE_ENV=development`; in production it returns clean, safe messages for known error types (validation, duplicate entries, JWT, file-upload limits, etc.) and a generic message for anything unexpected.

## Author

**M Subhan** — [@M-Subhaaan](https://github.com/M-Subhaaan)
