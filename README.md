# FleetFlow

### Modular Fleet & Logistics Management System

[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)

FleetFlow is a web application for coordinating fleet assets and logistics operations. It brings vehicle and driver records, trip dispatch, maintenance, expenses, and fleet analytics into a role-aware interface backed by a REST API.

> **Implementation note:** This README describes the current source code. Some features are intentionally limited by backend authorization, and deployment settings such as the API origin and CORS origin are currently hardcoded for local development.

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement and Objectives](#problem-statement-and-objectives)
- [Key Features and Modules](#key-features-and-modules)
- [Technology Stack](#technology-stack)
- [Roles and Permissions](#roles-and-permissions)
- [Project Structure](#project-structure)
- [Database Models and Relationships](#database-models-and-relationships)
- [Application Workflows](#application-workflows)
- [API Reference](#api-reference)
- [Installation and Local Setup](#installation-and-local-setup)
- [Environment Variables](#environment-variables)
- [Security](#security)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Future Enhancements](#future-enhancements)
- [Author](#author)
- [License](#license)

## Project Overview

FleetFlow is a modular fleet and logistics management application with:

- A React single-page application for dashboards and operational screens.
- An Express API for authentication and fleet workflows.
- MongoDB persistence through Mongoose models.
- Server-side authentication and role checks for protected API routes.

The frontend includes screens for the dashboard, vehicles, drivers, trips, maintenance, expenses, analytics, login, registration, and user management. Backend modules implement corresponding resource APIs, validation, and role-based access checks.

## Problem Statement and Objectives

Fleet operations involve coordinating vehicles, drivers, dispatch schedules, compliance information, service events, and trip costs. When these records are handled separately, it becomes harder to see asset availability, keep trips within vehicle capacity, check driver readiness, and understand operating costs.

FleetFlow aims to provide a shared application for:

1. Maintaining vehicle and driver records.
2. Creating trip drafts and dispatching only when key availability and safety checks pass.
3. Tracking maintenance events and their effect on vehicle availability.
4. Recording expenses against completed trips.
5. Reviewing fleet and vehicle-level operational metrics.
6. Restricting sensitive operations according to staff roles.

## Key Features and Modules

| Module | Current capabilities |
|---|---|
| Dashboard | Summarizes vehicle, driver, trip, and maintenance status from API data. |
| Vehicle registry | Lists vehicle records; managers can create, edit, and delete them. Tracks capacity, odometer, acquisition cost, and status. |
| Driver management | Lists driver records and captures license expiry, status, safety score, and trip counters. Managers and Safety Officers can create and edit records; managers can delete. |
| Trip dispatch | Dispatchers can create draft trips, dispatch eligible drafts, complete dispatched trips, and cancel drafts. |
| Maintenance | Lists service records. Managers can create a service record for an available vehicle and complete ongoing maintenance. |
| Expenses | Lists expense records and allows Financial Analysts to record an expense for a completed trip and its assigned driver. |
| Fleet analytics | Managers and Financial Analysts can view summary and per-vehicle metrics, optionally filtered by dates. The UI offers CSV export. |
| User management | Managers can create non-manager users, change their roles, activate/deactivate accounts, and view users. |
| Authentication | Registration, login, profile retrieval, and logout using a JWT-backed cookie. Public registration creates a Dispatcher account. |

The analytics API calculates completed-trip revenue and distance, recorded fuel and maintenance costs, liters, fuel efficiency, cost per kilometer, and per-vehicle profit and ROI. Values depend on the records entered in the system; this is not an accounting or tax reporting integration.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Axios, Tailwind CSS 4 |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | JSON Web Tokens (`jsonwebtoken`), HTTP-only cookies, `bcryptjs` |
| Request validation | `express-validator` |
| Supporting backend packages | `cors`, `cookie-parser`, `dotenv`; `nodemon` for development |
| Frontend tooling | `@vitejs/plugin-react`, Oxlint |

The versions above reflect the package manifests at the time this README was written. Use the committed lockfiles for reproducible installs.

## Roles and Permissions

Role values in the API are `manager`, `dispatcher`, `safety_officer`, and `financial_analyst`. API permissions are enforced by backend middleware; hiding a button or navigation item in the frontend is not a substitute for backend authorization.

| Capability | Manager | Dispatcher | Safety Officer | Financial Analyst |
|---|:---:|:---:|:---:|:---:|
| View vehicles | Yes | Yes | Yes | Yes |
| Create, edit, or delete vehicles | Yes | — | — | — |
| View drivers and driver performance | Yes | Yes | Yes | Yes |
| Create or edit drivers | Yes | — | Yes | — |
| Delete drivers; view safety profiles | Yes | — | — | — |
| List, create, dispatch, complete, or cancel trips | — | Yes | — | — |
| View maintenance records | Yes | Yes | Yes | Yes |
| Create or complete maintenance records | Yes | — | — | — |
| View expenses | Yes | Yes | Yes | Yes |
| Create expenses | — | — | — | Yes |
| View fleet analytics | Yes | — | — | Yes |
| Manage user accounts and roles | Yes | — | — | — |

**Provisioning note:** Public registration assigns the `dispatcher` role. The manager-only user API can create Dispatcher, Safety Officer, or Financial Analyst accounts, but it does not create manager accounts. There is no manager bootstrap endpoint in the current source; manager provisioning must be handled through a controlled process outside the public registration flow.

**Current UI/API differences:** The frontend's navigation visibility does not exactly match the backend permissions in every area. For example, the layout shows trip access to managers, but all trip endpoints require the Dispatcher role. The dashboard also requests trips for all signed-in users, although the trip-list endpoint is Dispatcher-only. The backend remains authoritative and may reject those requests.

## Project Structure

```text
Fleetflow/
├── backend/
│   ├── controllers/        # Request handlers and business logic
│   ├── database/           # MongoDB connection
│   ├── middlewares/        # Authentication and role authorization
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express route definitions and validation
│   ├── .env                # Local secrets/configuration (not committed)
│   ├── package.json
│   └── server.js           # Express app, middleware, API mounts, listener
├── frontend/
│   ├── public/             # Static public assets
│   ├── src/
│   │   ├── assets/         # Imported frontend assets
│   │   ├── components/     # Shared layout components
│   │   ├── context/        # Authentication context and role helpers
│   │   ├── pages/          # Application screens
│   │   ├── routes/         # Public and protected client routes
│   │   ├── services/       # Axios API client
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── package.json            # Root metadata; no combined app scripts
└── README.md
```

The frontend routes are defined in `frontend/src/routes/AppRoutes.jsx`; the API client is in `frontend/src/services/api.js`. Backend route files mount under the `/api` prefix in `backend/server.js`.

## Database Models and Relationships

All records are stored in MongoDB using Mongoose. Operational schemas use timestamps where defined.

| Model | Important fields | Relationships and notes |
|---|---|---|
| `User` | Name, unique lowercase email, password hash, role, active status | Roles are restricted to the four supported role values. Password is excluded from normal queries by default. |
| `Vehicle` | Name, unique plate number, maximum capacity, odometer, acquisition cost, status | Status values: `Available`, `On Trip`, `In Shop`, `Out of Service`. |
| `Driver` | Name, unique license number, license expiry, status, safety score, trip counters | Status values: `On Trip`, `Off Duty`, `Suspended`. Safety score is constrained to 0–100. |
| `Trip` | Vehicle, driver, cargo weight, pickup/delivery locations, distance, revenue, status | References one Vehicle and one Driver. Status values: `Draft`, `Dispatched`, `Completed`, `Cancelled`. |
| `Maintenance` | Vehicle, service type, description, service date, cost, status | References one Vehicle. Status values: `In Progress`, `Completed`. |
| `Expense` | Trip, driver, liters, fuel cost, amount, total expense | References one Trip and one Driver. The controller calculates `totalExpense` as `fuelCost + amount`. |
| `BlacklistToken` | Unique token, creation time with expiry | Stores logged-out tokens; MongoDB TTL expiry is set to 24 hours. |

**Relationship overview**

```text
Vehicle 1 ─────── * Trip * ─────── 1 Driver
   │                                  │
   │                                  │
   └────── * Maintenance              └────── * Expense
                         Trip ────────────────┘
```

Trips reference the vehicle and driver assigned to them. Maintenance references its vehicle. Expenses reference both the associated trip and driver. The schemas do not declare explicit reverse-reference arrays.

## Application Workflows

### System Architecture

```mermaid
flowchart LR
    User[Staff member / browser]
    UI[React SPA<br/>Vite, React Router, Tailwind]
    Client[Axios API client<br/>with credentials]
    API[Express REST API]
    Auth[JWT authentication<br/>and role middleware]
    Validation[Request validation<br/>express-validator]
    Models[Mongoose models]
    DB[(MongoDB)]

    User --> UI
    UI --> Client
    Client -->|HTTP / JSON + cookie| API
    API --> Auth
    Auth --> Validation
    Validation --> Models
    Models --> DB
    DB --> Models
    Models --> API
    API -->|JSON response| Client
```

The frontend sends credentialed requests to the API. Protected API routes authenticate the request and, where configured, authorize the user's role before the controller accesses Mongoose models.

### Core Fleet Management Workflow

```mermaid
flowchart TD
    SignIn[Register or sign in]
    Dashboard[Review dashboard]
    Fleet[Manager maintains vehicles]
    Drivers[Manager or Safety Officer maintains driver records]
    Trip[Dispatcher creates trip draft]
    Checks{Vehicle available?<br/>Driver off duty and license valid?<br/>Cargo within capacity?}
    Dispatch[Dispatch trip]
    Complete[Complete trip]
    Finance[Financial Analyst records trip expense]
    Analytics[Manager or Financial Analyst reviews analytics]
    Service[Manager creates maintenance record]
    Shop[Vehicle moves to In Shop]
    FinishService[Manager completes maintenance]
    Available[Vehicle returns to Available]

    SignIn --> Dashboard
    Dashboard --> Fleet
    Dashboard --> Drivers
    Fleet --> Trip
    Drivers --> Trip
    Trip --> Checks
    Checks -->|Yes| Dispatch
    Checks -->|No| Trip
    Dispatch --> Complete
    Complete --> Finance
    Finance --> Analytics
    Complete --> Analytics
    Fleet --> Service
    Service --> Shop
    Shop --> FinishService
    FinishService --> Available
```

Vehicle and driver records are prerequisites for trip assignment. Dispatch performs server-side checks for vehicle availability, driver status and license expiry, and vehicle cargo capacity. Maintenance and expenses are recorded as separate workflows with their own role checks and validations.

### Trip Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft: Dispatcher creates trip
    Draft --> Dispatched: Eligible vehicle and driver; dispatch
    Draft --> Cancelled: Dispatcher cancels
    Dispatched --> Completed: Dispatcher completes
    Completed --> [*]
    Cancelled --> [*]
```

Only draft trips can be dispatched or cancelled; only dispatched trips can be completed. Completing a trip marks the vehicle available, returns the driver to off duty, and increments the driver's trip counters. Expenses can only be created for completed trips and must use that trip's assigned driver.

## API Reference

All endpoints are prefixed with `/api`. Unless marked **Public**, endpoints require authentication via the `token` cookie or an `Authorization: Bearer <token>` header. “Any authenticated user” means authentication is required but the route does not declare a role restriction.

### Authentication — `/api/auth`

| Endpoint | Method | Purpose | Authorized roles |
|---|---|---|---|
| `/auth/register` | `POST` | Create an active Dispatcher account and sign in | Public |
| `/auth/login` | `POST` | Authenticate and issue a token cookie | Public |
| `/auth/profile` | `GET` | Return the authenticated user's profile | Any authenticated user |
| `/auth/logout` | `POST` | Blacklist the current token and clear the cookie | Any authenticated user |

### Vehicles — `/api/vehicles`

| Endpoint | Method | Purpose | Authorized roles |
|---|---|---|---|
| `/vehicles` | `GET` | List vehicles | Any authenticated user |
| `/vehicles/:id` | `GET` | Get a vehicle by MongoDB ID | Any authenticated user |
| `/vehicles` | `POST` | Create a vehicle | Manager |
| `/vehicles/:id` | `PUT` | Update a vehicle | Manager |
| `/vehicles/:id` | `DELETE` | Delete a vehicle | Manager |

### Drivers — `/api/drivers`

| Endpoint | Method | Purpose | Authorized roles |
|---|---|---|---|
| `/drivers` | `GET` | List drivers | Any authenticated user |
| `/drivers/:id` | `GET` | Get a driver by MongoDB ID | Any authenticated user |
| `/drivers/:id/performance` | `GET` | Get driver performance and license status | Any authenticated user |
| `/drivers` | `POST` | Create a driver | Manager, Safety Officer |
| `/drivers/:id` | `PUT` | Update a driver | Manager, Safety Officer |
| `/drivers/:id` | `DELETE` | Delete a driver | Manager |
| `/drivers/safety-profiles` | `GET` | List driver safety profiles | Manager, Safety Officer* |

### Trips — `/api/trips`

| Endpoint | Method | Purpose | Authorized roles |
|---|---|---|---|
| `/trips` | `GET` | List trips, including populated vehicle and driver data | Dispatcher |
| `/trips` | `POST` | Create a trip in `Draft` status | Dispatcher |
| `/trips/:id/dispatch` | `POST` | Dispatch an eligible draft trip | Dispatcher |
| `/trips/:id/complete` | `POST` | Complete a dispatched trip | Dispatcher |
| `/trips/:id/cancel` | `POST` | Cancel a draft trip | Dispatcher |

### Maintenance — `/api/maintenance`

| Endpoint | Method | Purpose | Authorized roles |
|---|---|---|---|
| `/maintenance` | `GET` | List maintenance records | Any authenticated user |
| `/maintenance` | `POST` | Create an in-progress record for an available vehicle | Manager |
| `/maintenance/:id/complete` | `POST` | Complete maintenance and return vehicle to available status | Manager |

### Expenses — `/api/expenses`

| Endpoint | Method | Purpose | Authorized roles |
|---|---|---|---|
| `/expenses` | `GET` | List expenses with trip and driver details | Any authenticated user |
| `/expenses/:id` | `GET` | Get one expense with trip and driver details | Any authenticated user |
| `/expenses` | `POST` | Create an expense for a completed trip | Financial Analyst |

### Analytics — `/api/analytics`

| Endpoint | Method | Purpose | Authorized roles |
|---|---|---|---|
| `/analytics/fleet` | `GET` | Return fleet summary and per-vehicle operating metrics | Manager, Financial Analyst |

Optional query parameters for `/analytics/fleet`:

| Parameter | Format | Purpose |
|---|---|---|
| `fromDate` | ISO 8601 date | Inclusive start date for the analytics date filters |
| `toDate` | ISO 8601 date | End date; the backend extends it through the end of that day |

### Users — `/api/users`

| Endpoint | Method | Purpose | Authorized roles |
|---|---|---|---|
| `/users` | `GET` | List users without password fields | Manager |
| `/users/:id` | `GET` | Get one user without the password field | Manager |
| `/users` | `POST` | Create an active non-manager account | Manager |
| `/users/:id/role` | `PATCH` | Change a non-manager user's role | Manager |
| `/users/:id/status` | `PATCH` | Activate or deactivate a non-manager account | Manager |

**Route-order note:** In the current driver router, `/drivers/:id` is registered before `/drivers/safety-profiles`. Since Express matches the earlier parameter route, the safety profiles path can be treated as an `id` and rejected by ID validation instead of reaching its intended handler. The API table documents the intended declared handler and permission; verify or correct this ordering in application code before relying on that endpoint.

## Installation and Local Setup

### Prerequisites

- Node.js and npm compatible with the installed project dependencies.
- A MongoDB instance, local or hosted, and its connection URI.
- Git to clone the repository.

The repository does not specify a Node.js engine range. Use a currently supported Node.js release compatible with the package lockfiles and installed Vite/Express dependencies.

### 1. Clone the repository

```bash
git clone https://github.com/mahekbahety/Fleetflow.git
cd Fleetflow
```

### 2. Configure the backend

Create `backend/.env` with the required settings shown under [Environment Variables](#environment-variables). Then install dependencies and start the API:

```bash
cd backend
npm install
npm run dev
```

The backend development script uses Nodemon and starts `server.js`. For a normal Node.js start, use:

```bash
npm start
```

The API defaults to port `5000` when `PORT` is not set. Its root health response is available at `http://localhost:5000/`.

### 3. Configure and run the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite's default development address is `http://localhost:5173`. The frontend Axios client currently targets `http://localhost:5000/api` directly and sends credentialed requests.

### 4. Create an account and sign in

Open the frontend and register an account. Public registration assigns the Dispatcher role. Other non-manager roles can be created by an existing Manager through User Management. Manager provisioning is not provided through the public registration or manager user-creation API.

### Frontend scripts

Run these commands from `frontend/`:

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Create a production frontend build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

### Backend scripts

Run these commands from `backend/`:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the API with Nodemon |
| `npm start` | Start the API with Node.js |
| `npm test` | Placeholder only; currently exits with “Error: no test specified” |

There are no combined root scripts for starting both applications.

## Environment Variables

Create `backend/.env` locally. Never commit real values.

| Variable | Required | Description | Example placeholder |
|---|:---:|---|---|
| `MONGO_URI` | Yes | MongoDB connection string used by Mongoose | `mongodb://127.0.0.1:27017/fleetflow` |
| `JWT_SECRET` | Yes | Secret used to sign and verify authentication tokens | `replace-with-a-long-random-secret` |
| `PORT` | No | API listening port; defaults to `5000` | `5000` |
| `NODE_ENV` | No | Set to `production` to enable the cookie's `secure` flag | `development` |

Example file shape (replace placeholders; do not use these values as production secrets):

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/fleetflow
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
NODE_ENV=development
```

The frontend API base URL and backend CORS origin are currently hardcoded in source:

- Frontend API base URL: `http://localhost:5000/api`
- Backend allowed browser origin: `http://localhost:5173`

For a deployed environment, these must be configured for the deployed domains in the application source or through a future configuration enhancement. Do not put backend secrets in frontend variables; frontend build-time values are visible to users.

## Security

- **Password hashing:** Passwords are hashed using `bcryptjs` with 10 salt rounds before persistence. The User model excludes the password field from regular query results; login explicitly selects it to compare the submitted password.
- **JWT authentication:** The API signs a JWT with the user's identifier and role. Tokens expire after one day and are verified by authentication middleware using `JWT_SECRET`.
- **HTTP-only cookie:** Login and registration set a `token` cookie with `httpOnly`, `SameSite=Lax`, and a one-day lifetime. The `secure` flag is enabled when `NODE_ENV` is `production`. The browser Axios client uses `withCredentials: true`.
- **Logout token blacklist:** Logout stores the presented token in a MongoDB blacklist collection and clears the cookie. The blacklist schema has a 24-hour TTL, matching the token lifetime.
- **Role-based authorization:** Backend middleware checks roles on restricted routes. UI role checks improve navigation and usability but are not the security boundary.
- **Validation:** Routes use `express-validator` for selected request fields and IDs. Controllers also enforce important workflow rules such as trip eligibility, capacity, and expense association.
- **Secret protection:** Keep `.env` files and all real secrets out of version control. The repository `.gitignore` ignores `.env` files and `node_modules`; use a secret manager or protected environment configuration in production. Rotate any secret that has been exposed.

This section describes the mechanisms present in source and is not a claim that the application has undergone a security audit. Production deployments should additionally review HTTPS, cookie and CORS configuration, operational logging, rate limiting, backup strategy, and secret rotation.

## Screenshots

Add current screenshots to the repository (for example, under `docs/screenshots/`) and replace these placeholders:

| Screen | Preview |
|---|---|
| Dashboard | `<!-- Add screenshot: docs/screenshots/dashboard.png -->` |
| Vehicle Registry | `<!-- Add screenshot: docs/screenshots/vehicles.png -->` |
| Trip Dispatcher | `<!-- Add screenshot: docs/screenshots/trips.png -->` |
| Fleet Analytics | `<!-- Add screenshot: docs/screenshots/analytics.png -->` |

Example once an image is available:

```markdown
![FleetFlow dashboard](docs/screenshots/dashboard.png)
```

## Deployment

No hosting provider configuration, container setup, or CI/CD workflow is included in the repository. The following is a deployment outline, not a preconfigured deployment:

1. Provision a MongoDB database and store its connection URI in the backend environment as `MONGO_URI`.
2. Deploy the backend to a Node.js-compatible host. Set `JWT_SECRET`, `NODE_ENV=production`, and optionally `PORT` according to the host's runtime contract.
3. Deploy the frontend as a static Vite site. Build it from the `frontend/` directory:

   ```bash
   npm install
   npm run build
   ```

   The deployable static output is `frontend/dist/`.
4. Update the frontend API base URL to the deployed API URL and update backend CORS to allow the deployed frontend origin. These values are currently hardcoded for local development.
5. Serve the frontend and API over HTTPS in production so the secure authentication cookie can be sent by the browser.
6. Provision the initial Manager through an approved, non-public process. Public registration creates Dispatcher accounts only.
7. Verify login, credentialed requests, role-restricted endpoints, and logout/blacklist behavior against the deployed domains.

The current cookie uses `SameSite=Lax`. If the frontend and API are deployed on different sites and require cross-site cookies, cookie `SameSite`/`Secure` settings and CORS credentials configuration will need a deliberate, security-reviewed update.

## Future Enhancements

Potential follow-up work not represented as complete in the current source:

- Make frontend API URL and backend CORS origins environment-configurable.
- Add automated backend tests and replace the current placeholder test script.
- Add automated frontend tests and end-to-end coverage for the major role workflows.
- Resolve and test the driver safety-profile route ordering.
- Align role-aware navigation and dashboard requests with backend route permissions.
- Add deployment manifests or documented provider-specific deployment configuration.
- Add pagination and filtering for growing vehicle, driver, trip, expense, and maintenance collections.
- Add audit history for account, trip, vehicle, and maintenance changes.
- Add structured operational monitoring, backup/restore procedures, and production hardening controls.

## Author

**FleetFlow** — project repository maintained under the GitHub account [@mahekbahety](https://github.com/mahekbahety).

## License

The root `package.json` declares the **ISC** license. No root `LICENSE` file was present when this README was prepared; add a license file to the repository if you intend to formally distribute the project under ISC terms.
