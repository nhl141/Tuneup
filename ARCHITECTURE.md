# TuneUp Architecture

TuneUp is a booking app for piano tuning and repair. Customers pick a service and a time, enter their address and piano details, and pay a deposit through Stripe Checkout. Admins manage the bookings.

## System block diagram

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

`MeController` reads the signed-in user straight from the OIDC principal. It doesn't touch the database.

## Booking lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT: POST /api/bookings
    PENDING_PAYMENT --> CONFIRMED: webhook checkout.session.completed (paid)
    PENDING_PAYMENT --> CANCELLED: webhook checkout.session.expired (31 min)
    CONFIRMED --> COMPLETED: admin "complete"
    CONFIRMED --> CANCELLED: admin "cancel"
    PENDING_PAYMENT --> CANCELLED: admin "cancel"
```

PENDING_PAYMENT and CONFIRMED bookings hold their time slot. The backend doesn't enforce admin transitions (`BookingService.updateStatus` sets any status), so the UI only offers the actions shown here.

## Booking and payment flow

```mermaid
sequenceDiagram
    actor C as Customer (SPA)
    participant API as Spring Boot
    participant S as Stripe
    participant DB as Postgres

    C->>API: POST /api/bookings (X-XSRF-TOKEN)
    API->>DB: overlap check, insert PENDING_PAYMENT
    API->>S: create Checkout Session (deposit, expires 31 min)
    API-->>C: 201 { bookingId, checkoutUrl }
    C->>S: redirect to checkoutUrl, pay
    S-->>C: redirect /bookings?paid=<id>
    S->>API: webhook checkout.session.completed
    API->>DB: status = CONFIRMED
    C->>API: poll GET /api/bookings/mine until CONFIRMED
```

## Components

| Layer | Location | Notes |
|---|---|---|
| Frontend | `frontend/` | React 19, Vite, TypeScript, Tailwind and shadcn/ui. Built into `target/classes/static` |
| Security | `config/SecurityConfig.java` | Session-based Google OIDC, cookie CSRF, 401 for `/api/**` |
| Stripe config | `config/StripeConfig.java` | Sets the Stripe API key |
| Catalog | `catalog/` | `ServiceOffering`: price, deposit, duration, active |
| Bookings | `booking/` | `Booking`, `PianoType`, `BookingStatus`, `BookingService` (overlap check) |
| Payments | `payment/` | `PaymentService` (Checkout Session), `StripeWebhookController` (checks the signature) |
| Users | `user/` | `UserAccount` is upserted on login. Admin role comes from `app.admin-emails` |
| Errors | `common/GlobalExceptionHandler.java` | ProblemDetail: 400 / 404 / 409 / 502 |
| Database | `src/main/resources/db/migration/V1__init.sql` | Postgres 17 from `compose.yaml` |
