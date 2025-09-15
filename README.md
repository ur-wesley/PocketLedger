# PocketLedger (Backend + Frontend)

Monorepo mit Laravel 12 (API) & SolidJS Frontend.

## Inhalt

1. Features
2. Voraussetzungen
3. Backend Setup
4. Frontend Setup
5. OpenAPI / API Client
6. Stripe / Subscriptions
7. Datenquellen & Attribution

## 1. Features

-   Benutzerregistrierung und Login (Sanctum Tokens)
-   Kategorien, Budgets (optionale Zeiträume), Konten, Transaktionen
-   Free vs. Premium Limits (z.B. Budgets, Accounts)
-   Stripe Billing Portal & Checkout (Cashier)
-   OpenAPI Dokumentation & typgenerierter Frontend-Client

## 2. Voraussetzungen

-   PHP >= 8.2
-   Composer
-   Node.js (oder Bun) für Frontend (Bun empfohlen, siehe `frontend/`)
-   SQLite (Standard) oder andere DB nach `.env` Anpassung
-   Stripe Keys für Subscriptions (optional für Grundbetrieb)

## 3. Backend Setup

```bash
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
```

Starte API (Port 8000):

```bash
php artisan serve
```

Optional: Swagger Doku immer generieren

```
L5_SWAGGER_GENERATE_ALWAYS=true
```

Manuell generieren:

```bash
php artisan l5-swagger:generate
```

Authentifizierung: Bearer Token Header nach Login/Registration nutzen.

## 4. Frontend Setup

```bash
cd frontend
bun install   # oder: npm install / pnpm install
bun run dev   # oder: npm run dev
```

Standard Vite Dev Port: 5173 → API Basis erwartet unter http://127.0.0.1:8000.
Passe ggf. Proxy / Base-URL in `frontend/src/api/client.ts` an (wird aus OpenAPI generiert).

Build für Produktion:

```bash
bun run build
```

Preview:

```bash
bun run serve
```

## 5. OpenAPI & API Client

-   Backend generiert Spezifikation in `storage/api-docs/api-docs.json`.
-   Frontend Client neu erzeugen:

```bash
cd frontend
bun run gen:client
```

-   Dokumentation ansehen: http://127.0.0.1:8000/api/documentation

## 6. Stripe / Subscriptions

### Environment (.env)

```
STRIPE_KEY=pk_test_...
STRIPE_SECRET=sk_test_...
STRIPE_PRICE_BASIC_MONTHLY=price_123
STRIPE_PRICE_BASIC_YEARLY=price_456   # optional
STRIPE_WEBHOOK_SECRET=whsec_...       # von Stripe CLI
```

### Stripe CLI Webhook Forwarding

1. Installiere Stripe CLI: https://stripe.com/docs/stripe-cli
2. Login:

```bash
stripe login
```

3. Webhook weiterleiten:

```bash
stripe listen --forward-to http://127.0.0.1:8000/api/v1/stripe/webhook
```

4. Secret aus Ausgabe (`whsec_xxx`) in `.env` als `STRIPE_WEBHOOK_SECRET` speichern.
5. Config neu laden (optional):

```bash
php artisan config:clear
```

Nur relevante Events (Beispiel):

```bash
stripe listen --forward-to http://127.0.0.1:8000/stripe/webhook
```

## 7. Quellen / Attribution

Siehe `SOURCES.md` für detaillierte Herkunft (Framework, eigene Logik, KI-Unterstützung für OpenAPI Texte). API Design ist eigenständig; OpenAPI Texte teilweise mit KI (GPT‑5) formuliert.

---

API Basis Pfad: `/api/v1`
Gespeicherte Doku: `storage/api-docs/api-docs.json`
Lizenz: MIT (Projekt) + jeweilige Third-Party Lizenzen in `vendor/`.
