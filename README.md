# EV Charge Access — Smart EV Charging Accessibility Platform

> A modern, responsive, full-stack platform built to enhance the accessibility, transparency, and reliability of Electric Vehicle (EV) charging across India.

![EV Charge Access Platform](client/public/favicon.svg)

---

## 1. Project Overview

**EV Charge Access** simplifies the electric vehicle charging journey for Indian drivers. Initially targeting major urban hubs and highway corridors—including **Bengaluru, Mysuru, Chennai, Hyderabad, Mumbai, Pune, and Delhi-NCR**—the platform addresses critical challenges:

* **Physical Accessibility Audits:** Detailed verification of wheelchair-accessible parking bays (≥3.6m width), zero-step flush curb ramps, screen/holster touchpoint heights (0.9m–1.2m), and heavy cable counterbalance assistance.
* **Telemetry Transparency:** Strict adherence to data honesty—if live telemetry is unconfirmed, chargers are labeled **"Status unknown"** rather than fabricating live availability. Verified operator feeds are explicitly distinguished from sample demonstration records.
* **Intelligent Route Planning:** Highway corridor planning (e.g., Bengaluru ↔ Mysuru NH 275, Mumbai ↔ Pune Expressway) calculating real-world cruising consumption, battery reserves, and necessary highway charging stops.
* **Precise Cost Calculator:** Exact mathematical modeling factoring in converter and thermal efficiency losses, grid energy drawn, and battery charging taper curves above 80% State of Charge (SoC).

---

## 2. Technology Stack

### Frontend
* **React 19** & **TypeScript** with **Vite**
* **Tailwind CSS v4** with custom environmental palette:
  * Primary: Deep Forest Green (`#0B3D2E`)
  * Secondary: Electric Green (`#22C55E`)
  * Accent: Cyan (`#06B6D4`)
  * Background: Light Gray (`#F8FAFC`) / Dark Mode (`#0B1320`)
* **Leaflet & OpenStreetMap** for interactive full-screen mapping and highway polylines
* **Lucide React** icons
* **React Router v7** with complete SPA client-side routing

### Backend
* **Node.js** & **Express.js** RESTful API architecture
* **TypeScript & tsx** for fast, type-safe execution
* **Mongoose & MongoDB** schema models with indexes
* **Dual-Engine Persistence:** Automatic seamless fallback to an embedded in-memory data store preloaded with 20+ realistic Indian EV charging stations if local MongoDB is not running.
* **Security:** `helmet` security headers, `express-rate-limit` rate limiting, `bcryptjs` password hashing, and `jsonwebtoken` (JWT) role-based authorization.

---

## 3. Pages Included (16 Required Pages)

| # | Page | Route | Description |
|---|---|---|---|
| 1 | **Home** | `/` | Hero section, location search, quick statistics, featured stations, how it works, and benefits |
| 2 | **Find Chargers** | `/stations` | Full directory with city quick pills, connector filters, power sliders, price filters, and sorting |
| 3 | **Interactive Map** | `/map` | Dedicated full-screen map with Leaflet OSM, status marker colors, and synchronized sidebar card list |
| 4 | **Station Details** | `/stations/:id` | Full technical specs, verified accessibility attributes scorecard, directions, review form, and issue reporting |
| 5 | **Trip Planner** | `/trip-planner` | Route distance calculator, energy requirement, suggested highway charging stops, and Leaflet route path |
| 6 | **Cost Calculator** | `/cost-calculator` | Real-time calculation of battery energy, grid loss, total tariff, duration, and multi-network cost comparisons |
| 7 | **Login** | `/login` | Secure JWT authentication with 1-click demo login buttons |
| 8 | **Register** | `/register` | User account creation with EV vehicle specification profile |
| 9 | **User Dashboard** | `/dashboard` | User vehicle settings, saved favourites, and recent trip plan history |
| 10 | **Favourites** | `/favourites` | Dedicated collection of bookmarked stations |
| 11 | **About Us** | `/about` | The 4 core pillars: Accessibility, Reliability, Transparency, and Sustainability |
| 12 | **Contact Us** | `/contact` | Inquiry form, 24/7 toll-free helpline, Bengaluru headquarters, and interactive FAQ |
| 13 | **Accessibility** | `/accessibility` | Physical EV station CPWD guidelines and WCAG 2.2 AA digital platform compliance |
| 14 | **Admin Dashboard** | `/admin` | Role-protected admin portal: Add/edit stations, resolve community reports, and moderate reviews |
| 15 | **Privacy Policy** | `/privacy` | Geolocation privacy policy (only with user consent, zero location tracking) |
| 16 | **Terms of Service** | `/terms` | Platform guidelines, operator liability disclaimers, and community rules |

