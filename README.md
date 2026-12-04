<div align="center">

<img src="./docs/assets/nexus-banner.svg" alt="NEXUS — Curated Collectibles Marketplace & Live Auction House" width="100%" />

<br />

[![Java 21](https://img.shields.io/badge/Java-21_LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](./BE/pom.xml)
[![Spring Boot 4.1](https://img.shields.io/badge/Spring_Boot-4.1.1-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](./BE/pom.xml)
[![Spring Modulith 2.1](https://img.shields.io/badge/Spring_Modulith-2.1.1-6DB33F?style=for-the-badge&logo=spring&logoColor=white)](./BE/docs/architecture.md)
[![PostgreSQL 18](https://img.shields.io/badge/PostgreSQL-18_(Pure_JDBC)-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](./BE/docs/database/ERD.md)
[![React 19](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](./FE/package.json)
[![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](./FE/tsconfig.json)
[![Vite 8](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](./FE/vite.config.ts)
[![Playwright E2E](https://img.shields.io/badge/Playwright-E2E_Verified-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](./FE/e2e)

<p align="center">
  <strong>🇺🇸 English</strong> &nbsp;|&nbsp; <a href="./README.vi.md">🇻🇳 Tiếng Việt</a>
</p>

<p align="center">
  <a href="#-overview">Overview</a> •
  <a href="#-engineering-metrics">Metrics</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-core-capabilities--domain-rules">Capabilities</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-testing--verification">Testing</a> •
  <a href="#-documentation-hub">Docs Hub</a> •
  <a href="#-engineering-team">Team</a>
</p>

</div>

---

## 🏛️ Overview

**NEXUS** (*Midnight Auction & Curated Physical Goods Marketplace*) is a full-stack e-commerce and live collectibles auction platform engineered with financial-grade data integrity, strict modular boundaries, and real-time bidding mechanics.

Designed around high-trust trading of physical collectibles, rare artifacts, and curated merchandise, NEXUS unifies **fixed-price multi-shop commerce** and **scheduled live-event auctions** under a single transactional platform—complete with collector provenance dossiers, expert appraisals, append-only double-checked ledgers, **VNPay Sandbox** payment/refund settlement, **Giao Hàng Nhanh (GHN)** carrier logistics, **WebSocket** live bidding channels, and **Google Gemini AI** buyer/seller assistance.

> [!IMPORTANT]
> **Sandbox & Simulation Safety**: All monetary flows operate exclusively in integer `VND` (`BIGINT` in PostgreSQL, string-encoded in JSON) over **VNPay Sandbox** and internal append-only ledgers, paired with **GHN Staging/Simulator** logistics and simulated seller payouts. No real-world money or live bank transfers are executed.

---

## 📊 Engineering Metrics

| Dimension | Specification |
| :--- | :--- |
| **Architectural Style** | Enforced Modular Monolith (`Spring Modulith 2.1.1`) + Feature-Sliced React SPA |
| **Persistence Strategy** | **Zero-ORM Pure SQL** (`JdbcTemplate` + PostgreSQL 18 Triggers, Stored Functions & Deferred Constraints) |
| **Database Schema** | **87 Tables** · **72 Versioned Flyway Migrations** (`V1`–`V72`) · Least-Privilege Dual DB Roles |
| **Backend Codebase** | **11 Domain Modules** + Shared `platform` Core · **312** Production Java Classes |
| **API Surface** | **247 REST Operations** (`/api/v1`, OpenAPI 3.1, RFC 9457 `problem+json`, `Idempotency-Key`) + **WebSocket** |
| **Frontend Codebase** | **18 Feature Slices** · **569** TypeScript/TSX Modules · Custom *Midnight Auction* Design System |
| **Automated Quality Gates** | **105** Backend Test Classes (**384+** Real PostgreSQL HTTP Tests) · **75** Vitest Suites (**501+** Tests) · **24** Playwright E2E Suites |

---

## 🏗️ System Architecture

### High-Level Platform Topology

```mermaid
flowchart TB
    subgraph Client["Frontend SPA — React 19 · TypeScript · TanStack Query · Tailwind CSS"]
        UI["18 Feature Slices<br/>(Catalog, Live Auctions, Checkout, Wallet, Dossiers, Seller Studio, Operations)"]
    end

    subgraph Edge["Transport & Security Boundary"]
        REST["REST API (/api/v1 · 247 Endpoints)<br/>RFC 9457 Problem Details + Idempotency-Key"]
        WS["WebSocket Live Channel<br/>(Real-Time Bids, Anti-Sniping & Session Events)"]
        AUTH["Opaque SHA-256 Bearer + Rotating Refresh Token<br/>Per-Request Database RBAC (BUYER · SELLER · SUPPORT · ADMIN)"]
    end

    subgraph Modulith["Spring Boot 4.1 · Spring Modulith 2.1 (Enforced by ArchitectureTest)"]
        direction TB
        M1["identity"] & M2["catalog"] & M3["inventory"] & M4["auctions"]
        M5["orders"] & M6["payments"] & M7["fulfillment"] & M8["aftersales"]
        M9["reputation"] & M10["notifications"] & M11["media"]
        CORE["platform (Shared Infrastructure: auth · audit · crypto · idempotency · jdbc · validation · integration)"]
    end

    subgraph Data["PostgreSQL 18 — 87 Tables · 72 Flyway Migrations"]
        MIG["nexus_migrator<br/>(Startup Flyway Schema Owner)"]
        APP["nexus_app<br/>(Least-Privilege Runtime Role)"]
        SQL["Atomic Stored Procedures (place_bid, move_auction_event)<br/>Append-Only Ledgers & Deferred Balance Triggers"]
    end

    subgraph External["External Gateways & Sandbox Adapters"]
        VNPAY["VNPay Sandbox<br/>(Checkout, Wallet Top-Up, VIP/PRO Packages, IPN, querydr, Refund API)"]
        GHN["Giao Hàng Nhanh (GHN)<br/>(Fee Quotes, Waybills, Webhook & Polling Sync)"]
        GOOGLE["Google OAuth 2.0 & SMTP OTP"]
        GEMINI["Google Gemini AI<br/>(Policy Support Assistant & Seller Drafts)"]
    end

    UI -->|HTTPS JSON| REST
    UI <-->|WebSocket| WS
    REST --> AUTH --> Modulith
    WS --> Modulith
    Modulith --> CORE
    CORE -->|JDBC Runtime| APP --> SQL
    MIG -.->|Startup DDL| SQL
    CORE <--> VNPAY
    CORE <--> GHN
    CORE <--> GOOGLE
    CORE <--> GEMINI
```

### Live Auction, Settlement & Escrow Release Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Seller
    actor Buyer
    participant API as NEXUS Backend
    participant DB as PostgreSQL 18 (Triggers & Locks)
    participant VNP as VNPay Sandbox
    participant GHN as GHN Carrier

    Seller->>API: Submit Collectible + Provenance Dossier & Estimate
    API->>DB: Staff Approves Product & Dossier → Reserve Stock & Event Slot (≤ Cap)
    Buyer->>API: POST /api/v1/auctions/{id}/bids (Idempotency-Key)
    API->>DB: place_bid() [Lock: users → products → auctions → buyer_reputation]
    Note over DB: Validates step, cap, suspension & non-consecutive bid.<br/>If remaining ≤ 60s → extends ends_at +60s (auction_extensions)
    API-->>Buyer: Broadcast Live Bid & Updated Countdown via WebSocket
    API->>DB: Scheduled Advance Job settles Winner after final ends_at → Creates Order (AWAITING_PAYMENT)
    Buyer->>API: POST /api/v1/orders/{id}/payments (WALLET or VNPAY)
    alt VNPay Sandbox Checkout
        VNP->>API: HMAC-Verified IPN / querydr Reconciliation (provider_paid_at ≤ payment_due_at)
    else Internal Buyer Wallet
        API->>DB: Atomic DEBIT in wallet_ledger (Deferred Balance Invariant Check)
    end
    Seller->>API: Upload Packing Evidence Photos & Create Shipment
    API->>GHN: Create Waybill (client_order_code) + Sync Webhook / Polling
    GHN-->>API: Delivered → Buyer Confirms Receipt (or Protection Window Completes)
    API->>DB: PayoutControlService verifies 0 Open Cases / Holds → Credits seller_fund_ledger
```

---

## ✨ Core Capabilities & Domain Rules

### 1. Enforced Modular Monolith & Zero-ORM Persistence
- **Strict 5-Package Module Contract**: Every business module under `com.group04.platform.<module>` contains *exclusively* five flat packages (`controller`, `service`, `repository`, `dto`, `model`). Controllers never touch repositories; `JdbcTemplate` never leaks outside `repository` and `platform`.
- **Compile & Verify Guardrails**: `ArchitectureTest` combines `ApplicationModules.verify()` from Spring Modulith with custom structural rules—forbidding circular dependencies, cross-module repository/DTO coupling, and `*Impl`/`Abstract*` naming anti-patterns. Cross-module calls occur strictly through `@NamedInterface("api")` services and `@NamedInterface("model")` types.
- **Deterministic Lock Ordering**: Concurrent transactions touching shared entities acquire row locks in canonical order (`users → products → auctions → buyer_reputation` for bidding/penalties; `users → wallets → orders/topups → payments` for money flows), verified deadlock-free under contention by `LockOrderDeadlockTest` inspecting `pg_stat_database.deadlocks`.
- **Least-Privilege Dual PostgreSQL Roles**: Flyway migrations run at boot via `nexus_migrator`, while application queries execute exclusively as `nexus_app` (no DDL/superuser rights).

### 2. Live Collectibles Auctions & Provenance Dossiers
- **Scheduled Event Calendar**: Bi-weekly house events (Wednesdays & Fridays at `00:00 Asia/Ho_Chi_Minh`, 24h base window) plus Admin-managed monthly openings and audited date rescheduling via `move_auction_event()` (`auction_event_changes`).
- **Unlimited `+60s` Anti-Sniping**: Any valid bid accepted within the final 60 seconds atomically extends that specific lot's `ends_at` by `+60s` inside PostgreSQL's `place_bid()` using server `clock_timestamp()`, recording an immutable `auction_extensions` audit row.
- **Rich Auction Mechanics**: Dynamic bid increments, hidden reserve prices (`NONE` / `NOT_MET` / `MET`), instant **Buy-It-Now (BIN)** (`≥ 130%` of start price, up to `130M VND`), valuation-backed bounds (`10%–100%` start vs. approved estimate), atomic per-event seller quotas (`seller_event_slots`), and automated relisting (`autoRelist`) into subsequent open events.
- **Collector Provenance Dossiers**: Category-specific `JSONB` attribute schemas (`categories.attribute_schema`), provenance documentation, media evidence, and staff appraisal claim/review workflows (`dossier-controller`).

### 3. Fail-Closed Payments, Append-Only Ledgers & Reconciliation
- **Buyer Internal Wallet (`wallets` + `wallet_ledger`)**: Append-only ledger protected by database triggers blocking `UPDATE`/`DELETE` and deferred commit triggers enforcing `wallets.balance = Σ CREDIT − Σ DEBIT ≥ 0`.
- **VNPay Sandbox Integration**: Full HMAC-SHA512 signed checkout (`NXP…`), wallet top-up (`NXW…`), and seller package purchase flows. Separates `provider_paid_at` (`vnp_PayDate`) from `ipn_received_at` so on-time payments settled by delayed callbacks still honor auction deadlines, while late/duplicate captures route automatically to `EXTRA_CAPTURE` financial review queues without reviving expired orders.
- **Resumable Attempts & Four-Eyes Refunds**: Pending sandbox payments/top-ups can be safely re-signed from their *original* creation timestamp without extending deadlines. Wallet refunds enforce a **four-eyes approval rule** (requester ≠ approver), while VNPay payments refund through the official VNPay Refund API.

### 4. Seller Trust Tiers, Buyer Reputation & Logistics
- **4-Tier Seller Trust Program (`SellerProgramService`)**: Earned organically from order volume and complaint rate (`0 Unverified` → `1 Verified` → `2 Trusted` → `3 Elite`), governing per-lot value caps (`5M` to `500M VND`), daily sales/withdrawal limits, and post-completion escrow hold days (`0–4 days`), complemented by optional **VIP** and **PRO** listing packages.
- **100-Point Buyer Reputation & Bid Suspension**: Verified auction non-payment deducts `-10` points in an immutable `reputation_ledger`. Accumulating **3 active violations within a sliding 30-day window** triggers an automatic **7-day bidding suspension** enforced at both the service layer (`403 BID_SUSPENDED`) and the `place_bid()` database function; single-use Admin penalty reversals recalculate and lift active suspensions automatically.
- **GHN Logistics & Evidence Controls**: Structured 34-province/ward address resolution against GHN master data, cryptographically signed shipping fee quotes (`expires.fee.signature`), mandatory packing/unboxing photo evidence for high-value orders (`≥ 20M VND`), `X-Nexus-Webhook-Token` webhook ingestion, and periodic `shipping-order/detail` polling fallback.
- **Conversations & Gemini AI Assistant**: Buyer–Shop messaging, Support ticket chat, and quota-governed **Google Gemini** integration for grounded marketplace policy Q&A (with offline FAQ fallback) and seller product description drafting.

---

## 🧩 Domain Modules & Feature Slices

<details>
<summary><strong>Backend Bounded Contexts (<code>BE/src/main/java/com/group04/platform</code>) — Click to expand</strong></summary>

| Module | Core Responsibilities |
| :--- | :--- |
| `identity` | Registration, Email OTP, Google OAuth 2.0 Sign-In, opaque SHA-256 access tokens, single-use rotating refresh tokens, single-role DB RBAC, structured Vietnam address book, seller onboarding applications & legal consents |
| `catalog` | Category schemas (`JSONB`), product lifecycle & moderation, accent-insensitive search, product codes/galleries, collector provenance dossiers, appraisal workflows, saved searches, shop profiles & follows |
| `inventory` | Stock reservations, hold release on expiration/cancellation, auction unit locking |
| `auctions` | Monthly/bi-weekly auction events, custom demo events, atomic seller slot quotas, `place_bid` + `+60s` anti-sniping, hidden reserves, Buy-It-Now, watchlists, live WebSocket broadcasts, winner settlement & auto-relist |
| `orders` | Multi-shop cart, coupon campaigns & checkout application, direct & auction winner orders, order timeline events, buyer/seller sales reporting & CSV export |
| `payments` | Buyer wallet & append-only `wallet_ledger`, VNPay Sandbox checkout/top-up/refunds, `querydr` reconciliation, four-eyes wallet refunds, seller `seller_funds` & `seller_fund_ledger`, payout holds, bank accounts & withdrawals |
| `fulfillment` | Seller order preparation, GHN & simulator waybill creation, signed shipping fee quotes, packing/unboxing photo evidence, GHN webhook & polling synchronization, delivery exception queues |
| `aftersales` | Buyer complaints, return/dispute case state machines, evidence attachments, operations arbitration & refund triggers |
| `reputation` | 100-point `buyer_reputation` & `reputation_ledger`, 3-in-30-days `SuspensionPolicy`, Admin penalty reversal, 4-tier seller trust program, VIP/PRO packages, order reviews & review moderation |
| `notifications` | In-app notification inbox, auction/calendar/order/moderation alerts, platform announcements, real-time push |
| `media` | Validated image/document uploads (PNG, JPEG, WebP), product galleries, complaint & dossier evidence storage |
| `platform` | Shared technical kernel (`auth`, `audit`, `crypto`, `idempotency`, `jdbc`, `validation`, `web`, and external `integration` ports for `vnpay`, `carrier`, `mail`, `payment`, `payout`) |

</details>

<details>
<summary><strong>Frontend Feature Architecture (<code>FE/src/features</code>) — Click to expand</strong></summary>

| Feature Slice | Key Screens & User Journeys |
| :--- | :--- |
| `catalog` · `inventory` | Curated storefront, accent-insensitive filter/search, saved searches, shop pages, seller product editor, dynamic category attributes, collector dossier & appraisal studio |
| `auctions` | Featured live discovery carousel, event calendar, real-time bidding room with quick-increment controls, extension history, Buy-It-Now, watchlists & seller lot scheduling |
| `checkout` · `orders` | Multi-shop cart, signed shipping fee preview, coupon selector, order status matrix, packing/unboxing evidence uploader |
| `payments` · `wallet` · `funds` | VNPay Sandbox redirect/return handler, resumable payments, buyer wallet top-up & ledger explorer, seller escrow balance, payout holds, bank accounts & withdrawals |
| `fulfillment` · `aftersales` | Seller shipment dispatch, live GHN tracking status badges, complaint/dispute filing & evidence timelines |
| `identity` · `program` · `reputation` | Email OTP & Google Sign-In, session renewal, address book, seller onboarding, trust level & VIP/PRO package console, buyer reputation & bid suspension status |
| `chat` · `notifications` · `legal` | Shop messaging, Support chat, Gemini AI policy assistant, live notification drawer, terms & consent flows |
| `operations` · `dashboard` | Staff/Admin moderation queues (products, dossiers, reviews, sellers), auction calendar controls, reconciliation & payout-hold queues, audit logs & analytics |

</details>

---

## 📂 Repository Structure

```text
NEXUS-Marketplace-Auction-Platform/
├── BE/                                  # Spring Boot 4.1 + Spring Modulith + Pure JDBC Backend
│   ├── ci/                              # Test database bootstrap SQL
│   ├── docker/                          # PostgreSQL initialization & per-member Compose templates
│   ├── docs/                            # 30+ Engineering Specs, OpenAPI 3.1 JSON, ERD, DBML & Schema SQL
│   ├── scripts/                         # PowerShell/Node/Python DB setup, Docker, E2E, RBAC & VNPay tools
│   ├── src/main/java/com/group04/platform/
│   │   ├── aftersales/                  # Complaints, disputes & resolution workflows
│   │   ├── auctions/                    # Events, bidding, +60s anti-sniping, BIN & auto-relist
│   │   ├── catalog/                     # Products, moderation, dossiers, appraisals & shops
│   │   ├── fulfillment/                 # Shipments, GHN integration & packing/unboxing evidence
│   │   ├── identity/                    # Auth, OTP, Google OAuth2, sessions, RBAC & addresses
│   │   ├── inventory/                   # Stock reservations & unit holds
│   │   ├── media/                       # Validated media & document storage
│   │   ├── notifications/               # In-app inbox, announcements & alerts
│   │   ├── orders/                      # Cart, coupons, checkout & sales reports
│   │   ├── payments/                    # Wallet, VNPay, refunds, seller funds & payout holds
│   │   ├── reputation/                  # Buyer reputation, suspensions, seller tiers & reviews
│   │   └── platform/                    # Shared auth, audit, crypto, idempotency, JDBC & integrations
│   ├── src/main/resources/db/migration/ # 72 Flyway SQL migrations (V1__ .. V72__)
│   ├── src/test/java/                   # 105 Architecture & Real-PostgreSQL Integration Test Suites
│   ├── compose.yml                      # Full-stack Docker Compose (PostgreSQL 18 + BE + FE + Test Runner)
│   └── pom.xml                          # Maven build (Java 21, Spring Boot 4.1.1, JaCoCo)
├── FE/                                  # React 19 + TypeScript 5.9 + Vite 8.3 Frontend SPA
│   ├── deploy/                          # Production Nginx reverse-proxy & SPA configuration
│   ├── docs/                            # NEXUS Midnight Auction Design System & production notes
│   ├── e2e/                             # 24 Playwright real-browser end-to-end journey suites
│   ├── public/                          # Branded typography, curated visual assets & static config
│   ├── scripts/                         # FE runner & Stitch design conversion utilities
│   ├── src/
│   │   ├── app/                         # QueryClient, session providers, workspace layouts & RBAC route guards
│   │   ├── features/                    # 18 self-contained domain feature slices
│   │   └── shared/                      # API client, hooks, UI primitives & Midnight Auction design tokens
│   └── package.json                     # Node >= 22.12 scripts & dependencies
├── docs/assets/                         # Repository visual assets
├── README.md                            # English documentation (current file)
└── README.vi.md                         # Tài liệu Tiếng Việt chi tiết
```

---

## 🚀 Quick Start

### Prerequisites
- **Option A (Docker — Fastest)**: [Docker Desktop](https://www.docker.com/products/docker-desktop/) with Docker Compose v2.
- **Option B (Native Local)**: **JDK 21+**, **Maven 3.9+**, **PostgreSQL 16–18** (`initdb`, `pg_ctl`, `psql`), and **Node.js 22.12+**.

---

### Option A: One-Command Full-Stack Docker Compose (Recommended)

`BE/compose.yml` orchestrates an isolated **PostgreSQL 18** instance (`nexus_migrator` + `nexus_app`), the **Spring Boot Backend**, and the **Nginx-served Frontend** (`FRONTEND_CONTEXT=../FE`).

```powershell
cd BE
.\scripts\docker.ps1 up
```

> [!TIP]
> On first launch, `docker.ps1 up` automatically generates git-ignored `.env.docker` with cryptographically random database passwords and signing keys. Configure `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, or set `NEXUS_PAYMENT_PROVIDER=simulator` in `BE/.env.docker` if running offline without VNPay Sandbox credentials.

| Service | Local URL | Notes |
| :--- | :--- | :--- |
| **Web Application (FE)** | `http://127.0.0.1:15173` | Proxies `/api` & WebSocket to Backend |
| **Backend API** | `http://127.0.0.1:18080/api/v1` | Problem-Details JSON + Idempotency |
| **Swagger UI / OpenAPI** | `http://127.0.0.1:18080/swagger-ui.html` | Enabled in `demo` profile (`/v3/api-docs`) |
| **Actuator Health** | `http://127.0.0.1:18080/actuator/health` | Liveness & DB readiness probe |
| **PostgreSQL 18** | `127.0.0.1:55432` | Bound strictly to `127.0.0.1` loopback |

Useful lifecycle commands:
```powershell
.\scripts\docker.ps1 status        # Inspect container health
.\scripts\docker.ps1 logs          # Tail service logs
.\scripts\docker.ps1 test          # Execute full Maven verify inside isolated container
.\scripts\docker.ps1 down          # Stop containers (preserves database volume)
```

---

### Option B: Native Local Development (Hot-Reload + Isolated Local PG Cluster)

#### 1. Bootstrap Isolated PostgreSQL Cluster & Backend
`setup-local-db.ps1` initializes a private PostgreSQL cluster inside `BE/.local/postgres-data` without touching any existing Windows PostgreSQL service:

```powershell
cd BE
.\scripts\setup-local-db.ps1
. .\.local\env.ps1

# For local offline development without VNPay merchant keys, enable simulator mode explicitly:
$env:NEXUS_PAYMENT_PROVIDER = "simulator"
$env:NEXUS_AUTH_OTP_ENABLED = "false"

mvn -B -ntp spring-boot:run
```

*(Optional)* Seed 8 curated showcase products via API (idempotent):
```powershell
node .\scripts\seed-demo-products.mjs http://127.0.0.1:18080 "NexusDemo!2026"
```

#### 2. Launch Frontend Dev Server
Open a second terminal:
```powershell
cd FE
npm ci
npm run dev
```
Open **`http://127.0.0.1:15173`** in your browser.

---

### 🔐 Seeded Demo Accounts (`demo` Profile)

Each account holds **strictly one role** enforced in the database at every request (`V2__demo_fixtures.sql`):

| Account Email | Role | Primary Capabilities |
| :--- | :--- | :--- |
| `buyer-a@nexus-demo.invalid` | `BUYER` | Browse catalog, place live bids / BIN, manage wallet, checkout, track GHN parcels, file disputes |
| `buyer-b@nexus-demo.invalid` | `BUYER` | Competing bidder for testing real-time outbid alerts & `+60s` anti-sniping extensions |
| `seller-a@nexus-demo.invalid` | `SELLER` | List products & provenance dossiers, schedule auction lots, dispatch shipments, manage funds |
| `seller-b@nexus-demo.invalid` | `SELLER` | Secondary shop for testing multi-shop cart, coupons & seller trust tiers |
| `support@nexus-demo.invalid` | `SUPPORT` | Reconcile payments/shipments, arbitrate aftersales disputes, review moderation & support chat |
| `admin@nexus-demo.invalid` | `ADMIN` | Manage auction event calendar, verify sellers, release payout holds, reverse reputation penalties |

> Default local demo password for all seeded fixture accounts: `NexusDemo!2026` *(local demo fixtures only — never use in production).*

---

## ⚙️ Environment Configuration

All sensitive credentials are supplied strictly via environment variables (templates in [`BE/.env.example`](./BE/.env.example) and [`FE/.env.example`](./FE/.env.example)):

| Group | Key Variables | Behavior |
| :--- | :--- | :--- |
| **Database & Security** | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `MIGRATION_USER`, `MIGRATION_PASSWORD`, `NEXUS_DEMO_SIGNING_KEY` | Dual-role PostgreSQL connection (`nexus_app` / `nexus_migrator`) & token signing |
| **Auth, OTP & Google** | `NEXUS_AUTH_OTP_ENABLED`, `NEXUS_MAIL_MODE` (`log`\|`smtp`), `NEXUS_SMTP_*`, `GOOGLE_CLIENT_ID` | Email OTP verification (`log` prints OTP locally) & Google OAuth 2.0 Web Sign-In |
| **Payments (VNPay)** | `NEXUS_PAYMENT_PROVIDER` (`vnpay`\|`simulator`), `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_RETURN_URL` | Fail-closed in `vnpay` mode if keys are missing; `simulator` for offline/automated tests |
| **Logistics (GHN)** | `NEXUS_CARRIER_PROVIDER` (`simulator`\|`ghn`), `NEXUS_CARRIER_GHN_TOKEN`, `NEXUS_CARRIER_GHN_SHOP_ID`, `NEXUS_CARRIER_GHN_WEBHOOK_TOKEN` | Connects to GHN Staging/Live API + `X-Nexus-Webhook-Token` verification |
| **Gemini AI Assistant** | `NEXUS_ASSISTANT_GEMINI_ENABLED`, `GEMINI_API_KEY`, `NEXUS_ASSISTANT_GEMINI_MODEL` | Enables AI-grounded buyer policy assistant & seller draft generator with daily quotas |

---

## 🧪 Testing & Verification

NEXUS avoids in-memory database mocks (`H2` is banned). Every backend test runs against a **real PostgreSQL instance** over real HTTP endpoints.

```powershell
# 1. Backend: Spring Modulith ArchitectureTest + 105 Real-PostgreSQL Integration Suites + JaCoCo Report
cd BE
. .\.local\env.ps1
mvn -B -ntp verify

# 2. Frontend: TypeScript Project References + Zero-Warning ESLint + 75 Vitest Suites + Production Build
cd ..\FE
npm run typecheck
npm run lint
npm test
npm run build

# 3. End-to-End Real Browser Journeys (Playwright against running PostgreSQL + BE + FE)
$env:NEXUS_FE_URL = "http://127.0.0.1:15174"
$env:NEXUS_BROWSER_CHANNEL = "msedge"
node e2e/run-all.mjs
```

Additional verification utilities in [`BE/scripts/`](./BE/scripts):
- `node scripts/role-matrix-check.mjs <be-url>` — Verifies positive RBAC permissions per role.
- `node scripts/role-readonly-check.mjs <be-url>` — Verifies cross-tenant isolation & write-protection invariants.
- `node scripts/restart-recovery-check.mjs` — Proves in-flight payments & top-ups settle exactly once across server restarts.
- `.\scripts\upgrade-check.ps1` — Validates clean Flyway schema upgrades from historical baselines to `V72`.

---

## 📚 Documentation Hub

Detailed Vietnamese & English engineering specifications are versioned alongside the code:

| Area | Reference Documents |
| :--- | :--- |
| **Architecture & Setup** | [Backend Architecture](./BE/docs/architecture.md) · [Local Setup](./BE/docs/local-setup.md) · [Docker Guide](./BE/docs/docker.md) · [Team Docker](./BE/docs/team-docker.md) · [Production Scope](./BE/docs/production.md) · [Known Limitations](./BE/docs/known-limitations.md) |
| **Domain & Business Rules** | [Auction, Reputation & Seller Funds Rules](./BE/docs/auction-rules.md) · [Marketplace Tiers, Packages & GHN Rules](./BE/docs/marketplace-rules.md) · [Money Flow, Wallet Ledger & VNPay](./BE/docs/money-flow-and-payments.md) |
| **Identity & Integrations** | [Accounts & Single-Role RBAC](./BE/docs/accounts-and-roles.md) · [Email OTP & Google OAuth 2.0](./BE/docs/auth-otp-google.md) · [VNPay Sandbox & IPN Tunnel](./BE/docs/vnpay-sandbox.md) |
| **API Reference** | [API Conventions](./BE/docs/api.md) · [247 Endpoint Catalog (`/api/v1`)](./BE/docs/api-endpoints.md) · [OpenAPI 3.1 Specification (`openapi.json`)](./BE/docs/api/openapi.json) |
| **Database Engineering** | [Entity-Relationship Diagram (`ERD.md`)](./BE/docs/database/ERD.md) · [Data Dictionary](./BE/docs/database/data-dictionary.md) · [DBML Model (`nexus.dbml`)](./BE/docs/database/nexus.dbml) · [Full DDL (`schema.sql`)](./BE/docs/database/schema.sql) · [Permission Matrix](./BE/docs/database/permission-matrix.md) |
| **Frontend Design System** | [NEXUS Midnight Auction Design System](./FE/docs/design-system.md) · [Frontend README](./FE/README.md) |

---

## 👥 Engineering Team

Developed by **Group 04 (`HCM26_CPL_JS_JAVA_04`)** — **FPT University & FPT Software Academy OJT Capstone**:

| Member | GitHub / Handle | Role |
| :--- | :--- | :--- |
| **Nguyễn Dư** | [@NgDu5](https://github.com/NgDu5) | Full-Stack Engineer (Backend & Frontend) |
| **Nguyễn Hồng Thái** | `Nguyễn Hồng Thái` | Full-Stack Engineer & Architecture Lead |
| **Võ An Bình** | `An Bình` | Full-Stack Engineer (Frontend & Auction UX) |
| **Bùi Văn Phương** | `Phuong Bui` | Full-Stack Engineer (Backend & Frontend) |
| **Tạ Đào Thiên Phước** | `Ta Dao Thien Phuoc` | Full-Stack Engineer (Backend & Frontend) |
| **Đinh Duy** | `duydinh2508` | Full-Stack Engineer (Backend & Frontend) |

---

<div align="center">
  <sub>Built with rigor using <strong>Spring Boot 4.1</strong>, <strong>Spring Modulith</strong>, <strong>PostgreSQL 18</strong>, and <strong>React 19</strong> · <strong>NEXUS</strong> © 2026 Group 04</sub>
</div>
