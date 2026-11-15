CREATE TABLE user_account (
    id          BIGSERIAL PRIMARY KEY,
    email       VARCHAR(255) NOT NULL UNIQUE,
    full_name   VARCHAR(255),
    role        VARCHAR(20)  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE service_offering (
    id               BIGSERIAL PRIMARY KEY,
    name             VARCHAR(100)  NOT NULL,
    description      VARCHAR(1000),
    price_cents      INTEGER       NOT NULL,
    deposit_cents    INTEGER       NOT NULL,
    duration_minutes INTEGER       NOT NULL,
    active           BOOLEAN       NOT NULL DEFAULT TRUE
);

CREATE TABLE booking (
    id                BIGSERIAL PRIMARY KEY,
    customer_id       BIGINT        NOT NULL REFERENCES user_account(id),
    service_id        BIGINT        NOT NULL REFERENCES service_offering(id),
    starts_at         TIMESTAMPTZ   NOT NULL,
    ends_at           TIMESTAMPTZ   NOT NULL,
    address           VARCHAR(500)  NOT NULL,
    piano_type        VARCHAR(20)   NOT NULL,
    piano_notes       VARCHAR(1000),
    status            VARCHAR(30)   NOT NULL,
    stripe_session_id VARCHAR(255)  UNIQUE,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_booking_time ON booking (starts_at, ends_at);

INSERT INTO service_offering (name, description, price_cents, deposit_cents, duration_minutes) VALUES
  ('Standard Tuning',      'Fine tuning to A440 for pianos tuned in the last 2 years', 15000, 5000,  90),
  ('Pitch Raise + Tuning', 'For pianos that have drifted well below pitch',           22500, 7500, 120),
  ('Repair Diagnostic',    'Sticky keys, buzzing strings, pedal or action problems',   9500, 3000,  60);