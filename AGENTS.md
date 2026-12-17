# AGENTS.md

## Project purpose

This repository contains a full-stack Learning Management System (LMS).
Students discover and enroll in courses, learn through protected video
lessons, track progress, and manage certificates. Educators create and
manage courses, upload media, view analytics, and receive earnings.
Administrators manage the platform.

The repository is organized as an npm-workspaces monorepo:

- `client/`: React, TypeScript, and Vite application.
- `server/`: Node.js, Express, TypeScript, and Mongoose API.
- `docs/`: architecture, API, database, and deployment documentation.
- `scripts/`: maintenance and administrative scripts.

Read this file before making changes. Read the nearest package-specific
instructions if they are added later.

## Core engineering principles

1. Prefer clear, maintainable, type-safe code over clever abstractions.
2. Keep frontend and backend responsibilities separate.
3. Keep controllers thin. Put business rules and orchestration in services.
4. Validate all untrusted input at system boundaries.
5. Enforce authorization on the server for every protected operation.
   Hiding a frontend route is not authorization.
6. Never trust client-supplied prices, roles, ownership, payment status,
   enrollment status, or progress.
7. Do not commit secrets, credentials, private keys, tokens, production
   data, or real user information.
8. Avoid unnecessary dependencies. Explain why a new dependency is needed
   before adding it.
9. Preserve existing conventions unless there is a concrete reason to
   change them.
10. Make focused changes and avoid unrelated refactors.

## Repository layout

### Client

The client is a Vite React TypeScript application.

- `src/app/`: application bootstrap, providers, and router composition.
- `src/assets/`: imported static assets.
- `src/components/ui/`: reusable design-system primitives.
- `src/components/common/`: shared application components.
- `src/components/public/`: public-site components.
- `src/components/dashboard/`: shared dashboard shell components.
- `src/components/courses/`: reusable course components.
- `src/components/video/`: video-player and upload UI.
- `src/layouts/`: public, authentication, student, educator, admin, and
  learning layouts.
- `src/pages/`: route-level pages grouped by audience and feature.
- `src/features/`: feature-specific UI, hooks, schemas, and client logic.
- `src/services/`: API clients and backend communication.
- `src/hooks/`: reusable React hooks.
- `src/store/`: small pieces of client-only global state.
- `src/types/`: shared frontend TypeScript types.
- `src/schemas/`: frontend form schemas.
- `src/utils/` and `src/lib/`: pure helpers and library configuration.
- `src/styles/`: global styles and design tokens.

Use `features/<feature>/` for code that belongs to one domain. Keep
`components/` for components genuinely reused across multiple features.
Avoid duplicating a feature's API calls in page components.

### Server

The server is an Express TypeScript API.

- `src/config/`: database, environment, CORS, ImageKit, payment, and mail
  configuration.
- `src/routes/`: HTTP route definitions and route composition.
- `src/controllers/`: HTTP request/response handling.
- `src/services/`: business logic and integration orchestration.
- `src/models/`: Mongoose schemas and models.
- `src/middleware/`: authentication, authorization, validation, errors,
  and request controls.
- `src/validators/`: Zod request schemas.
- `src/types/`: application and Express type augmentation.
- `src/constants/`: roles, permissions, and stable constants.
- `src/utils/`: shared utilities such as async handlers and API errors.
- `src/templates/`: email templates.
- `src/jobs/`: scheduled or background jobs.
- `tests/`: unit and integration tests.

Prefer this request flow:

`Route -> Middleware -> Controller -> Service -> Model / External provider`

Controllers should parse validated inputs, call services, and format
responses. Services should own business rules. Models should describe
persistence and database-level constraints; they should not become a
dumping ground for unrelated business logic.

## TypeScript standards

- Keep strict TypeScript enabled.
- Do not use `any` unless there is a documented, unavoidable reason.
  Prefer `unknown` and narrow it.
- Define explicit types for API inputs, outputs, domain entities, and
  external-provider responses.
- Do not assume a Mongoose document type is the same as a public API
  response type.
- Avoid non-null assertions. Validate configuration and values instead.
- Use `import type` for type-only imports when consistent with the project
  configuration.
- Handle nullable and optional fields deliberately.
- Keep environment variables typed and validated at startup.

## React and frontend standards

- Use functional components and hooks.
- Keep route-level pages focused on page composition.
- Extract reusable behavior into hooks or feature modules.
- Use React Router for navigation and route composition.
- Use TanStack Query for remote/server state and caching.
- Use Zustand only for client-side state that genuinely needs to be shared.
  Do not mirror all server data into Zustand.
- Use React Hook Form and Zod for non-trivial forms.
- Provide loading, empty, error, and success states for asynchronous screens.
- Make layouts responsive and keyboard accessible.
- Use semantic HTML, accessible labels, visible focus states, and appropriate
  ARIA attributes.
- Avoid placing API calls, complex business logic, and large UI trees in one
  component.
- Keep secrets out of all `VITE_` variables. Vite variables are public and
  bundled into the browser.

### Dashboard and route access

- Keep public, authentication, student, educator, admin, and learning layouts
  distinct.
- Use route guards to improve navigation and user experience.
- Always enforce role and resource authorization again in the API.
- Do not rely on a role stored only in local storage or client state.
- Redirect unauthorized users to an appropriate page without leaking
  protected data.

## API and backend standards

- Prefix application endpoints with `/api/v1`.
- Keep route files declarative and small.
- Validate `body`, `params`, and `query` before controller logic.
- Use a centralized error-handling middleware.
- Return a consistent JSON response shape and appropriate HTTP status codes.
- Do not expose stack traces, database internals, secrets, or provider
  credentials in production responses.
