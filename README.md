# AutoCare AI

**AI-powered voice customer support, automotive service dashboard, and appointment automation — powered by Kipps.AI, React, and Node.js.**

[![Hackathon](https://img.shields.io/badge/Hackathon-Kipps%20Agentic%20AI%20Season%202-blueviolet)](#)
[![Track](https://img.shields.io/badge/Track-Customer%20Support-ff69b4)](#)
[![React](https://img.shields.io/badge/React-18%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.x-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Kipps.AI](https://img.shields.io/badge/Platform-Kipps.AI%20Voice%20%26%20CMS-0A66C2)](https://kipps.ai/)

**Hackathon:** Kipps Agentic AI Hackathon – Season 2 (Customer Support Track)  
**Repository:** [https://github.com/justayushmani/AutoCare-AI](https://github.com/justayushmani/AutoCare-AI)  
**Demo Video:** `[Add YouTube / Loom Demo Video Link Here]`

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Our Solution](#our-solution)
- [Key Features](#key-features)
- [How We Used Kipps.AI](#how-we-used-kippsai)
- [System Architecture](#system-architecture)
- [Workflow](#workflow)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Agent Functions / Tools](#agent-functions--tools)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Demo and Screenshots](#demo-and-screenshots)
- [Future Improvements](#future-improvements)
- [Team and Acknowledgements](#team-and-acknowledgements)

---

## Project Overview

**AutoCare AI** is an agentic voice customer support and service-booking backend built for automobile service centres. It connects a **Kipps.AI Voice Agent** to a custom **Node.js / Express.js REST API** and the **Kipps.AI CMS & Contacts platform**, enabling automated, end-to-end voice interactions with vehicle owners.

In traditional automobile service centres, front-desk staff spend significant time answering repetitive phone calls, manually searching customer and vehicle records, checking workshop slot availability, and transferring unresolved issues to human advisors. AutoCare AI automates these workflows so customers can verify their vehicle details, register as new customers, check available service slots, book appointments, receive automated follow-up triggers, or escalate complex cases to human support — all within a single natural voice conversation.

---

## Problem Statement

Automobile service centres face several recurring operational bottlenecks in customer support:

1. **Repetitive Customer Queries:** Receptionists repeatedly handle routine inquiries about service slot availability, working hours, and booking confirmations.
2. **Manual Appointment Booking:** Checking open time slots (and closed days such as Sundays) and logging appointments manually leads to scheduling conflicts and long hold times.
3. **Fragmented Vehicle & Customer Data:** Staff must manually look up customer profiles, vehicle models, registration numbers, and odometer readings (`Current KM`) across disconnected tools before assisting callers.
4. **Language Barriers:** Customers often prefer conversing in either **English or Hindi** (including regional conversational phrasing), which rigid IVR menus fail to handle naturally.
5. **Delayed Human Escalation:** When a caller has an urgent complaint, warranty dispute, or technical question that requires a human advisor, missing conversation context forces the customer to repeat everything from scratch.

---

## Our Solution

AutoCare AI bridges conversational voice AI with structured CRM and booking automation:

- **Conversational Voice Frontline (Kipps.AI):** The Kipps.AI Voice Agent greets callers, handles natural speech interaction (configured for English and Hindi conversations on Kipps.AI), understands intent, and invokes connected backend functions.
- **Custom Backend Orchestration (Node.js + Express):** Our Express API server (`server/`) acts as the secure execution layer that validates payloads, enforces slot scheduling rules, syncs custom vehicle/appointment fields with Kipps.AI CMS Contacts, applies CRM tags, triggers Kipps follow-up workflows, and creates structured escalation tickets.
- **Unified Customer Memory (Kipps.AI CMS):** Vehicle metadata (`Vehicle Model`, `Vehicle Number`, `Current KM`), appointment metadata (`Appointment Date`, `Appointment Time`, `Follow-up Date`, `Service Status`), and lifecycle tags (`New Customer`, `Service Booked`, etc.) are persisted directly on each Kipps.AI Contact record.

---

## Key Features

- **AI-Powered Voice Customer Support:** Customers interact naturally over voice via the Kipps.AI Voice Agent without navigating legacy phone trees.
- **Bilingual Voice Interaction (English & Hindi):** Natural Hindi and English conversational handling is configured at the **Kipps.AI Voice Agent** layer (speech/LLM configuration), while the Node.js backend processes standardized JSON payloads.
- **Phone-Based Customer & Vehicle Lookup:** Retrieves customer identity and custom vehicle fields (`Vehicle Model`, `Vehicle Number`, `Current KM`) from Kipps.AI Contacts using the caller's phone number.
- **New Customer & Vehicle Registration:** Collects first/last name, phone number, email, vehicle model, vehicle number, and odometer reading, prevents duplicate records (`409 Conflict` if already registered), and saves the contact in Kipps.AI with the `"New Customer"` tag.
- **Real-Time Slot Availability Checking:** Validates requested dates (`YYYY-MM-DD`), blocks past dates and Sundays, and returns unbooked service slots from daily capacity (`10:00 AM` to `04:00 PM`).
- **Service Appointment Booking & CRM Sync:** Books confirmed slots, calculates a reminder `follow_up_date` (one day prior to the appointment), updates Kipps.AI Contact `custom_fields` (`Appointment Date`, `Appointment Time`, `Follow-up Date`, `Service Status: "Booked"`), and optionally triggers a Kipps follow-up workflow webhook.
- **Automated Customer Tagging in Kipps.AI CMS:** Appends lifecycle tags (such as `"Service Booked"`) to existing Kipps contacts while preserving previously assigned tags.
- **Human-Agent Escalation & Ticket Management:** Captures `phone_number`, `customer_name`, `reason`, `conversation_summary`, and `priority` (`low`, `medium`, `high`) to generate a tracked support ticket (`TICKET-<uuid>`) in temporary in-memory storage for human follow-up.
- **Bearer Token & HTTP-Only Cookie Protection:** Protects `/api/customers/*`, `/api/support/*`, and `GET /api/contacts` via `apiAuth` middleware supporting both `Authorization: Bearer <AUTOCARE_API_TOKEN>` (for Kipps.AI tool calls) and HMAC-signed `HttpOnly` session cookies (`POST /api/auth/login`) for the React admin dashboard without ever exposing tokens in browser storage.
- **Full-Stack Management Dashboard (`client/`):** Dark automotive SaaS interface built with React, Vite, and Tailwind CSS featuring live KPIs, a customer-first booking flow, Kipps customer/contact management, support escalation triage, voice agent overview, and real-time Kipps connectivity monitoring.

---

## How We Used Kipps.AI

Kipps.AI is the core conversational and CRM backbone of AutoCare AI, paired cleanly with our Node.js/Express backend so each layer handles what it does best:

1. **Kipps.AI Voice Agent Integration:**  
   The Kipps.AI Voice Agent serves as the customer-facing conversational interface. It manages speech recognition, bilingual conversation flow (English/Hindi), intent detection, slot-filling prompts, and voice responses.
2. **Connected Agent Functions (Tool Calling):**  
   Rather than storing business rules inside static prompt text, the Kipps.AI Voice Agent is configured with connected functions/tools (`get_customer_vehicle`, `save_customer_details`, `tag_service_customer`, `escalate_to_human`, and booking endpoints) that issue HTTPS requests to our Node.js/Express backend.
3. **Kipps.AI CMS & Contacts as CRM Store:**  
   Our backend uses the Kipps.AI Contacts API (`/api/v1/contacts/contacts/` and `/api/v1/contacts/view-details/{phone}/`) authenticated with `Authorization: Api-Key <KIPPS_API_KEY>` to look up, create, and patch customer records.
4. **Custom Fields for Automobile Domain Data:**  
   Vehicle and booking state are stored inside Kipps.AI Contact `custom_fields`:
   - Vehicle details: `"Vehicle Model"`, `"Vehicle Number"`, `"Current KM"`
   - Appointment details: `"Appointment Date"`, `"Appointment Time"`, `"Follow-up Date"`, `"Service Status"`
5. **Customer Lifecycle Tagging:**  
   New contacts created through `/api/customers` are automatically tagged `"New Customer"`. After booking or relevant actions, the agent calls `tag_service_customer` (`POST /api/customers/tag`), which reads existing contact tags, deduplicates them, and patches Kipps.AI Contacts with tags such as `"Service Booked"`.
6. **Service Booking & Follow-up Workflow Integration:**  
   While **slot validation, Sunday/past-date rules, booking conflict checks, and follow-up date calculation** are executed by our Node.js `bookingService.js`, the backend updates the contact in Kipps.AI CMS and — when `KIPPS_FOLLOWUP_ENABLED=true` — triggers a **Kipps.AI Workflow Webhook** (`POST $KIPPS_FOLLOWUP_WEBHOOK_URL` authenticated with `KIPPS_WORKFLOW_API_KEY`) to handle downstream reminders.
7. **Human Escalation Handoff:**  
   When the voice agent determines a caller needs human intervention, it calls `escalate_to_human` (`POST /api/support/escalate`) with a structured `conversation_summary`, `reason`, and `priority`. Our backend creates a `TICKET-<uuid>` record in temporary storage so support staff can review full call context without asking the customer to repeat their issue.
8. **Kipps Connectivity Verification:**  
   The backend includes dedicated health-check routes (`/api/health/kipps` and `/api/health/workflow`) that verify both `KIPPS_API_KEY` and `KIPPS_WORKFLOW_API_KEY` against `${KIPPS_BASE_URL}/test/`.

> **Clear Separation of Responsibilities:** Kipps.AI handles voice AI interaction, speech/NLP, CMS Contacts storage, and optional follow-up workflow execution. Our Node.js/Express backend handles authentication middleware, slot availability rules, appointment booking validation, contact payload normalization, tag merging, and temporary support ticket management.

---

## System Architecture

```mermaid
flowchart LR
    Customer["Customer (Voice Call - EN / HI)"] --> VoiceAgent["Kipps.AI Voice Agent"]
    Admin["Service Advisor / Admin"] --> Dashboard["React + Vite Dashboard (client/)"]

    subgraph Tools["Kipps.AI Connected Agent Functions"]
        F1["get_customer_vehicle"]
        F2["save_customer_details"]
        F3["tag_service_customer"]
        F4["escalate_to_human"]
        F5["Slot & Booking Webhooks"]
    end

    VoiceAgent --> F1
    VoiceAgent --> F2
    VoiceAgent --> F3
    VoiceAgent --> F4
    VoiceAgent --> F5

    subgraph Backend["Node.js + Express.js Backend (server/)"]
        AuthRoutes["/api/auth (HTTP-only Cookie Session)"]
        Auth["apiAuth Middleware (Bearer OR Cookie)"]
        CustRoute["/api/customers (List, Lookup, Save, Tag)"]
        BookRoute["/api/bookings (Slots, Book, List)"]
        SupRoute["/api/support (Escalate, Tickets)"]
        ContactRoute["/api/contacts (List, Proxy)"]
        HealthRoute["/api/health (Kipps & Workflow)"]
        MemStore[("In-Memory Arrays\n(bookings, supportRequests)")]

        F1 --> Auth
        F2 --> Auth
        F3 --> Auth
        F4 --> Auth
        Dashboard -- "withCredentials" --> AuthRoutes
        Dashboard -- "withCredentials" --> Auth
        Dashboard --> BookRoute
        Dashboard --> HealthRoute
        Auth --> CustRoute
        Auth --> SupRoute
        Auth --> ContactRoute
        F5 --> BookRoute

        BookRoute --> MemStore
        SupRoute --> MemStore
    end

    subgraph KippsPlatform["Kipps.AI Cloud APIs"]
        KippsCMS["Kipps.AI CMS & Contacts API\n(/api/v1/contacts/...)"]
        KippsWF["Kipps.AI Follow-up Workflow Webhook\n(Optional: KIPPS_FOLLOWUP_ENABLED)"]
    end

    CustRoute -- "Api-Key Auth" --> KippsCMS
    ContactRoute -- "Api-Key Auth" --> KippsCMS
    BookRoute -- "Update Custom Fields" --> KippsCMS
    BookRoute -- "POST Follow-up Payload" --> KippsWF
```

---

## Workflow

### Step-by-Step Customer Journey

1. **Voice Call Initiation:** The customer calls or starts a voice session with the **Kipps.AI Voice Agent**.
2. **Greeting & Intent Capture:** The AI agent greets the customer (in English or Hindi, as configured on Kipps.AI) and asks how it can help (service booking, inquiry, or support issue).
3. **Customer & Vehicle Lookup:** The agent collects the customer's phone number and invokes `get_customer_vehicle` (`GET /api/customers/vehicle`), which queries Kipps.AI Contacts and returns existing customer and vehicle details (`Vehicle Model`, `Vehicle Number`, `Current KM`).
4. **New Customer Onboarding (If Not Found):** If `found: false` is returned, the agent collects the caller's name, email (optional), vehicle model, vehicle number, and current odometer reading, then calls `save_customer_details` (`POST /api/customers`) to create the contact in Kipps.AI CMS with tag `"New Customer"`.
5. **Slot Availability Check:** When the customer requests a service appointment for a date (`YYYY-MM-DD`), the backend checks `GET /api/bookings/slots?date=...` — rejecting past dates, returning no slots on Sundays, and filtering out already booked slots from `10:00 AM`, `11:00 AM`, `12:00 PM`, `02:00 PM`, `03:00 PM`, and `04:00 PM`.
6. **Appointment Confirmation & Booking:** Once the customer confirms an available slot, `POST /api/bookings` verifies the slot, locates the contact in Kipps.AI, calculates `follow_up_date` (1 day prior, clamped to today if needed), saves the booking in memory, updates the Kipps contact's `custom_fields` (`Appointment Date`, `Appointment Time`, `Follow-up Date`, `Service Status: "Booked"`), and triggers the Kipps follow-up workflow if enabled.
7. **Customer Tagging:** The agent invokes `tag_service_customer` (`POST /api/customers/tag`) to apply `"Service Booked"` (or another relevant tag) without overwriting existing tags in Kipps.AI CMS.
8. **Human Support Escalation (When Needed):** If the customer has a complex complaint, billing dispute, or explicitly requests a human advisor, the agent calls `escalate_to_human` (`POST /api/support/escalate`) with `reason`, `conversation_summary`, and `priority` (`low` / `medium` / `high`), generating a `TICKET-<uuid>` support request for staff follow-up.

### Workflow Flowchart

```mermaid
flowchart TD
    Start(["Customer Starts Voice Call"]) --> Greet["Kipps.AI Agent Greets Caller"]
    Greet --> AskPhone["Collect Phone Number & Intent"]
    AskPhone --> Lookup["Call get_customer_vehicle\n(GET /api/customers/vehicle)"]
    Lookup --> Found{"Customer\nFound?"}

    Found -- "Yes" --> ShowVehicle["Confirm Vehicle Details\n(Model, Number, Current KM)"]
    Found -- "No" --> CollectDetails["Collect Customer & Vehicle Info"]
    CollectDetails --> SaveCust["Call save_customer_details\n(POST /api/customers)"]
    SaveCust --> ShowVehicle

    ShowVehicle --> Intent{"Customer\nIntent?"}

    Intent -- "Book Service" --> CheckSlots["Check Available Slots\n(GET /api/bookings/slots)"]
    CheckSlots --> SlotsAvail{"Slots\nAvailable?"}
    SlotsAvail -- "No (Sunday / Full)" --> PickAnother["Ask Customer for Another Date"]
    PickAnother --> CheckSlots
    SlotsAvail -- "Yes" --> ConfirmSlot["Customer Confirms Date & Time"]
    ConfirmSlot --> BookAppt["Book Appointment\n(POST /api/bookings)\nUpdate Kipps Custom Fields"]
    BookAppt --> FollowUp{"Follow-up\nEnabled?"}
    FollowUp -- "Yes" --> TriggerWF["Trigger Kipps Workflow Webhook"]
    FollowUp -- "No" --> TagCust
    TriggerWF --> TagCust["Call tag_service_customer\n(POST /api/customers/tag)"]
    TagCust --> EndCall(["Confirm Booking & End Call"])

    Intent -- "Complex Issue / Human Help" --> Escalate["Call escalate_to_human\n(POST /api/support/escalate)"]
    Escalate --> Ticket["Generate TICKET-UUID\n(Status: Pending)"]
    Ticket --> EndEscalation(["Inform Customer & Hand Off"])
```

---

## Technology Stack

| Layer | Technology | Role in AutoCare AI |
| :--- | :--- | :--- |
| **Frontend Dashboard** | **React 18 + Vite + Tailwind CSS** | Dark SaaS operations dashboard (`client/`) with React Router DOM, Lucide icons, and Recharts |
| **Voice & Conversational AI** | **Kipps.AI Voice Agent** | Customer-facing voice interface, speech interaction (EN/HI), intent handling, and function calling |
| **CRM & Contact Management** | **Kipps.AI CMS & Contacts API** | Persistent customer profiles, tags, and vehicle/appointment custom fields |
| **Workflow Automation** | **Kipps.AI Workflow Webhook** | Optional automated reminder/follow-up trigger after appointment booking |
| **Runtime** | **Node.js (ES Modules)** | Server-side JavaScript runtime (`"type": "module"`) |
| **Backend Framework** | **Express.js (`^5.3.0`)** | REST API routing, request parsing, and middleware pipeline |
| **HTTP Client** | **Axios (`^1.22.0` server / `^1.7.9` client)** | Outbound Kipps.AI requests and centralized frontend API client (`withCredentials: true`) |
| **Security & Middleware** | **Helmet, CORS (credentials), Morgan, `apiAuth`** | HTTP security headers, cookie-enabled CORS, request logging, Bearer token + HMAC `HttpOnly` cookie session auth |
| **Configuration** | **dotenv (`^18.0.10`)** | Environment variable loading from `.env` |
| **Development Tooling** | **Nodemon (`^3.1.14`)** | Auto-reloading local development server |
| **Temporary Local Storage** | **In-Memory JavaScript Arrays** | Stores active `bookings` (`bookingService.js`) and `supportRequests` (`supportRoutes.js`) during runtime |

---

## Project Structure

```text
AutoCare-AI/
├── README.md                          # Project documentation
├── client/                            # React + Vite + Tailwind CSS dashboard
│   ├── .env                           # Local frontend config (gitignored)
│   ├── .env.example                   # Frontend environment variable template
│   ├── index.html                     # HTML entry & dark theme shell
│   ├── package.json                   # Frontend dependencies (React, Vite, Tailwind, Axios, Recharts)
│   ├── tailwind.config.js             # Custom charcoal, electric blue & cyan palette
│   └── src/
│       ├── App.jsx                    # Router configuration & providers
│       ├── main.jsx                   # React root entry
│       ├── index.css                  # Tailwind directives & custom scrollbar/animations
│       ├── components/
│       │   ├── common/                # Loading, ErrorState, StatusBadge, ConfirmDialog, AuthGateModal
│       │   └── layout/                # Collapsible Sidebar, Navbar, MainLayout
│       ├── context/                   # AuthContext (HTTP-only cookie session), ToastContext
│       ├── pages/                     # Dashboard, Bookings, Customers, Support, Contacts, VoiceAgent, SystemStatus
│       ├── services/                  # Centralized Axios client (api.js) + domain service modules
│       └── utils/                     # Date/Sunday helpers & phone/email/error validation
└── server/                            # Node.js / Express backend service
    ├── .env                           # Local environment variables (gitignored)
    ├── .env.example                   # Sample environment variable template
    ├── .gitignore                     # Ignores node_modules, .env, dist, coverage
    ├── package.json                   # Dependencies and npm scripts (start, dev)
    ├── package-lock.json              # Locked dependency tree
    └── src/
        ├── server.js                  # Express app entry point, CORS credentials & route mounting
        ├── config/
        │   └── kipps.js               # Preconfigured Axios instance for Kipps.AI API
        ├── middleware/
        │   └── apiAuth.js             # Bearer token OR HMAC HTTP-only session cookie middleware
        ├── routes/
        │   ├── authRoutes.js          # /api/auth (login, session, logout via HTTP-only cookie)
        │   ├── bookingRoutes.js       # /api/bookings (slots, create booking, list bookings)
        │   ├── contactRoutes.js       # /api/contacts (list, create, lookup, patch Kipps contacts)
        │   ├── customerRoutes.js      # /api/customers (list, vehicle lookup, save, tag; apiAuth protected)
        │   ├── healthRoutes.js        # /api/health (Kipps & Workflow API auth checks)
        │   └── supportRoutes.js       # /api/support (human escalation tickets; apiAuth protected)
        └── services/
            ├── authService.js         # HMAC-SHA256 session signing & timing-safe verification
            ├── bookingService.js      # Slot rules, booking validation, Kipps sync, follow-up webhook
            └── contactService.js      # Kipps Contacts API calls (list, create, get by phone, patch)
```

---

## API Documentation

Base URL (local): `http://localhost:5000`

> **Authentication Note:** Routes under `/api/customers`, `/api/support`, and `GET /api/contacts` require either `Authorization: Bearer <AUTOCARE_API_TOKEN>` (for Kipps.AI functions/Postman) or a valid `autocare_session` HTTP-only cookie obtained via `POST /api/auth/login` (used by the React dashboard).

### Endpoints Summary

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | None | Basic API liveness check |
| `POST` | `/api/auth/login` | None | Authenticate admin and set HTTP-only `autocare_session` cookie |
| `GET` | `/api/auth/session` | Cookie | Verify active HTTP-only dashboard session |
| `POST` | `/api/auth/logout` | Cookie | Clear HTTP-only dashboard session cookie |
| `GET` | `/api/health/kipps` | None | Verify `KIPPS_API_KEY` against `${KIPPS_BASE_URL}/test/` |
| `GET` | `/api/health/workflow` | None | Verify `KIPPS_WORKFLOW_API_KEY` against `https://backend.kipps.ai/test/` |
| `GET` | `/api/customers` | Bearer / Cookie | List normalized customers and vehicle/appointment details from Kipps.AI |
| `GET` | `/api/customers/vehicle?phone_number=...` | Bearer / Cookie | Lookup customer & vehicle details by phone number |
| `POST` | `/api/customers` | Bearer / Cookie | Register new customer and vehicle details in Kipps.AI |
| `POST` | `/api/customers/tag` | Bearer / Cookie | Append a tag (e.g., `"Service Booked"`) to a Kipps contact |
| `GET` | `/api/bookings/slots?date=YYYY-MM-DD` | None | List available service slots for a given date |
| `POST` | `/api/bookings` | None | Book a service slot, update Kipps CMS, and trigger follow-up |
| `GET` | `/api/bookings` | None | List all in-memory bookings |
| `GET` | `/api/contacts` | Bearer / Cookie | List raw contacts from Kipps.AI Contacts API |
| `POST` | `/api/contacts` | None | Create a raw contact record in Kipps.AI |
| `GET` | `/api/contacts/:phone` | None | Retrieve raw Kipps contact record by phone number |
| `PATCH` | `/api/contacts/:id` | None | Update a Kipps contact by Kipps contact ID |
| `POST` | `/api/support/escalate` | Bearer / Cookie | Create a human-support escalation ticket |
| `GET` | `/api/support` | Bearer / Cookie | List all in-memory support escalation tickets |

<details>
<summary><strong>Detailed Request & Response Examples</strong></summary>

#### 1. `GET /api/customers/vehicle?phone_number=+919876543210`
- **Headers:** `Authorization: Bearer <AUTOCARE_API_TOKEN>`
- **Response (`200 OK` — Found):**
```json
{
  "success": true,
  "found": true,
  "customer": {
    "name": "Rahul Sharma",
    "phone_number": "+919876543210",
    "email": "rahul@example.com",
    "vehicle_model": "Hyundai Creta",
    "vehicle_number": "DL01AB1234",
    "current_km": 24500
  }
}
```
- **Response (`200 OK` — Not Found):**
```json
{
  "success": true,
  "found": false,
  "message": "Customer not found"
}
```

#### 2. `POST /api/customers`
- **Headers:** `Authorization: Bearer <AUTOCARE_API_TOKEN>`, `Content-Type: application/json`
- **Request Body:** (`first_name`, `phone_number`, `vehicle_model`, `vehicle_number`, `current_km` are required)
```json
{
  "first_name": "Rahul",
  "last_name": "Sharma",
  "phone_number": "+919876543210",
  "email": "rahul@example.com",
  "vehicle_model": "Hyundai Creta",
  "vehicle_number": "DL01AB1234",
  "current_km": 24500
}
```
- **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Customer saved successfully",
  "contact_id": 12345
}
```
*(Returns `409 Conflict` with `"Customer already exists"` if a contact with that phone number already exists in Kipps.AI.)*

#### 3. `POST /api/customers/tag`
- **Headers:** `Authorization: Bearer <AUTOCARE_API_TOKEN>`, `Content-Type: application/json`
- **Request Body:**
```json
{
  "phone_number": "+919876543210",
  "tag_name": "Service Booked"
}
```
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Tag applied successfully",
  "tags": ["New Customer", "Service Booked"]
}
```

#### 4. `GET /api/bookings/slots?date=2026-12-21`
- **Response (`200 OK`):**
```json
{
  "success": true,
  "date": "2026-12-21",
  "available_slots": [
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM"
  ]
}
```
*(Returns `available_slots: []` for Sundays, or `400 Bad Request` for invalid date format or past dates.)*

#### 5. `POST /api/bookings`
- **Request Body:**
```json
{
  "phone_number": "+919876543210",
  "date": "2026-12-21",
  "time": "11:00 AM"
}
```
- **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Appointment booked successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "contact_id": 12345,
    "phone_number": "+919876543210",
    "date": "2026-12-21",
    "time": "11:00 AM",
    "follow_up_date": "2026-12-20",
    "status": "BOOKED",
    "created_at": "2026-12-18T12:00:00.000Z",
    "follow_up_triggered": false
  }
}
```

#### 6. `POST /api/support/escalate`
- **Headers:** `Authorization: Bearer <AUTOCARE_API_TOKEN>`, `Content-Type: application/json`
- **Request Body:** (`phone_number`, `reason`, `conversation_summary`, and `priority` in `["low", "medium", "high"]` are required)
```json
{
  "phone_number": "+919876543210",
  "customer_name": "Rahul Sharma",
  "reason": "Engine warning light persists after previous service",
  "conversation_summary": "Customer reported recurring check-engine light 2 days after periodic maintenance and requested a senior service advisor callback.",
  "priority": "high"
}
```
- **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Support request created successfully",
  "ticket_id": "TICKET-8c7b2c1a-4b23-4f88-9c6d-123456789abc",
  "status": "Pending"
}
```

#### 7. `GET /api/support` & `GET /api/bookings`
- **`GET /api/support`** (Bearer required): Returns `{ success: true, total, requests }`.
- **`GET /api/bookings`**: Returns `{ success: true, data: [...] }`.

#### 8. `GET /api/health/kipps` & `GET /api/health/workflow`
- Returns `{ success: true, message: "Kipps authentication successful", data: ... }` or `{ success: false, message: "Kipps authentication failed", status: ... }`.

#### 9. `POST /api/contacts`, `GET /api/contacts/:phone`, `PATCH /api/contacts/:id`
- Direct wrappers around `contactService.js` (`createContact`, `getContactByPhone`, `updateContact`) for creating, reading, and patching Kipps.AI contacts.

</details>

---

## Agent Functions / Tools

The Kipps.AI Voice Agent interacts with our Express backend through connected tool/function calls. (Tool schemas are configured in the Kipps.AI Agent dashboard and invoke the backend endpoints below.)

| Agent Function | Backend Endpoint | Purpose | Inputs | Output Returned to Agent |
| :--- | :--- | :--- | :--- | :--- |
| **`get_customer_vehicle`** | `GET /api/customers/vehicle` | Looks up an existing customer by phone number and fetches their vehicle details from Kipps.AI Contacts. | `phone_number` (query param) | `found` boolean and `customer` object (`name`, `phone_number`, `email`, `vehicle_model`, `vehicle_number`, `current_km`). |
| **`save_customer_details`** | `POST /api/customers` | Registers a first-time caller and their vehicle details in Kipps.AI CMS with tag `"New Customer"`. | `first_name`, `last_name` (opt), `phone_number`, `email` (opt), `vehicle_model`, `vehicle_number`, `current_km` | Confirmation message and Kipps `contact_id` (or `409` if already registered). |
| **`tag_service_customer`** | `POST /api/customers/tag` | Applies a CRM tag (e.g., `"Service Booked"`) to an existing Kipps contact while preserving existing tags. | `phone_number`, `tag_name` | Confirmation message and updated deduplicated `tags` array. |
| **`escalate_to_human`** | `POST /api/support/escalate` | Creates a human-support escalation ticket with full conversation context when the AI cannot resolve an issue. | `phone_number`, `customer_name` (opt), `reason`, `conversation_summary`, `priority` (`low` \| `medium` \| `high`) | Generated `ticket_id` (`TICKET-<uuid>`) and `"Pending"` status. |

> **Booking Endpoints:** Slot checks (`GET /api/bookings/slots?date=YYYY-MM-DD`) and appointment confirmations (`POST /api/bookings`) are exposed as standard REST endpoints on the same Express server so the Kipps.AI agent or workflow can query open slots and confirm bookings directly.

---

## Installation and Setup

### Prerequisites

- **Node.js** (v18+ recommended, with ES Modules support)
- **npm**
- A **Kipps.AI** account with an API Key (`KIPPS_API_KEY`) and Voice Agent configured

### 1. Clone the Repository

```bash
git clone https://github.com/justayushmani/AutoCare-AI.git
cd AutoCare-AI
```

### 2. Backend Setup (`server/`)

```bash
cd server
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
```

Fill in `KIPPS_API_KEY` and `AUTOCARE_API_TOKEN` in `server/.env` (ensure `PORT=5000` is a numeric port when running locally), then start the backend:

```bash
npm run dev   # or: npm start
```

The Express API server starts on `http://localhost:5000`.

### 3. Frontend Setup (`client/`)

Open a second terminal at the repository root:

```bash
cd client
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
npm run dev
```

The React dashboard starts on `http://localhost:5173`. Click **Admin Sign In** in the top navigation bar and enter your `ADMIN_PASSWORD` (if configured in `server/.env`) or your `AUTOCARE_API_TOKEN` to establish an HTTP-only session cookie.

### 4. Verify & Test Endpoints in Postman (or cURL)

1. **Check server health:**  
   `GET http://localhost:5000/` → Expect `{"success": true, "message": "AutoCare AI API is running"}`
2. **Verify Kipps.AI API authentication:**  
   `GET http://localhost:5000/api/health/kipps`
3. **Test protected routes (`/api/customers/*`, `/api/support/*`):**  
   Add Header: `Authorization: Bearer <your_AUTOCARE_API_TOKEN>`
   - Look up vehicle: `GET http://localhost:5000/api/customers/vehicle?phone_number=+919876543210`
   - Check slots: `GET http://localhost:5000/api/bookings/slots?date=2026-12-21`
   - Book appointment: `POST http://localhost:5000/api/bookings`
   - Escalate ticket: `POST http://localhost:5000/api/support/escalate`

> **Tip for Kipps.AI Webhook Testing:** When connecting a locally running server to the cloud-hosted Kipps.AI Voice Agent, expose port `5000` over HTTPS using a tunnel such as `ngrok` or deploy the `server/` app to a cloud host.

---

## Environment Variables

Create `server/.env` and `client/.env` based on the templates below. **Never commit real API keys or tokens.**

#### Backend (`server/.env`)

```env
# Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

# Kipps.AI Core API Configuration
KIPPS_BASE_URL=https://backend.kipps.ai
KIPPS_API_KEY=your_kipps_api_key_here

# Internal API Authentication (required for /api/customers, /api/support, and GET /api/contacts)
AUTOCARE_API_TOKEN=your_secure_bearer_token_here

# Optional: Dashboard Admin Session Overrides
ADMIN_USERNAME=admin
ADMIN_PASSWORD=
SESSION_SECRET=

# Optional: Kipps.AI Follow-up Workflow Integration
KIPPS_FOLLOWUP_ENABLED=false
KIPPS_FOLLOWUP_WEBHOOK_URL=https://backend.kipps.ai/your-workflow-webhook-url
KIPPS_WORKFLOW_API_KEY=your_kipps_workflow_api_key_here
```

#### Frontend (`client/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000
# Optional: set only if you have a verified Kipps.AI public voice agent URL
VITE_KIPPS_AGENT_URL=
```

| Variable | Scope | Required | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | Server | No (default `5000`) | Numeric port on which the Express server listens |
| `NODE_ENV` | Server | No | Runtime environment (`development` / `production`) |
| `CLIENT_ORIGIN` | Server | No | Allowed CORS origin(s) for cookie-authenticated browser requests |
| `KIPPS_BASE_URL` | Server | **Yes** | Base URL for Kipps.AI backend API (e.g., `https://backend.kipps.ai`) |
| `KIPPS_API_KEY` | Server | **Yes** | Kipps.AI API key sent as `Authorization: Api-Key <key>` |
| `AUTOCARE_API_TOKEN` | Server | **Yes** | Bearer token checked by `apiAuth` middleware |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Server | No | Optional dashboard login credentials (defaults to `AUTOCARE_API_TOKEN` check if `ADMIN_PASSWORD` is empty) |
| `SESSION_SECRET` | Server | No | Optional HMAC signing secret for `autocare_session` HTTP-only cookies |
| `KIPPS_FOLLOWUP_ENABLED` | Server | No | Set to `"true"` to trigger the Kipps follow-up webhook on appointment booking |
| `KIPPS_FOLLOWUP_WEBHOOK_URL` | Server | Conditional | Webhook URL called when `KIPPS_FOLLOWUP_ENABLED=true` |
| `KIPPS_WORKFLOW_API_KEY` | Server | Conditional | API key used for `/api/health/workflow` and follow-up webhook calls |
| `VITE_API_BASE_URL` | Client | **Yes** | Backend API base URL consumed by `client/src/services/api.js` |
| `VITE_KIPPS_AGENT_URL` | Client | No | Optional verified Kipps.AI public voice agent URL for `/voice-agent` |

---

## Demo and Screenshots

> **Note:** Replace the placeholder links and image files below with your actual screenshots and demo recording before final submission.

### 1. Final Demo Video

- **Watch the AutoCare AI Walkthrough:** `[Demo Video Coming Soon — Add YouTube Link Here]`

### 2. System Architecture Diagram

![AutoCare AI Architecture](docs/images/architecture.png)

### 3. Kipps.AI Voice Agent Configuration & Conversation

![Kipps.AI Voice Agent](docs/images/voice-agent.png)

### 4. Kipps.AI CMS & Customer Contact View

![Kipps.AI CMS Contact Record](docs/images/cms-contact.png)

### 5. Service Booking Workflow & Follow-up Execution

![Service Booking Workflow](docs/images/booking-workflow.png)

### 6. API & Postman Testing Evidence

![Postman API Testing](docs/images/api-testing.png)

---

## Future Improvements

The following enhancements are **planned** and not yet implemented in the current codebase:

- **Persistent Database Storage:** Replace the temporary in-memory `bookings` and `supportRequests` arrays with PostgreSQL or MongoDB so appointments and tickets survive server restarts.
- **Unified Authentication Across All Routes:** Apply `apiAuth` to `/api/bookings` and the remaining `/api/contacts` routes (`POST`, `GET /:phone`, `PATCH /:id`).
- **Automated Test Suite:** Add unit and integration tests (e.g., Jest / Vitest + Supertest) for slot validation, Kipps API mocking, and escalation flows.
- **Multi-Bay Capacity & Service Types:** Support concurrent service bays, service package duration estimates, and technician assignment.
- **Cancellation & Rescheduling Endpoints:** Allow customers to reschedule or cancel existing appointments via voice.

---

## Team and Acknowledgements

### Team

| Name | Role | GitHub / Contact |
| :--- | :--- | :--- |
| **Ayush Mani** *(Update/Add teammates)* | Backend & Kipps.AI Integration | [@justayushmani](https://github.com/justayushmani) |
| `[Teammate Name]` | `[Role]` | `[GitHub Link]` |

### Acknowledgements

- **[Kipps.AI](https://kipps.ai/)** for providing the Voice Agent platform, CMS & Contacts APIs, and Workflow automation tools.
- **Kipps Agentic AI Hackathon – Season 2 Organizers & Mentors** for hosting the Customer Support Track and supporting builders.