---

## 4. Quick Start Guide

### Prerequisites
* **Node.js** v18+ (tested on Node v20)
* **npm** v9+

### Directory Setup
The project is organized into two clean directories:
```
ev-charge-access/
├── client/           # React + TypeScript + Tailwind CSS Frontend
└── server/           # Express.js + TypeScript REST API Backend
```

### 1. Start the Backend API Server
```bash
cd server
npm install --legacy-peer-deps
npm run dev
```
* The backend will start on **`http://localhost:5000`**.
* If a local MongoDB instance is running, it connects automatically. If not, it activates the built-in embedded store with pre-seeded stations across Bengaluru, Mysuru, Chennai, Hyderabad, Mumbai, Pune, and Delhi-NCR.

### 2. Start the Frontend Client
In a new terminal window:
```bash
cd client
npm install --legacy-peer-deps
npm run dev
```
* Open your browser and navigate to: **`http://localhost:5173`**.

---

## 5. Demo Credentials

You can instantly log in using the 1-click demo fill buttons on the `/login` page or with these credentials:

| Role | Email | Password | Access Privileges |
|---|---|---|---|
| **EV Driver (User)** | `user@evchargeaccess.in` | `User@123` | Dashboard, save favourites, submit reviews, plan trips |
| **Platform Administrator** | `admin@evchargeaccess.in` | `Admin@123` | Full admin portal, add/edit/delete stations, moderate reports & reviews |

---

## 6. REST API Endpoints

### Authentication (`/api/auth`)
* `POST /api/auth/register` — Register new user with vehicle profile
* `POST /api/auth/login` — Authenticate and receive JWT token
* `GET  /api/auth/me` — Retrieve authenticated user profile *(Requires Bearer token)*
* `PUT  /api/auth/profile` — Update name and vehicle settings *(Requires Bearer token)*

### Charging Stations (`/api/stations`)
* `GET    /api/stations` — Query stations with filters (`city`, `search`, `connector`, `chargingType`, `powerMin`, `priceMax`, `availability`, `verifiedOnly`, `accessibleOnly`, `sort`, `page`)
* `GET    /api/stations/:id` — Get single station details by ID
* `POST   /api/stations` — Add new station *(Admin only)*
* `PUT    /api/stations/:id` — Update station *(Admin only)*
* `DELETE /api/stations/:id` — Delete station *(Admin only)*
* `GET    /api/stations/:id/reviews` — Fetch reviews for a station
* `POST   /api/stations/:id/reviews` — Submit community review *(Authenticated)*

### Favourites (`/api/favourites`)
* `GET    /api/favourites` — Retrieve user's saved stations
* `POST   /api/favourites/:stationId` — Add station to favourites
* `DELETE /api/favourites/:stationId` — Remove station from favourites

### Community Reports (`/api/reports`)
* `POST  /api/reports` — Submit report (broken charger, incorrect location, inaccessible bay)
* `GET   /api/admin/reports` — View all reports *(Admin only)*
* `PATCH /api/admin/reports/:id` — Update report status (`resolved`, `dismissed`) *(Admin only)*

### Energy & Trip Calculations (`/api/charging` & `/api/trips`)
* `POST /api/charging/calculate` — Compute battery energy, grid draw, charging duration, and tariff comparison
* `POST /api/trips/estimate` — Calculate highway distance, battery consumption, and suggested corridor charging stops

---

## 7. Accessibility Standards (WCAG 2.2 AA & CPWD)

1. **Non-Color Dependent Status Badges:** Station availability is marked with distinct iconography (Checkmark for available, Clock for occupied, Question mark for unknown) rather than color alone.
2. **Keyboard Navigation:** All cards, dropdowns, and interactive modals have high-contrast focus rings and complete keyboard support.
3. **Contrast Ratios:** Forest green (`#0B3D2E`) and electric green (`#22C55E`) exceed 4.5:1 WCAG contrast standards.
4. **Physical Charging Station Standards:** Station details break down wheelchair parking bays (≥3.6m width), curb cuts, touchpoint heights, and cable counterbalance mechanisms.

---

## 8. License

This project is licensed under the MIT License.