- Use pagination and bounded limits for collection endpoints.
- Add filtering and sorting only through explicitly validated fields.
- Use database indexes for frequently queried fields and enforce uniqueness
  where required.
- Avoid N+1 query patterns and unbounded population.
- Use transactions where multiple database writes must succeed or fail
  together and the MongoDB deployment supports transactions.
- Log useful operational context, but never log passwords, tokens, payment
  secrets, or private user data.

## Authentication and authorization

- Hash passwords with bcrypt or an appropriately configured password-hashing
  library. Never store plaintext passwords.
- Use secure, HTTP-only cookies for browser sessions where appropriate.
- Configure `Secure`, `SameSite`, domain, path, and expiration attributes
  deliberately for each environment.
- If cookie-based authentication is used, assess CSRF protection for
  state-changing requests.
- Validate token signature, expiry, issuer/audience if configured, and user
  status.
- Implement server-side role checks and resource ownership checks.
- Support revocation/session invalidation where the chosen token strategy
  requires it.
- Apply rate limits to login, registration, password reset, and other
  sensitive endpoints.
- Do not reveal whether an email address exists during password-reset flows.

## Course, enrollment, and learning rules

- A course must have a defined publication/review state. Draft or rejected
  courses must not appear as publicly purchasable courses.
- Only authorized educators may create or modify their own courses unless an
  administrator explicitly acts.
- Validate lesson ordering and section/course relationships.
- Enrollment must be created only after verified payment or an explicitly
  authorized free-enrollment flow.
- Do not grant paid-course access based on a frontend success redirect.
- Check enrollment and lesson access on the server before returning protected
  lesson data or playback authorization.
- Persist progress using validated lesson/course references and sensible
  bounds.
- Prevent progress updates for lessons that do not belong to the enrolled
  course.
- Define completion and certificate eligibility rules centrally in services.

## ImageKit and media rules

- Store ImageKit private credentials only on the server.
- Generate upload authentication/signatures on the server; do not expose the
  private key.
- Validate allowed media types, file sizes, ownership, and intended upload
  paths.
- Store provider file IDs and metadata in the database; do not rely only on
  a client-provided URL.
- Use ImageKit transformations and optimized delivery URLs where appropriate.
- Protect paid or private course media using the provider's supported
  signed/private delivery mechanisms and server-side authorization.
- Do not assume that an obscure or unguessable URL is access control.
- Verify the exact installed ImageKit SDK and video-player package APIs
  against their current documentation before implementing integrations.
- Handle upload completion, failure, cancellation, and orphaned media cleanup.

## Payments and educator earnings

- Keep Paystack secret keys on the server only.
- Initialize transactions on the backend using server-calculated amounts and
  currency.
- Verify payment references with Paystack on the backend.
- Verify webhook signatures using the official documented method and raw
  request body requirements.
- Make webhook processing idempotent. A repeated event must not create
  duplicate enrollments or payouts.
- Never treat a browser redirect or client-submitted status as proof of
  payment.
- Record payment, platform fee, educator earning, refund, and withdrawal
  states explicitly.
- Use integer minor units for monetary amounts where required by the provider;
  document currency and conversion rules.
- Do not release withdrawals until the relevant payment and fraud/refund
  checks have passed.
- Keep an auditable transaction history.

## Validation, errors, and security

- Treat all client input, uploaded files, webhooks, and third-party responses
  as untrusted.
- Use Zod schemas at API boundaries.
- Set request body and upload size limits.
- Configure CORS with explicit trusted origins; do not use permissive
  production settings.
- Use Helmet and appropriate rate limiting.
- Avoid leaking internal error messages to clients.
- Sanitize or safely render user-generated rich text.
- Protect against broken object-level authorization (BOLA/IDOR).
- Review dependencies and keep lockfiles committed.
- Never disable security checks merely to make a test pass.

## Testing expectations

For meaningful changes:

1. Add or update unit tests for business logic.
2. Add integration tests for API behavior and authorization boundaries.
3. Test success, validation failure, unauthenticated, unauthorized, and
   not-found cases as appropriate.
4. Test payment webhook idempotency and signature failures.
5. Test access control for private lessons and course ownership.
6. Run relevant tests, linting, and TypeScript checks before finishing.

Do not claim tests passed unless they were actually run. If a command cannot
be run, state that clearly.

## Environment and configuration

- Keep `.env` files local and ignored by Git.
- Maintain `.env.example` with placeholder values only.
- Validate required environment variables at application startup.
- Do not provide real secrets in documentation, tests, fixtures, or logs.
- Keep development, test, and production configuration separate.
- Never commit database dumps or production uploads.

## Working workflow for agents

Before changing code:

1. Inspect the root and relevant package manifests.
2. Read this file and any nested `AGENTS.md` files.
3. Identify the owning feature and follow existing patterns.
4. Check the installed package version before using a library API.
5. Plan the smallest coherent change.

While changing code:

1. Keep changes scoped.
2. Update types, validators, services, routes, and tests together when an API
   contract changes.
3. Update documentation and `.env.example` when configuration or behavior
   changes.
4. Avoid creating placeholder files unless they are part of an agreed scaffold.
5. Do not overwrite user changes.

Before finishing:

1. Run relevant tests.
2. Run TypeScript checks and linting where available.
3. Review the diff for secrets, debug code, and accidental unrelated changes.
4. Summarize files changed, behavior added, checks run, and any remaining work.

## Definition of done

A change is complete when:

- It meets the requested behavior.
- It follows the architecture and security rules above.
- Inputs are validated and authorization is enforced server-side.
- Loading, error, and empty states are handled where applicable.
- Tests are added or updated where appropriate.
- Relevant checks have been run and accurately reported.
- Documentation and example environment variables are updated when needed.
