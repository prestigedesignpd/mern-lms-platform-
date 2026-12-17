# LMS Platform

A full-stack Learning Management System monorepo for courses, lessons,
enrollment, protected learning content, payments, certificates, and
role-specific dashboards.

## Project Status

The repository currently contains a Vite React + TypeScript frontend and
dependencies for an Express + MongoDB backend. Core application features
are implemented incrementally and should not be considered production-ready
until their UI, API, authorization, tests, and configuration are complete.

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| Routing | React Router |
| Styling | Tailwind CSS 4, shadcn/ui, Base UI |
| Server state | TanStack Query |
| Client state | Zustand |
| Forms | React Hook Form, Zod |
| HTTP | Axios |
| Media | ImageKit |
| Backend | Node.js, Express 5, TypeScript |
| Database | MongoDB, Mongoose |
| Authentication | JWT, HTTP-only cookies, bcrypt |
| Payments | Paystack |
| Email | Nodemailer |
| Logging | Pino |

## Repository Structure

```text
LMS/
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── lib/
│       └── App.tsx
├── server/
│   ├── src/            # Planned Express application source
│   └── package.json
├── package.json
├── AGENTS.md
└── README.md
```

The planned backend layout follows:

```text
server/src/
├── config/
├── routes/
├── controllers/
├── services/
├── models/
├── middleware/
├── validators/
├── types/
├── constants/
├── utils/
├── templates/
└── jobs/
```

## Prerequisites

- Node.js 20 or later
- npm
- MongoDB local installation or MongoDB Atlas
- An ImageKit account
- A Paystack account for payments
- An SMTP account or transactional email provider

Check local tooling:

```bash
node --version
npm --version
git --version
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `client/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api/v1
VITE_IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/YOUR_IMAGEKIT_ID
```

Only browser-safe values may use the `VITE_` prefix.

Create `server/.env`:

```dotenv
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

MONGODB_URI=mongodb_connection_string

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d

IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/YOUR_IMAGEKIT_ID

PAYSTACK_SECRET_KEY=your_paystack_secret_key

EMAIL_HOST=your_smtp_host
EMAIL_PORT=587
EMAIL_USER=your_smtp_username
EMAIL_PASS=your_smtp_password
EMAIL_FROM=Learning Platform <no-reply@example.com>
```

Keep real credentials in ignored local environment files. Add
`server/.env.example` containing variable names and placeholders only.

### 3. Start development

```bash
npm run dev
```

This starts the frontend and backend through the npm workspace scripts.
The frontend is normally available at `http://localhost:5173`.

## Available Root Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the client and server workspaces |
| `npm run dev:client` | Start only the Vite client |
| `npm run dev:server` | Start only the server workspace |
| `npm run build` | Build the client and server workspaces |
| `npm run typecheck` | Type-check the server workspace |
| `npm run start` | Start the compiled server |

## Client Commands

```bash
npm run dev -w client
npm run build -w client
npm run lint -w client
npm run preview -w client
```

## Server Commands

The server has dependencies and TypeScript tooling, but its scripts and entry
point have not been implemented yet. Add scripts in `server/package.json`
before using documented commands such as `dev`, `build`, `start`, `test`, or
`typecheck`.

## Planned Features

### Students

- Registration, login, verification, and password recovery
- Course discovery, search, filtering, and enrollment
- Protected video lessons and learning progress
- Reviews, wishlist, payment history, and certificates

### Educators

- Educator profiles and dashboards
- Course, section, and lesson management
- ImageKit thumbnail and video uploads
- Enrollment analytics and revenue reporting

### Administrators

- User, course, and category management
- Course review and approval
- Payment and withdrawal monitoring
- Platform analytics

## Application Architecture

The intended API request flow is:

```text
Route -> Middleware -> Controller -> Service -> Model / Provider
```

- Routes define HTTP endpoints.
- Middleware handles authentication, authorization, validation, and errors.
- Controllers parse validated input and format HTTP responses.
- Services own business rules and external-provider orchestration.
- Mongoose models describe persistence and database constraints.

Application endpoints should use the `/api/v1` prefix.

## Security

- Never store plaintext passwords.
- Keep private keys and payment secrets on the server.
- Use HTTP-only cookies deliberately and enable CSRF protection when needed.
- Enforce role and ownership authorization in the API for every protected
  operation.
- Validate request bodies, parameters, query values, uploads, and webhooks.
- Verify Paystack transactions and webhook signatures on the backend.
- Make payment webhook handling idempotent.
- Never grant paid-course access from a browser redirect or client status.
- Use server-authorized delivery for private lessons.
- Restrict CORS to explicit trusted origins in production.
- Never commit `.env` files, database dumps, or real user data.

## Testing

Testing infrastructure should cover:

- Registration, login, logout, and password recovery
- Role checks and course ownership
- Course publishing and approval
- Enrollment and payment verification
- Paystack webhook signatures and duplicate events
- Private lesson access and upload authorization
- Progress updates and certificate eligibility

Do not report tests as passing unless they have been executed.

## Deployment

Recommended production hosts:

- Frontend: Vercel or another static hosting provider
- Backend: Render, Railway, or another Node.js host
- Database: MongoDB Atlas
- Media: ImageKit
- Email: A production transactional email provider

Before production, configure HTTPS, secure cookies, production CORS origins,
database backups, payment webhooks, private media authorization, monitoring,
and structured error alerts.

## Contributing

1. Read [AGENTS.md](./AGENTS.md) before making code changes.
2. Keep frontend and backend responsibilities separate.
3. Preserve existing naming, architecture, and TypeScript conventions.
4. Add focused tests for business rules and authorization boundaries.
5. Update documentation and environment examples when configuration changes.
6. Run relevant builds, type checks, linting, and tests.

## License

No license has been selected yet. A license must be added before the project
is distributed or reused.
