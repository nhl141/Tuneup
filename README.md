# TuneUp

[![CI](https://github.com/nhl141/Tuneup/actions/workflows/ci.yml/badge.svg)](https://github.com/nhl141/Tuneup/actions/workflows/ci.yml)
![Java 25](https://img.shields.io/badge/Java-25-orange)
![Spring Boot 4](https://img.shields.io/badge/Spring%20Boot-4.1-6DB33F)
![React 19](https://img.shields.io/badge/React-19-61DAFB)

DISCLAIMER: This is not a real service (yet). 

**Live demo:** _TODO: add deployed URL_ · **API docs:** [Swagger UI](http://localhost:8080/swagger-ui.html) (when running locally) · [OpenAPI spec](http://localhost:8080/v3/api-docs)

TuneUp is a booking app for in-home piano tuning and repair. Customers sign in with Google, pick a service, choose a day and start time, describe their piano, and hold the appointment with a deposit paid through Stripe Checkout. A Stripe webhook confirms the booking, and admins see every booking on a dashboard where they can mark visits complete or cancel them. The backend is Spring Boot 4 on Java 25 with PostgreSQL and Flyway. The frontend is a React 19 + TypeScript single-page app built into the same jar.

![Booking flow: choose a service, pick a time, enter piano details, review and pay the deposit](docs/images/booking-flow.gif)

<table>
  <tr>
    <td><img src="docs/images/landing.png" alt="Landing page, light theme"></td>
    <td><img src="docs/images/landing-dark.png" alt="Landing page, dark theme"></td>
  </tr>
</table>

## Features

- **Google sign-in** (OIDC, server-side session). Accounts are created on first login, and admin emails are configured by env var.
- **Four-step booking flow** (service → date & time → piano details → review). The draft survives the Google sign-in redirect.
- **Stripe Checkout deposits.** The slot is held for 30 minutes while the customer pays and is released automatically if checkout expires.
- **Webhook-driven confirmation**, with a "confirming payment…" state that polls until the webhook lands.
- **My bookings** with upcoming and past tabs and status badges.
- **Admin dashboard** with stats, search, date-range and status filters, and complete/cancel actions.
- **Double-booking protection.** Overlapping bookings are rejected with `409 Conflict`.
- **RFC 7807 errors.** Validation messages map back onto the form fields.
- **Responsive layout with light and dark themes.**

## Architecture

```mermaid
flowchart LR
    subgraph Client["Browser"]
        SPA["React SPA<br/>(frontend/ → built into static/)<br/>Landing · Book · My bookings · Admin"]
    end

    subgraph External["External services"]
        Google["Google OIDC<br/>(sign-in)"]
        Stripe["Stripe<br/>(Checkout + webhooks)"]
    end

    subgraph App["Spring Boot app (single jar, :8080)"]
        direction TB
        Static["Static assets + SPA forward<br/>(SpaController → index.html)"]

        subgraph Sec["Security filter chain (config/SecurityConfig)"]
            OAuth["OAuth2 Login<br/>AppOidcUserService"]
            CSRF["CSRF<br/>XSRF-TOKEN cookie ↔ X-XSRF-TOKEN header"]
            Authz["Authorization<br/>public · signed in · ROLE_ADMIN"]
        end

        subgraph API["REST controllers"]
            Catalog["CatalogController<br/>GET /api/services"]
            Me["MeController<br/>GET /api/me"]
            BookingC["BookingController<br/>POST /api/bookings<br/>GET /api/bookings/mine"]
            AdminC["AdminBookingController<br/>GET /api/admin/bookings<br/>POST …/{id}/complete · cancel"]
            Webhook["StripeWebhookController<br/>POST /api/webhooks/stripe"]
        end

        subgraph Domain["Services"]
            BookingS["BookingService<br/>slot-overlap check (409)"]
            PaymentS["PaymentService<br/>creates Checkout Session"]
            UserS["UserAccountService<br/>upsert on login · CUSTOMER / ADMIN"]
        end

        Repos["Spring Data JPA repositories<br/>UserAccount · ServiceOffering · Booking"]
        Errors["GlobalExceptionHandler<br/>RFC 7807 ProblemDetail"]
    end

    DB[("PostgreSQL 17<br/>Flyway migrations<br/>user_account · service_offering · booking")]

    SPA -- "fetch /api/** (session cookie + CSRF)" --> Sec
    SPA -- "GET /, /assets/**, /book, /bookings, /admin" --> Static
    SPA -- "/oauth2/authorization/google" --> OAuth
    SPA -- "redirect to checkoutUrl" --> Stripe
    OAuth <--> Google
    OAuth --> UserS
    Sec --> API
    Catalog --> Repos
    BookingC --> BookingS
    AdminC --> BookingS
    BookingS --> PaymentS
    PaymentS -- "create session (deposit)" --> Stripe
    Stripe -- "checkout.session.completed / expired" --> Webhook
    Webhook --> BookingS
    Stripe -- "redirect /bookings?paid=id | ?cancelled=id" --> SPA
    BookingS --> Repos
    UserS --> Repos
    Repos --> DB
    API -. errors .-> Errors
```

More detail, including the booking state machine and the payment sequence diagram, is in [ARCHITECTURE.md](ARCHITECTURE.md).

| Layer | Tech |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, TanStack Query, React Router |
| Backend | Spring Boot 4.1, Spring Security (OAuth2 Login + cookie CSRF), Spring Data JPA, Bean Validation |
| Database | PostgreSQL 17, Flyway migrations |
| Payments | Stripe Checkout and webhooks (`stripe-java`) |
| API docs | springdoc-openapi (Swagger UI) |
| Tests / CI | JUnit 5, Testcontainers (real Postgres), GitHub Actions |

## Run locally

### Prerequisites

- **Java 25** (the Maven wrapper is included)
- **Docker**: Spring Boot starts Postgres from `compose.yaml` automatically, and tests use Testcontainers.
- **[Stripe CLI](https://stripe.com/docs/stripe-cli)**: forwards webhooks to your machine.
- Node.js is optional. Maven downloads its own copy to build the frontend. You only need Node installed for the hot-reload dev server.

### 1. Create credentials

- **Google OAuth client:** in [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials), create an *OAuth client ID* of type *Web application* with this authorized redirect URI:
  `http://localhost:8080/login/oauth2/code/google`
- **Stripe test key:** copy the secret key (`sk_test_…`) from the [Stripe dashboard](https://dashboard.stripe.com/test/apikeys) in **test mode**.

### 2. Set environment variables

| Variable | Required | Description |
|---|---|---|
| `GOOGLE_CLIENT_ID` | yes | OAuth client ID from Google Cloud |
| `GOOGLE_CLIENT_SECRET` | yes | OAuth client secret |
| `STRIPE_SECRET_KEY` | yes | Stripe test secret key, `sk_test_…` |
| `STRIPE_WEBHOOK_SECRET` | yes | Signing secret printed by `stripe listen`, `whsec_…` (see step 3) |
| `ADMIN_EMAILS` | no | Comma-separated emails that get the admin role on login |
| `APP_BASE_URL` | no | Public URL of the app, used for Stripe and login redirects. Default `http://localhost:8080` |

```bash
export GOOGLE_CLIENT_ID=...
export GOOGLE_CLIENT_SECRET=...
export STRIPE_SECRET_KEY=sk_test_...
export ADMIN_EMAILS=you@example.com
```

### 3. Forward Stripe webhooks

In a separate terminal:

```bash
stripe login
stripe listen --forward-to localhost:8080/api/webhooks/stripe
```

It prints `Your webhook signing secret is whsec_…`. Export that value as `STRIPE_WEBHOOK_SECRET` before starting the app.

### 4. Start the app

```bash
./mvnw spring-boot:run
```

Docker Compose starts Postgres 17, Flyway creates the schema and seeds three services, and Maven builds the React app into the jar's static resources. Open **http://localhost:8080**.

### 5. Book with a test card

Use Stripe's test card **`4242 4242 4242 4242`** with any future expiry date, any 3-digit CVC and any postal code. After payment you land on *My bookings*, and the booking flips from *Awaiting payment* to *Confirmed* once the webhook arrives. To try a declined payment, use `4000 0000 0000 0002`.

### Frontend hot reload (optional)

```bash
# terminal 1: backend, skipping the frontend build, redirecting back to Vite after login/payment
APP_BASE_URL=http://localhost:5173 ./mvnw spring-boot:run -Dskip.npm

# terminal 2: Vite dev server, which proxies /api, /oauth2, /login and /logout to :8080
cd frontend && npm install && npm run dev
```

Then open http://localhost:5173.

### Tests

```bash
./mvnw verify            # frontend build + backend tests (needs Docker for Testcontainers)
./mvnw -Dskip.npm test   # backend tests only
```

## API

Interactive docs are at **[/swagger-ui.html](http://localhost:8080/swagger-ui.html)** while the app is running.

| Method | Path | Auth |
|---|---|---|
| `GET` | `/api/services` | public |
| `GET` | `/api/me` | signed in |
| `POST` | `/api/bookings` | signed in, CSRF |
| `GET` | `/api/bookings/mine` | signed in |
| `GET` | `/api/admin/bookings` | admin |
| `POST` | `/api/admin/bookings/{id}/complete` · `/cancel` | admin, CSRF |
| `POST` | `/api/webhooks/stripe` | Stripe signature |

## Design decisions

### Why webhooks instead of the success redirect

After paying, Stripe sends the browser back to `/bookings?paid=<id>`. That redirect isn't proof of payment:
- The customer can close the tab or lose their connection before it happens.
- Anyone can type the URL by hand.

So the redirect only drives the UI. The booking moves to `CONFIRMED` only when Stripe calls `POST /api/webhooks/stripe` server-to-server:
- **The call is authenticated.** The handler verifies the `Stripe-Signature` header against the webhook secret before trusting the payload.
- **Stripe retries until it gets a 2xx**, so a deploy or a brief outage doesn't lose a payment.
- **Expired checkouts release the slot.** `checkout.session.expired` frees the held time, which no redirect could do because there is no browser left to redirect.
- **Duplicate deliveries are harmless.** The handlers only move a booking out of `PENDING_PAYMENT`.

In the gap between the redirect and the webhook, the frontend shows "Confirming your payment…" and polls.

### Why money is stored as integer cents

Prices and deposits are `int` cents in Java, `INTEGER` columns in Postgres, and `*Cents` fields in the API:
- **Exact arithmetic.** Binary floating point can't represent most decimal amounts exactly (`0.1 + 0.2 != 0.3`), so totals and balances computed with `double` would drift by fractions of a cent. Integer arithmetic is exact.
- **It matches Stripe.** Stripe expresses every amount in the currency's smallest unit, so the deposit goes into `unit_amount` without conversion or rounding.
- **Safe in JSON.** Integers serialize to JSON exactly.
- **Formatted only at the edge.** Dollars appear only where amounts are displayed, using `Intl.NumberFormat`.

`BigDecimal` would also be correct. Integer cents are simpler and line up one-to-one with Stripe.

### Why Flyway for the schema

The schema lives in versioned SQL migrations (`src/main/resources/db/migration/V1__init.sql`) instead of being generated by Hibernate:
- **Reviewable.** Schema changes are code-reviewed alongside the code that needs them.
- **Same everywhere.** Dev, CI and production apply the same migrations in the same order, and Flyway records which ones ran.
- **Fails fast.** Hibernate runs with `ddl-auto: validate`, so the app refuses to start if an entity drifts from the real schema, instead of silently altering production tables.
- **Seed data is a migration too.** The three starter services are inserted that way.
- **Tests use the real thing.** Testcontainers spins up real Postgres 17 and runs the same migrations, so tests exercise the actual schema, indexes and constraints rather than an in-memory approximation.

## Project structure

```
├── frontend/                      React + Vite app (built into target/classes/static)
│   └── src/{pages,components,hooks,lib}
├── src/main/java/com/tuneup/tuneup/
│   ├── booking/                   Booking entity, service, customer + admin controllers
│   ├── catalog/                   Service offerings
│   ├── payment/                   Stripe Checkout + webhook
│   ├── user/                      Google OIDC user sync, /api/me
│   ├── config/                    Security, Stripe, SPA routing
│   └── common/                    Exceptions → RFC 7807 ProblemDetail
├── src/main/resources/db/migration/   Flyway migrations
├── compose.yaml                   Local Postgres
└── .github/workflows/ci.yml       Build + test on every push and PR
```
