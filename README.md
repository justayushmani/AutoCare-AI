# AutoCare AI

**AI-powered automotive customer support, embedded Kipps.AI voice automation, service slot scheduling, and CRM workflow orchestration.**

[![Hackathon](https://img.shields.io/badge/Hackathon-Kipps.AI%20Agentic%20AI%20Season%202-blueviolet)](#)
[![Track](https://img.shields.io/badge/Track-Customer%20Support-ff69b4)](#)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7?logo=netlify&logoColor=white)](https://auto-care-io.netlify.app/)
[![React](https://img.shields.io/badge/React-18%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.x-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Kipps.AI](https://img.shields.io/badge/Platform-Kipps.AI%20Voice%20%26%20CMS-0A66C2)](https://kipps.ai/)

**Category:** AI-Powered Automotive Customer Support  
**Hackathon:** Kipps.AI Agentic AI Hackathon Season 2 (Customer Support Track)  
**Live App:** [https://auto-care-io.netlify.app/](https://auto-care-io.netlify.app/)  
**Repository:** [https://github.com/justayushmani/AutoCare-AI](https://github.com/justayushmani/AutoCare-AI)

AutoCare AI helps automobile service centres automate voice customer support, vehicle and owner lookup, service appointment scheduling, CRM tagging, follow-up reminders, and human support escalation through an integrated **Kipps.AI Voice Agent**, **Express.js REST backend**, and **React operations dashboard**.

> ### Quick Judge Access (Live Deployment)
> - **Deployed Dashboard:** [https://auto-care-io.netlify.app/](https://auto-care-io.netlify.app/)
> - **Admin Sign-In Credentials** *(click **Admin Sign In** in the top-right bar to unlock Customers, Contacts, and Support Center)*:
>   - **Username:** `ayush1234` (`ADMIN_USERNAME`)
>   - **Password:** `verytough` (`ADMIN_PASSWORD`)
> - **What to Try:** Check **System Status** (`/system-status`) for live Kipps.AI connectivity, test **Service Booking** (`/bookings`) with phone lookup & slot validation, and launch a real voice session on **AI Voice Agent** (`/voice-agent`). *(Note: Render free-tier backend may take ~30s on the first cold-start request.)*

---

## Table of Contents

- [1. Problem Statement](#1-problem-statement)
- [2. Key Features](#2-key-features)
- [3. Screenshots and Demo](#3-screenshots-and-demo)
- [4. System Architecture](#4-system-architecture)
- [5. Technology Stack](#5-technology-stack)
- [6. Kipps.AI Integration](#6-kippsai-integration)
- [7. Application Workflow](#7-application-workflow)
- [8. Project Folder Structure](#8-project-folder-structure)
- [9. Installation and Local Setup](#9-installation-and-local-setup)
- [10. Environment Variables](#10-environment-variables)
- [11. API Documentation](#11-api-documentation)
- [12. Security](#12-security)
- [13. Testing](#13-testing)
- [14. Future Improvements](#14-future-improvements)
- [15. Contributors and Acknowledgements](#15-contributors-and-acknowledgements)
- [16. License](#16-license)

---

## 1. Problem Statement

Automobile service centres handle high volumes of inbound customer inquiries across voice calls and front-desk operations, leading to several recurring bottlenecks:

- **Manual Appointment Scheduling:** Checking workshop slot availability, avoiding Sunday closures, and preventing double bookings manually causes delays and scheduling errors.
- **Repetitive Customer Queries:** Advisors spend excessive time answering routine questions about available slots, booking confirmations, and basic service details.
- **Difficulty Managing Customer & Vehicle Information:** Staff frequently need to look up a caller's profile alongside vehicle metadata (`Vehicle Model`, `Vehicle Number`, `Current KM`) across disconnected records.
- **Delayed Support Handling:** Complex technical complaints or urgent requests lack structured conversation summaries when escalated to human advisors.
- **Lack of Timely Appointment Follow-ups:** Without automated reminder triggers before an appointment, no-shows increase and follow-up tracking remains inconsistent.

### How AutoCare AI Solves This

AutoCare AI combines a **Kipps.AI Voice Agent** (supporting English and Hindi conversations) with a **Node.js/Express backend** and a **React + Vite dashboard**:
- Callers can speak directly with the embedded Kipps.AI Voice Agent or be assisted by service staff through the dashboard.
- Customer profiles, vehicle details, appointment metadata, and CRM tags are synced directly with **Kipps.AI Contacts/CMS**.
- Slot availability validation, conflict prevention, follow-up date calculation, and support ticket creation are enforced consistently by the Express backend.

---

## 2. Key Features

### Implemented Features

- **Embedded Kipps.AI Voice Agent:** Interactive web voice call component (`KippsVoiceAgent.jsx`) using the official Kipps.AI iframe integration with unique per-session `caller_id`, required `phone_number`, optional `caller_name`, microphone permission helper, and embed display/autocall controls.
- **English & Hindi Voice Support:** Bilingual conversational support configured at the Kipps.AI Voice Agent instruction and speech layer, surfaced clearly in the Voice Agent dashboard.
- **Customer Registration & Contact Management:** List Kipps.AI contacts, search by name/phone/vehicle/tag, register new vehicle owners (`POST /api/customers`), and update contact records (`PATCH /api/contacts/:id`).
- **Customer Vehicle Information Retrieval:** Phone-number lookup (`GET /api/customers/vehicle`) returning normalized customer identity alongside `Vehicle Model`, `Vehicle Number`, and `Current KM`.
- **Real-Time Service Slot Availability:** Validates dates (`YYYY-MM-DD`), blocks past dates and Sundays, and returns remaining open slots from six daily workshop slots (`10:00 AM` to `04:00 PM`).
- **Service Appointment Booking:** Customer-first booking workflow (`POST /api/bookings`) that verifies an existing Kipps.AI contact, prevents double-booked slots, and updates Kipps CMS custom fields (`Appointment Date`, `Appointment Time`, `Follow-up Date`, `Service Status: "Booked"`).
- **Automatic Customer Tagging in Kipps.AI:** Applies `"New Customer"` upon customer creation and supports appending deduplicated tags (such as `"Service Booked"`) via `POST /api/customers/tag`.
- **Support Ticket Creation & Escalation:** Captures `phone_number`, `customer_name`, `reason`, `conversation_summary`, and `priority` (`low`, `medium`, `high`) via `POST /api/support/escalate`, generating tracked `TICKET-<uuid>` records.
- **Operations Dashboard:** Dark SaaS React dashboard displaying live bookings, daily slot capacity charts (Recharts), customer records, and support escalations.
- **System Health Monitoring:** Dedicated System Status page polling `GET /`, `GET /api/health/kipps`, and `GET /api/health/workflow` with timestamps and sanitized error reporting.

### Optional / Configurable Features

- **Appointment Follow-up Workflow (`KIPPS_FOLLOWUP_ENABLED=true`):** When enabled in `server/.env` with `KIPPS_FOLLOWUP_WEBHOOK_URL` and `KIPPS_WORKFLOW_API_KEY`, booking an appointment automatically calculates `follow_up_date` (1 day before the appointment, clamped to today) and triggers the **AutoCare AI - Service Follow-up** webhook in Kipps.AI.
- **Custom Dashboard Signing Secret (`SESSION_SECRET`):** Optional dedicated HMAC-SHA256 key for signing `autocare_session` cookies (otherwise derived from `AUTOCARE_API_TOKEN` or `ADMIN_PASSWORD` via HMAC).

> **Planned Features:** Persistent database storage, automated test suites, and booking reschedule/cancellation flows are **not** yet implemented and are listed in [Future Improvements](#14-future-improvements).

---

## 3. Screenshots and Demo

### Live App & Demo Video

- **Live Deployed App:** [https://auto-care-io.netlify.app/](https://auto-care-io.netlify.app/) (Demo Admin Login: `ayush1234` / `verytough`)
- **Public Demo Video:** [https://youtu.be/9UB1p50v7J0](https://youtu.be/9UB1p50v7J0)

### Application Screenshots

| View | Screenshot |
| :--- | :--- |
| **Dashboard Overview (`/`)** | ![Dashboard Overview](docs/images/dashboard.jpg) |
| **Voice Agent Interface (`/voice-agent`)** | ![Voice Agent Interface](docs/images/voice%20agent.jpg) |
| **Service Booking Page (`/bookings`)** | ![Service Booking Page](docs/images/serivebooking%27.jpg) |
| **Customer Management (`/customers`)** | ![Customer Management](docs/images/customer%20managemnt.jpg) |
| **Support Management (`/support`)** | ![Support Management](docs/images/support%20system.jpg) |
| **System Status (`/system-status`)** | ![System Status](docs/images/system-status.jpg) |
| **Kipps.AI Follow-up Workflow** | ![Kipps.AI Workflow](docs/images/work%20flow.jpg) |

---

## 4. System Architecture

```mermaid
flowchart LR
    Customer["Customer (Browser / Voice Call - EN & HI)"] --> VoiceIframe["Kipps.AI Voice Agent Iframe\n(app.kipps.ai/iframe-voice-bot/.../call)"]
    Staff["Service Advisor / Admin"] --> ReactApp["React + Vite Frontend (client/)"]

    ReactApp -->|"Embeds with caller_id & phone_number"| VoiceIframe
    VoiceIframe -->|"Connected Tool Calls (Bearer Auth)"| ExpressAPI

    subgraph ExpressAPI["Node.js + Express.js Backend (server/)"]
        AuthRoutes["/api/auth (HTTP-only Cookie Session)"]
        ApiAuth["apiAuth Middleware\n(Bearer Token OR Session Cookie)"]
        BookCtrl["/api/bookings & bookingService.js\n(Slot Rules, Booking, Follow-up Trigger)"]
        CustCtrl["/api/customers\n(List, Lookup, Register, Tag)"]
        ContactCtrl["/api/contacts\n(List, Create, Lookup, Patch)"]
        SupportCtrl["/api/support\n(Escalate & List Tickets)"]
        HealthCtrl["/api/health\n(Kipps & Workflow Checks)"]
        MemStore[("In-Memory Arrays\n(bookings, supportRequests)")]

        ApiAuth --> CustCtrl
        ApiAuth --> SupportCtrl
        ApiAuth --> ContactCtrl
        BookCtrl --> MemStore
        SupportCtrl --> MemStore
    end

    ReactApp -->|"withCredentials (Protected Routes)"| AuthRoutes
    ReactApp -->|"withCredentials (Protected Routes)"| ApiAuth
    ReactApp -->|"Public REST Requests"| BookCtrl
    ReactApp -->|"Public Health Checks"| HealthCtrl

    subgraph KippsCloud["Kipps.AI Platform"]
        KippsCMS["Kipps.AI Contacts & CMS API\n(/api/v1/contacts/...)"]
        KippsWorkflow["AutoCare AI - Service Follow-up\n(Webhook Trigger)"]
    end

    CustCtrl -->|"Api-Key Auth"| KippsCMS
    ContactCtrl -->|"Api-Key Auth"| KippsCMS
    BookCtrl -->|"Sync Custom Fields"| KippsCMS
    BookCtrl -->|"POST Follow-up Payload (Optional)"| KippsWorkflow
```

---

## 5. Technology Stack

| Layer | Technologies Used | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React `18.3`, Vite `6.0`, Tailwind CSS `3.4`, React Router DOM `6.28`, Axios `1.7`, Lucide React, Recharts `2.15` | Responsive dark SaaS dashboard, routing, API client, charts, and embedded Kipps.AI voice UI |
| **Backend** | Node.js (ES Modules, tested on `v22.12.0`), Express.js `5.3`, Axios `1.22`, dotenv `18.0`, Morgan `1.12` | REST API server, slot availability rules, Kipps.AI proxy/sync, and follow-up webhook orchestration |
| **AI and Voice Integration** | Kipps.AI Voice Agent (`iframe-voice-bot`), Kipps.AI Contacts/CMS API, Kipps.AI Workflow Webhook | Bilingual voice conversations (English & Hindi), CRM contact storage, tagging, and follow-up automation |
| **Data Storage** | Kipps.AI Contacts/CMS + In-Memory JavaScript Arrays (`bookings` in `bookingService.js`, `supportRequests` in `supportRoutes.js`) | Persistent customer/vehicle/appointment fields in Kipps.AI; temporary runtime storage for bookings and support tickets |
| **Security and Middleware** | Helmet `9.0`, CORS `2.8` (origin allowlist + `OPTIONS` preflight), custom `apiAuth` (Bearer token + HMAC-SHA256 `HttpOnly` cookie via Node `crypto`) | HTTP security headers, cross-origin access control, server-side secret isolation, and protected route enforcement |
| **Deployment** | Node.js Express server (`npm start`, `PORT` & `NODE_ENV` aware) + Vite static production bundle (`npm run build` → `client/dist/`) | Backend configured for Render/Node hosting; frontend configured via `VITE_API_BASE_URL` |

---

## 6. Kipps.AI Integration

Kipps.AI powers three core layers of AutoCare AI: conversational voice interaction, CRM contact persistence, and post-booking follow-up automation.

### Voice Agent Integration

- **Official Kipps.AI Web Integration:** Embedded in [KippsVoiceAgent.jsx](client/src/components/voice/KippsVoiceAgent.jsx) using the official endpoint:
  ```text
  https://app.kipps.ai/iframe-voice-bot/e6d8af17-43c0-4aba-89fb-55645032075d/call
  ```
- **Dynamic Caller Parameters (`URLSearchParams`):**
  - `caller_id` *(required)*: Unique session identifier generated per voice session (`autocare-<uuid>`).
  - `phone_number` *(required)*: Real, user-entered phone number validated before initializing the iframe.
  - `caller_name` *(optional)*: Customer name injected into Kipps prompts (`{{caller_name}}`) when provided.
  - **Optional Embed Controls:** Supports Kipps.AI's verified URL flags: `autocall=true` (Start Call Automatically), `minimal_design=true` (Minimal Design), and `video_player=true` (Video Player), as well as custom template placeholders configured in Kipps.AI.
- **Browser Microphone Permission:** Sets `allow="microphone"` on the responsive `<iframe>` and provides a browser `navigator.mediaDevices.getUserMedia` / Permissions API status helper prior to starting calls.

### Contacts / CMS Integration

The Express backend communicates with Kipps.AI via [kipps.js](server/src/config/kipps.js) (`baseURL: process.env.KIPPS_BASE_URL`, `Authorization: Api-Key <KIPPS_API_KEY>`, `15000ms` timeout) and [contactService.js](server/src/services/contactService.js):

- **Contact Creation:** `POST /api/v1/contacts/contacts/` creates vehicle owners with `"New Customer"` tag and custom fields (`"Vehicle Model"`, `"Vehicle Number"`, `"Current KM"`).
- **Phone Lookup:** `GET /api/v1/contacts/view-details/:phone/` fetches an individual contact by phone number.
- **Contact Listing:** `GET /api/v1/contacts/contacts/` returns paginated contacts (`{ count, next, previous, results }`) used by `/api/customers` and `/api/contacts`.
- **Contact Updates & Tagging:** `PATCH /api/v1/contacts/contacts/:id/` updates profile fields, merges deduplicated CRM tags (e.g., `"Service Booked"`), and syncs booking metadata (`"Appointment Date"`, `"Appointment Time"`, `"Follow-up Date"`, `"Service Status": "Booked"`).

### Workflow Integration (`AutoCare AI - Service Follow-up`)

When `KIPPS_FOLLOWUP_ENABLED` is set to `"true"` in `server/.env`, [bookingService.js](server/src/services/bookingService.js) triggers the **AutoCare AI - Service Follow-up** workflow immediately after syncing the appointment to Kipps CMS:

- **Trigger:** `POST` request to `process.env.KIPPS_FOLLOWUP_WEBHOOK_URL` authenticated with `Authorization: Api-Key <KIPPS_WORKFLOW_API_KEY>`.
- **Payload Sent:**
  ```json
  {
    "phone": "+919876543210",
    "first_name": "Rahul",
    "last_name": "Sharma",
    "email": "rahul@example.com",
    "appointment_date": "2026-12-28",
    "appointment_time": "11:00 AM",
    "follow_up_date": "2026-12-27"
  }
  ```
- **Follow-up Date Calculation:** Computed server-side as 1 calendar day prior to `appointment_date` (clamped to today if the computed reminder date is earlier than today).
- **Workflow Screenshot:** See [docs/images/work%20flow.jpg](docs/images/work%20flow.jpg).

---

## 7. Application Workflow

### A. Customer Registration

1. Customer provides `first_name`, `phone_number`, `vehicle_model`, `vehicle_number`, and `current_km` (plus optional `last_name` and `email`).
2. `POST /api/customers` validates all required fields (`400` if missing) and checks Kipps.AI by `phone_number` (`409 Conflict` if already registered).
3. Backend creates the contact in Kipps.AI with `source: "MANUAL"`, `tags: ["New Customer"]`, and vehicle `custom_fields`.
4. The saved customer profile and `contact_id` become immediately available for vehicle lookup and service booking.

### B. Service Booking

1. User enters their phone number on `/bookings`.
2. Frontend calls `GET /api/customers/vehicle?phone_number=...` to check whether the customer already exists in Kipps.AI.
   - If not found, the inline registration form creates the customer via `POST /api/customers` first.
3. Customer selects a service date (`YYYY-MM-DD`); frontend queries `GET /api/bookings/slots?date=...`.
4. Backend validates the date (rejecting invalid formats, past dates, and returning `[]` on Sundays) and returns available slots from `10:00 AM`, `11:00 AM`, `12:00 PM`, `02:00 PM`, `03:00 PM`, and `04:00 PM`.
5. Customer confirms a date and available time slot; frontend submits `POST /api/bookings` with `{ phone_number, date, time }`.
6. Backend verifies slot availability and Kipps contact existence, saves the booking in memory, patches Kipps CMS `custom_fields` (`Appointment Date`, `Appointment Time`, `Follow-up Date`, `Service Status: "Booked"`), and optionally triggers the Kipps follow-up webhook.

### C. Support Escalation

1. Customer or staff member describes the issue on `/support` (or via the Kipps.AI voice agent).
2. Request is submitted to `POST /api/support/escalate` with `phone_number`, `reason`, `conversation_summary`, `priority`, and optional `customer_name`.
3. Backend validates `priority` (`low`, `medium`, or `high`), generates `ticket_id` (`TICKET-<uuid>`), and sets `status: "Pending"`.
4. Ticket is stored in the backend `supportRequests` array and displayed in the Support Center queue via `GET /api/support`.

```mermaid
flowchart TD
    Start(["Customer Starts Interaction"]) --> Phone["Enter Phone Number"]
    Phone --> Lookup["GET /api/customers/vehicle"]
    Lookup --> Exists{"Customer\nin Kipps.AI?"}
    Exists -- "No" --> Reg["POST /api/customers\n(Tag: New Customer)"]
    Reg --> Action
    Exists -- "Yes" --> Action{"Select Action"}

    Action -- "Book Service" --> Slots["GET /api/bookings/slots?date=YYYY-MM-DD"]
    Slots --> ValidDay{"Valid & Non-Sunday\nwith Open Slots?"}
    ValidDay -- "No" --> Slots
    ValidDay -- "Yes" --> Book["POST /api/bookings\n(Sync Kipps CMS Custom Fields)"]
    Book --> FollowUp{"KIPPS_FOLLOWUP_ENABLED\n== true?"}
    FollowUp -- "Yes" --> Webhook["Trigger AutoCare AI - Service Follow-up"]
    FollowUp -- "No" --> Done(["Booking Confirmed"])
    Webhook --> Done

    Action -- "Escalate Issue" --> Escalate["POST /api/support/escalate\n(low / medium / high)"]
    Escalate --> Ticket["TICKET-UUID Created\n(Status: Pending)"]
    Ticket --> Track["Tracked in GET /api/support"]
```

---

## 8. Project Folder Structure

```text
autocare-ai/
├── README.md                                  # Project documentation
├── docs/
│   └── images/
│       └── README.md                          # Screenshot placement guide
├── client/                                    # React + Vite + Tailwind CSS frontend
│   ├── .env                                   # Local frontend environment config (gitignored)
│   ├── .env.example                           # Frontend environment template
│   ├── .gitignore                             # Ignores node_modules, dist, .env
│   ├── index.html                             # HTML shell
│   ├── package.json                           # Frontend scripts (dev, build, preview)
│   ├── package-lock.json
│   ├── postcss.config.js                      # PostCSS configuration
│   ├── tailwind.config.js                     # Charcoal, electric blue & cyan theme tokens
│   ├── vite.config.js                         # Vite server configuration (port 5173)
│   └── src/
│       ├── App.jsx                            # Route definitions & context providers
│       ├── index.css                          # Tailwind directives & custom animations
│       ├── main.jsx                           # React DOM mount
│       ├── components/
│       │   ├── common/
│       │   │   ├── AuthGateModal.jsx          # HTTP-only cookie admin sign-in modal
│       │   │   ├── ConfirmDialog.jsx          # Reusable confirmation dialog
│       │   │   ├── ErrorState.jsx             # Error & auth-prompt banner component
│       │   │   ├── Loading.jsx                # Skeleton & spinner loaders
│       │   │   └── StatusBadge.jsx            # Status & priority pill badges
│       │   ├── layout/
│       │   │   ├── MainLayout.jsx             # Responsive shell & live notification feed
│       │   │   ├── Navbar.jsx                 # Top navigation, alerts & session profile
│       │   │   └── Sidebar.jsx                # Collapsible navigation sidebar
│       │   └── voice/
│       │       └── KippsVoiceAgent.jsx        # Reusable Kipps.AI iframe voice component
│       ├── context/
│       │   ├── AuthContext.jsx                # Session state & wildcard-CORS-safe auth probe
│       │   └── ToastContext.jsx               # Toast notification provider
│       ├── pages/
│       │   ├── Bookings.jsx                   # Customer-first booking & slot availability UI
│       │   ├── Contacts.jsx                   # Kipps.AI contact browser & editor
│       │   ├── Customers.jsx                  # Customer/vehicle management & tagging
│       │   ├── Dashboard.jsx                  # Overview KPIs, slot chart & activity
│       │   ├── Support.jsx                    # Support ticket queue & escalation form
│       │   ├── SystemStatus.jsx               # Backend & Kipps.AI health monitor
│       │   └── VoiceAgent.jsx                 # Voice Agent page hosting KippsVoiceAgent
│       ├── services/
│       │   ├── api.js                         # Centralized Axios client (VITE_API_BASE_URL)
│       │   ├── authService.js                 # /api/auth endpoints
│       │   ├── bookingService.js              # /api/bookings endpoints
│       │   ├── contactService.js              # /api/contacts endpoints
│       │   ├── customerService.js             # /api/customers endpoints
│       │   ├── supportService.js              # /api/support endpoints
│       │   └── systemService.js               # / and /api/health/* endpoints
│       └── utils/
│           ├── dateUtils.js                   # Date formatting, Sunday & past-date helpers
│           └── validation.js                  # Phone, email, tag & API error helpers
└── server/                                    # Node.js + Express.js backend
    ├── .env                                   # Local backend secrets (gitignored)
    ├── .env.example                           # Backend environment template
    ├── .gitignore                             # Ignores node_modules, .env, dist, coverage
    ├── package.json                           # Backend scripts (start, dev)
    ├── package-lock.json
    └── src/
        ├── server.js                          # Express app, Helmet, CORS & route mounting
        ├── config/
        │   └── kipps.js                       # Axios instance for Kipps.AI API
        ├── middleware/
        │   └── apiAuth.js                     # Bearer token OR HTTP-only cookie guard
        ├── routes/
        │   ├── authRoutes.js                  # /api/auth (login, session, logout)
        │   ├── bookingRoutes.js               # /api/bookings (slots, create, list)
        │   ├── contactRoutes.js               # /api/contacts (list, create, get, patch)
        │   ├── customerRoutes.js              # /api/customers (list, vehicle, create, tag)
        │   ├── healthRoutes.js                # /api/health (kipps & workflow)
        │   └── supportRoutes.js               # /api/support (escalate & list tickets)
        └── services/
            ├── authService.js                 # HMAC-SHA256 session signing & validation
            ├── bookingService.js              # Slot rules, booking & follow-up webhook
            └── contactService.js              # Kipps.AI Contacts API wrapper
```

---

## 9. Installation and Local Setup

### Prerequisites

- **Node.js** (v18+ recommended; verified on `v22.12.0`) and **npm** (`10.x`)
- A **Kipps.AI** account with an API key (`KIPPS_API_KEY`) and Voice Agent configured

### 1. Clone the Repository

```bash
git clone https://github.com/justayushmani/AutoCare-AI.git
cd AutoCare-AI
```

### 2. Install Backend Dependencies & Configure `.env`

```bash
cd server
npm install
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
```

Update `server/.env` with your real `KIPPS_API_KEY`, `AUTOCARE_API_TOKEN`, and `PORT=5000`.

### 3. Install Frontend Dependencies & Configure `.env`

```bash
cd ../client
npm install
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
```

Ensure `client/.env` sets `VITE_API_BASE_URL=http://localhost:5000` for local development (or your deployed backend URL).

### 4. Start the Backend Server

From `server/`:

```bash
npm run dev    # Runs nodemon src/server.js (development)
# or
npm start      # Runs node src/server.js (production)
```

The backend runs on `http://localhost:5000` (or the numeric `PORT` defined in `server/.env`).

### 5. Start the Frontend Development Server

From `client/`:

```bash
npm run dev
```

The frontend starts on `http://localhost:5173`.

### 6. Access the Dashboard

1. Open `http://localhost:5173` in Chrome/Edge.
2. Check **System Status** (`/system-status`) to verify backend and Kipps.AI connectivity.
3. Click **Admin Sign In** in the top bar and enter your configured `ADMIN_USERNAME` and `ADMIN_PASSWORD` (from `server/.env`) to establish an HTTP-only session cookie and unlock protected Customer, Contact, and Support routes.

### 7. Deploying to Render (Backend) & Netlify (Frontend)

#### Backend on Render (`server/`)
1. Create a Render **Web Service** pointing to the `server` root directory with Build Command `npm install` and Start Command `npm start`.
2. In **Render Dashboard → Environment → Environment Variables**, configure:
   - `NODE_ENV` = `production`
   - `CLIENT_ORIGIN` = `https://auto-care-io.netlify.app,http://localhost:5173`
   - `KIPPS_BASE_URL` = `https://backend.kipps.ai`
   - `KIPPS_API_KEY` = *(your Kipps.AI API key)*
   - `AUTOCARE_API_TOKEN` = *(your bearer token for Kipps.AI tool calls)*
   - `ADMIN_USERNAME` = *(your chosen admin username)*
   - `ADMIN_PASSWORD` = *(your strong admin password)*
   - `SESSION_SECRET` = *(recommended random 32+ char secret for HMAC cookie signing)*
   - Optional follow-up workflow vars: `KIPPS_FOLLOWUP_ENABLED`, `KIPPS_FOLLOWUP_WEBHOOK_URL`, `KIPPS_WORKFLOW_API_KEY`
3. Render automatically injects `PORT` and terminates HTTPS (`x-forwarded-proto: https`), so `authService.js` issues cross-site cookies with `HttpOnly; SameSite=None; Secure`.

#### Frontend on Netlify (`client/`)
1. Connect the repository to Netlify (root `netlify.toml` sets `base = "client"`, `command = "npm run build"`, and `publish = "dist"`).
2. In **Netlify → Site configuration → Environment variables**, set `VITE_API_BASE_URL` = `https://autocare-ai-1.onrender.com` (no trailing slash).

---

## 10. Environment Variables

### Backend (`server/.env`)

Template file: [server/.env.example](server/.env.example)

| Variable | Required | Where Used | Purpose |
| :--- | :--- | :--- | :--- |
| `PORT` | No (default `5000`) | `server/src/server.js` | Numeric port the Express server listens on (provided automatically by Render) |
| `NODE_ENV` | No (`production` on Render) | `authService.js` | Controls `Secure` and `SameSite` cookie attributes (`production` uses `SameSite=None; Secure`) |
| `CLIENT_ORIGIN` | No | `server/src/server.js` | Comma-separated allowed frontend origins merged with defaults (`https://auto-care-io.netlify.app`, `http://localhost:5173`) |
| `KIPPS_BASE_URL` | **Yes** | `kipps.js`, `healthRoutes.js` | Base URL for Kipps.AI API (e.g., `https://backend.kipps.ai`) |
| `KIPPS_API_KEY` | **Yes** | `kipps.js`, `healthRoutes.js` | Kipps.AI API key sent as `Authorization: Api-Key <key>` |
| `AUTOCARE_API_TOKEN` | **Yes** | `apiAuth.js`, `authService.js` | Bearer token checked by `apiAuth` for Kipps.AI tool requests |
| `ADMIN_USERNAME` | **Yes** (for Admin Login) | `authService.js`, `authRoutes.js` | Admin username validated by `POST /api/auth/login` |
| `ADMIN_PASSWORD` | **Yes** (for Admin Login) | `authService.js`, `authRoutes.js` | Admin password validated by `POST /api/auth/login` using timing-safe comparison |
| `SESSION_SECRET` | Recommended | `authService.js` | Dedicated HMAC-SHA256 signing secret for `autocare_session` HTTP-only cookies |
| `KIPPS_FOLLOWUP_ENABLED` | No | `bookingService.js` | Set to `"true"` to trigger the Kipps follow-up webhook after booking |
| `KIPPS_FOLLOWUP_WEBHOOK_URL` | Conditional | `bookingService.js` | Webhook endpoint called when `KIPPS_FOLLOWUP_ENABLED=true` |
| `KIPPS_WORKFLOW_API_KEY` | Conditional | `bookingService.js`, `healthRoutes.js` | API key for `/api/health/workflow` and follow-up webhook calls |

### Frontend (`client/.env`)

Template file: [client/.env.example](client/.env.example)

| Variable | Required | Where Used | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | **Yes** (defaults to `http://localhost:5000`) | `client/src/services/api.js` | Base URL of the AutoCare AI Express backend |
| `VITE_KIPPS_AGENT_URL` | No | *Optional* | Reserved optional public URL if linking out externally |

---

## 11. API Documentation

Base URL (local): `http://localhost:5000`

### Health & Authentication Endpoints

| Method | Endpoint | Auth | Purpose | Request Params / Body | Key Response Fields |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | None | API liveness check | — | `{ success, message }` |
| `GET` | `/api/health/kipps` | None | Verify `KIPPS_API_KEY` against `${KIPPS_BASE_URL}/test/` | — | `{ success, message, data }` (or `status` on failure) |
| `GET` | `/api/health/workflow` | None | Verify `KIPPS_WORKFLOW_API_KEY` against `https://backend.kipps.ai/test/` | — | `{ success, message, data }` (or `status` on failure) |
| `POST` | `/api/auth/login` | None | Validate `ADMIN_USERNAME`/`ADMIN_PASSWORD` and set `HttpOnly` cookie | `{ username, password }` | Sets `autocare_session` cookie; returns `{ success, user: { username, role } }` |
| `GET` | `/api/auth/session` | Cookie | Verify active `autocare_session` cookie | — | `{ success, authenticated, user }` (`401` if invalid) |
| `POST` | `/api/auth/logout` | Cookie | Clear `autocare_session` cookie | — | `{ success, message }` |

### Bookings & Available Slots Endpoints

| Method | Endpoint | Auth | Purpose | Request Params / Body | Key Response Fields |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/bookings/slots` | None | Get available slots for a date | Query: `date=YYYY-MM-DD` (required) | `{ success, date, available_slots }` (`[]` on Sundays; `400` on past/invalid dates) |
| `POST` | `/api/bookings` | None | Book a slot & sync Kipps CMS | Body: `{ phone_number, date, time }` | `201`: `{ success, message, data: { id, contact_id, phone_number, date, time, follow_up_date, status, created_at, follow_up_triggered } }` |
| `GET` | `/api/bookings` | None | List all in-memory bookings | — | `{ success, data: [...] }` |

### Customers & Tagging Endpoints

| Method | Endpoint | Auth | Purpose | Request Params / Body | Key Response Fields |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/customers` | Bearer or Cookie | List normalized customers from Kipps.AI | Query: `page?`, `search?` | `{ success, total, next, previous, customers }` |
| `GET` | `/api/customers/vehicle` | Bearer or Cookie | Lookup customer & vehicle by phone | Query: `phone_number` (required) | `{ success, found, customer: { name, phone_number, email, vehicle_model, vehicle_number, current_km } }` |
| `POST` | `/api/customers` | Bearer or Cookie | Register customer in Kipps.AI (`"New Customer"`) | Body: `{ first_name, phone_number, vehicle_model, vehicle_number, current_km, last_name?, email? }` | `201`: `{ success, message, contact_id }` (`409` if duplicate phone) |
| `POST` | `/api/customers/tag` | Bearer or Cookie | Append tag to existing Kipps contact | Body: `{ phone_number, tag_name }` | `{ success, message, tags }` (`404` if not found) |

### Contacts & Support Escalation Endpoints

| Method | Endpoint | Auth | Purpose | Request Params / Body | Key Response Fields |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/contacts` | Bearer or Cookie | List raw contacts from Kipps.AI | Query: `page?`, `search?` | `{ success, count, next, previous, data }` |
| `POST` | `/api/contacts` | Bearer or Cookie | Create raw Kipps contact | Body: `{ phone_number, first_name?, last_name?, email?, source?, tags?, custom_fields? }` | `201`: `{ success, message, data }` |
| `GET` | `/api/contacts/:phone` | Bearer or Cookie | Retrieve raw Kipps contact by phone | Param: `phone` | `{ success, data }` |
| `PATCH` | `/api/contacts/:id` | Bearer or Cookie | Update Kipps contact by ID | Param: `id`; Body: allowed fields (`first_name`, `last_name`, `phone_number`, `email`, `source`, `custom_fields`, `assignee`, `tags`) | `{ success, message, data }` |
| `POST` | `/api/support/escalate` | Bearer or Cookie | Create support escalation ticket | Body: `{ phone_number, reason, conversation_summary, priority ("low"\|"medium"\|"high"), customer_name? }` | `201`: `{ success, message, ticket_id, status: "Pending" }` |
| `GET` | `/api/support` | Bearer or Cookie | List all in-memory support tickets | — | `{ success, total, requests }` |

<details>
<summary><strong>Sample Request & Response Payloads</strong></summary>

```json
// POST /api/customers
{
  "first_name": "Rahul",
  "last_name": "Sharma",
  "phone_number": "+919876543210",
  "email": "rahul@example.com",
  "vehicle_model": "Hyundai Creta",
  "vehicle_number": "DL01AB1234",
  "current_km": 24500
}

// POST /api/bookings
{
  "phone_number": "+919876543210",
  "date": "2026-12-28",
  "time": "11:00 AM"
}

// POST /api/customers/tag
{
  "phone_number": "+919876543210",
  "tag_name": "Service Booked"
}

// POST /api/support/escalate
{
  "phone_number": "+919876543210",
  "customer_name": "Rahul Sharma",
  "reason": "Engine warning light persists after previous service",
  "conversation_summary": "Customer reported recurring check-engine light and requested a senior advisor callback.",
  "priority": "high"
}
```

</details>

---

## 12. Security

- **API Authentication (`apiAuth`):** `/api/customers/*`, `/api/contacts/*`, and `/api/support/*` require either `Authorization: Bearer <AUTOCARE_API_TOKEN>` (for Kipps.AI connected tools) or an HMAC-SHA256 signed `HttpOnly` session cookie (`autocare_session`) issued by `POST /api/auth/login` against `ADMIN_USERNAME` and `ADMIN_PASSWORD` using `crypto.timingSafeEqual`.
- **Credential Isolation:** `KIPPS_API_KEY`, `KIPPS_WORKFLOW_API_KEY`, `AUTOCARE_API_TOKEN`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `SESSION_SECRET` reside strictly on the server in `server/.env` (or Render Environment Variables). No privileged tokens are bundled in `client/` or stored in `localStorage`/`sessionStorage`.
- **HTTP Security Headers & Body Limits:** Express uses `helmet()` and `express.json({ limit: "1mb" })`.
- **CORS Allowlist & Preflight Handling:** `server/src/server.js` enforces an explicit origin allowlist (`https://auto-care-io.netlify.app`, `http://localhost:5173`, plus `CLIENT_ORIGIN`), `credentials: true`, explicit allowed methods/headers, and `OPTIONS` preflight handling (`app.options("/{*splat}", cors(corsOptions))`), while frontend Axios (`client/src/services/api.js`) uses `withCredentials: true` to persist and send HTTP-only session cookies across reloads.
- **Input Validation:** Backend routes validate required fields, date formats (`YYYY-MM-DD`), non-past/non-Sunday booking rules, slot availability, duplicate customer phone checks, and escalation priorities (`low`, `medium`, `high`). Frontend forms validate phone formats, emails, odometer values, and required fields prior to submission.

> **Current Scope Note:** Booking routes (`/api/bookings/*`) and health routes (`/api/health/*`, `/`) remain open so the public booking flow and System Status checks work prior to admin sign-in.

---

## 13. Testing

There is **no automated unit/integration test runner** (such as Jest or Vitest) configured in this repository yet. The following manual and scripted verification checks were executed against the codebase:

- **Frontend Build Check:** `npm run build` inside `client/` succeeded cleanly (`2081` modules transformed).
- **Backend API & CORS Verification (Live Node Script):**
  - Verified `GET /`, `GET /api/health/kipps` (`200 OK` with Kipps.AI), and `GET /api/health/workflow` (`200 OK` on deployed Render; `401` locally when `KIPPS_WORKFLOW_API_KEY` is unset).
  - Verified `401` rejection on unauthenticated `/api/customers`, `/api/support`, and `/api/contacts`.
  - Verified `POST /api/auth/login` (`HttpOnly` cookie issuance), `GET /api/auth/session`, `POST /api/auth/logout`, plus Bearer token and cookie access to `/api/customers` and `/api/support`.
  - Verified `GET /api/customers` and `GET /api/contacts` against live Kipps.AI Contacts (`3` contacts returned) and `GET /api/customers/vehicle` for both existing and missing phone numbers.
  - Verified `GET /api/bookings/slots` Sunday closure (`0` slots), past-date rejection (`400`), and Monday open slots (`6` slots), plus `POST /api/bookings` validation for missing fields and missing Kipps contact.
  - Verified `POST /api/support/escalate` priority validation and `TICKET-<uuid>` creation via `GET /api/support`.
  - Verified `OPTIONS` preflight headers (`Access-Control-Allow-Origin`, `Access-Control-Allow-Credentials`, `Access-Control-Allow-Headers`) and disallowed origin rejection.
- **Kipps.AI Voice Agent Metadata Check:** Verified `GET https://backend.kipps.ai/speech/voicebot/e6d8af17-43c0-4aba-89fb-55645032075d` returned `200` (`"name": "autocare ai"`) and `app.kipps.ai` returns no `X-Frame-Options` or `CSP` framing blocks.
- **Requires Manual Browser Verification:** Live interactive Chrome testing of the embedded Kipps.AI iframe, browser microphone permission prompt (`allow="microphone"`), bilingual English/Hindi speech conversation, and live follow-up webhook delivery (`KIPPS_FOLLOWUP_ENABLED=true`) should be verified directly in Chrome at `http://localhost:5173/voice-agent`.

---

## 14. Future Improvements

The following enhancements are planned for future iterations (not yet implemented):

- **Persistent Database Storage:** Replace temporary in-memory `bookings` and `supportRequests` arrays with PostgreSQL or MongoDB.
- **Booking Rescheduling & Cancellation:** Add endpoints and UI workflows to modify or cancel existing appointments and sync updates to Kipps.AI CMS.
- **Unified Authentication Across All Routes:** Enforce `apiAuth` on `/api/bookings` and all `/api/contacts` endpoints.
- **Automated Test Suite:** Add Vitest/Jest + Supertest integration tests and Playwright end-to-end UI tests.
- **Multi-Bay Workshop Scheduling:** Support parallel service bays, service type durations, and advisor/mechanic assignment.

---

## 15. Contributors and Acknowledgements

- **Developer:** [Ayush Mani](https://github.com/justayushmani)
- **Acknowledgements:** Built for the **Kipps.AI Agentic AI Hackathon Season 2 (Customer Support Track)** using [Kipps.AI](https://kipps.ai/) Voice Agent, Contacts/CMS, and Workflow automation.

---

## 16. License

No `LICENSE` file has been specified in this repository yet. All rights remain with the repository owner until a license is added.
