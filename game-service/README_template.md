*This project has been created as part of the 42 curriculum by <login1>, <login2>, <login3>, <login4>[, <login5>].*

# ft_transcendence — <PROJECT_NAME>

> A web-based multiplayer game and social platform where users can create accounts, play real-time matches, customize gameplay, and track their results.

**Project status:** In development  
**Repository:** <REPOSITORY_URL>  
**Live demo:** <DEPLOYED_URL_OR_NOT_DEPLOYED>  
**Last updated:** <YYYY-MM-DD>

## Table of Contents

- [Description](#description)
- [Features](#features)
- [Team Information](#team-information)
- [Project Management](#project-management)
- [Technical Stack](#technical-stack)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [Modules and Points](#modules-and-points)
- [Installation and Instructions](#installation-and-instructions)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Testing and Quality Assurance](#testing-and-quality-assurance)
- [Security and Privacy](#security-and-privacy)
- [Individual Contributions](#individual-contributions)
- [Resources and AI Usage](#resources-and-ai-usage)
- [Known Limitations](#known-limitations)
- [License](#license)

## Description

**<PROJECT_NAME>** is a web application developed as part of the 42 ft_transcendence curriculum. It combines user accounts and game statistics with a browser-based real-time multiplayer game.

The goal is to provide a responsive application in which users can register and authenticate, enter multiplayer matches, play with remote users, customize selected game settings, and review their match history and statistics.

### Key features

- User registration, login, profile management, and authentication.
- OAuth 2.0 sign-in with <PROVIDERS, e.g. 42 / Google / GitHub>.
- Two-factor authentication (2FA).
- A browser-based multiplayer game built with Phaser.
- Real-time communication between clients and the game server.
- Matches supporting <MAX_PLAYERS> players.
- Game customization, including <MAPS / POWER-UPS / SETTINGS>.
- Persistent match history and player statistics.
- API access through documented endpoints and API-key protection.
- Multiple languages: <LANGUAGE_1>, <LANGUAGE_2>, <LANGUAGE_3>.
- Monitoring, health checks, and operational tooling.

> Update this list so it describes only features that are implemented and can be demonstrated. Move unfinished items to the roadmap or label them as in progress.

## Features

| Feature | Description | Status | Contributors |
|---|---|---|---|
| User authentication | Register, log in, and securely manage sessions | In progress | <NAMES> |
| User profiles | View and update profile information | In progress | <NAMES> |
| OAuth 2.0 | Authenticate through configured identity providers | In progress | <NAMES> |
| Two-factor authentication | Add a second authentication step | In progress | <NAMES> |
| Multiplayer game | Play a live match in the browser | In progress | <NAMES> |
| Remote multiplayer | Synchronize players on separate computers | In progress | <NAMES> |
| Multiplayer sessions | Support more than two players in one match | In progress | <NAMES> |
| Game customization | Configure maps, power-ups, or match settings | In progress | <NAMES> |
| Statistics and match history | Persist and display match outcomes and player statistics | In progress | <NAMES> |
| Public API | API-key authentication, rate limiting, documentation, and at least five endpoints | In progress | <NAMES> |
| Internationalization | Provide at least three complete translations | In progress | <NAMES> |
| Browser compatibility | Support Chrome and <ADDITIONAL_BROWSERS> | In progress | <NAMES> |
| Monitoring | Collect metrics and provide Grafana dashboards/alerts | In progress | <NAMES> |
| Microservices | Split backend responsibilities into independently defined services | In progress | <NAMES> |
| Health and recovery | Health/status endpoints, automated backups, and documented recovery steps | In progress | <NAMES> |

## Team Information

List every team member named in the first line. Describe the actual role distribution and responsibilities.

| Member / 42 login | Role(s) | Responsibilities |
|---|---|---|
| <MEMBER_1> (`<LOGIN_1>`) | Product Owner / Developer | <PRODUCT_VISION, PRIORITIES, IMPLEMENTED FEATURES> |
| <MEMBER_2> (`<LOGIN_2>`) | Project Manager / Developer | <COORDINATION, TASK TRACKING, IMPLEMENTED FEATURES> |
| <MEMBER_3> (`<LOGIN_3>`) | Technical Lead / Developer | <ARCHITECTURE, TECHNICAL DECISIONS, IMPLEMENTED FEATURES> |
| <MEMBER_4> (`<LOGIN_4>`) | Developer | <RESPONSIBILITIES AND FEATURES> |
| <MEMBER_5> (`<LOGIN_5>`, if applicable) | Developer | <RESPONSIBILITIES AND FEATURES> |

## Project Management

- **Task tracking:** <GitHub Issues / Trello / OTHER>
- **Version control:** Git, hosted at <REPOSITORY_URL>.
- **Communication:** <Discord / Slack / OTHER>.
- **Meetings:** <CADENCE AND FORMAT>.
- **Code review:** <HOW PULL REQUESTS OR REVIEWS ARE HANDLED>.
- **Task distribution:** <HOW WORK IS ASSIGNED AND TRACKED>.
- **Branching and commits:** <BRANCHING STRATEGY AND COMMIT CONVENTIONS>.

The team divides work into <SPRINTS / MILESTONES / ISSUES>, reviews progress <MEETING_FREQUENCY>, and tracks blockers in <TOOL>. Important technical decisions are recorded in <LOCATION>.

## Technical Stack

The current project notes specify the following stack. Confirm versions and remove any technology that is not present in the submitted implementation.

| Layer | Technology | Purpose |
|---|---|---|
| Backend | PHP 8.3, Laravel 13.18 | Web backend, application logic, routes, and authentication |
| Backend authentication | Laravel built-in authentication | User authentication and session handling |
| Database | MySQL 8+ | Persistent relational data; database name: `transcendence` |
| Database access | Eloquent ORM | Laravel's ORM for models and relationships |
| Backend dependency manager | Composer | PHP dependency management |
| Frontend | TypeScript, React 19 | Main web application UI |
| Frontend bridge | Inertia.js | Connects Laravel routes/controllers to React pages |
| Styling | Tailwind CSS 4 | UI styling |
| Frontend tooling | Vite, npm | Development server and asset bundling |
| Game client | Phaser | Browser-based 2D game, mounted inside React components |
| Game rendering | HTML5 Canvas / WebGL | Rendering backend selected by Phaser |
| Game physics | Matter.js | 2D physics simulation, if enabled in the game module |
| Game networking | Node.js, TypeScript, Socket.IO | Real-time multiplayer communication and match simulation |
| Testing | PHPUnit | Backend tests |
| Database development | Docker, HeidiSQL | Local MySQL container and database inspection |
| Version control / hosting | Git, GitHub | Source control and repository hosting |
| Monitoring | Prometheus, Grafana | Include only if these services are configured in the submitted deployment |
| API documentation | <OpenAPI / Swagger / OTHER> | Public API reference, if implemented |

### Database ports

- MySQL host port: `3305`
- MySQL container/internal port: `3306`
- Database name: `transcendence`

The application’s actual database host, credentials, and connection settings must be read from environment configuration rather than hard-coded into source files.

### Technical choices

- **Laravel and PHP:** provide the main web backend, routing, validation, authentication, and application logic.
- **MySQL and Eloquent:** provide relational persistence and model-based database access.
- **React, TypeScript, Inertia.js, and Vite:** provide the web interface and its integration with Laravel.
- **Tailwind CSS:** provides utility-based styling.
- **Phaser:** runs the browser-based game inside the React application.
- **Node.js, TypeScript, and Socket.IO:** are used by the separate game-module server for online matches.
- **Docker:** provides the local MySQL container; document any additional containers only if they are actually used.
- **HeidiSQL:** is a development tool for inspecting and managing the MySQL database.


## Architecture

### Overview

```text
Browser
└── Laravel-rendered application flow via Inertia.js
    └── React 19 + TypeScript UI
        ├── Main web pages
        └── Phaser game mounted in a React component
            └── Socket.IO real-time connection
                         │
             ┌───────────┴────────────┐
             ▼                        ▼
      Laravel 13.18              Game server
      PHP 8.3                    Node.js / TypeScript
      ├── Web routes             ├── Match/session management
      ├── Authentication         ├── Real-time game events
      ├── Application logic      └── Server-side simulation
      └── Eloquent ORM                    │
             │                            │
             └────────────┬───────────────┘
                          ▼
                   MySQL 8+
                   DB: transcendence
                   host port 3305
                   container port 3306

Prometheus / Grafana: include here only if wired into the running deployment.
```

This is a conceptual diagram. Replace it with the exact deployed topology, service names, ports, and communication paths before submission.

### Services

| Service | Responsibility | Internal/external port |
|---|---|---|
| React + Vite frontend | Main web application development server | `5173` in local development |
| Phaser game client | Game module development server | `8080` by default; may fall back to `8081` |
| Laravel backend | Web routes, authentication, application logic, and API | <CONFIRM ACTUAL PORT / ARTISAN COMMAND> |
| Game server | Online match sessions and simulation | <CONFIRM PORT AND SERVER COMMAND> |
| MySQL | Persistent relational database `transcendence` | Host `3305`, container `3306` |
| Prometheus | Metrics collection, if configured | <PORT OR REMOVE> |
| Grafana | Monitoring dashboards, if configured | <PORT OR REMOVE> |
| Reverse proxy / TLS termination | HTTPS and routing, if used | <PORT OR REMOVE> |

### Game networking and simulation

- **Match lifecycle:** <HOW MATCHES ARE CREATED, JOINED, STARTED, AND CLOSED>.
- **Authoritative state:** <WHETHER THE SERVER IS AUTHORITATIVE AND HOW CLIENTS RECONCILE STATE>.
- **Input handling:** <HOW PLAYER INPUTS ARE SENT, VALIDATED, AND APPLIED>.
- **Snapshots / synchronization:** <TICK RATE, SNAPSHOT FORMAT, AND RECONCILIATION STRATEGY>.
- **Disconnects / reconnects:** <EXPECTED BEHAVIOR>.
- **Physics:** <WHICH SIMULATION RUNS ON THE SERVER AND HOW CLIENT PREDICTION IS USED>.

## Database Schema

Add an ER diagram or a link to the diagram here. The table below is a template; replace it with the actual schema and field names from the migrations/models.

```mermaid
erDiagram
    USERS ||--o{ MATCH_PARTICIPANTS : joins
    MATCHES ||--o{ MATCH_PARTICIPANTS : contains
    USERS ||--o{ OAUTH_ACCOUNTS : links
    USERS ||--o{ TWO_FACTOR_SETTINGS : configures

    USERS {
        bigint id PK
        string username
        string email
        string password_hash
        timestamp created_at
    }
    MATCHES {
        bigint id PK
        string status
        timestamp started_at
        timestamp ended_at
    }
    MATCH_PARTICIPANTS {
        bigint id PK
        bigint user_id FK
        bigint match_id FK
        int score
        string result
    }
    OAUTH_ACCOUNTS {
        bigint id PK
        bigint user_id FK
        string provider
        string provider_user_id
    }
    TWO_FACTOR_SETTINGS {
        bigint id PK
        bigint user_id FK
        boolean enabled
    }
```

### Schema notes

| Table / collection | Purpose | Key fields and relationships |
|---|---|---|
| `users` | User accounts and profile data | <FIELDS, UNIQUE CONSTRAINTS, RELATIONSHIPS> |
| `matches` | Match metadata and results | <FIELDS AND RELATIONSHIPS> |
| `match_participants` | Players participating in a match | <FIELDS AND RELATIONSHIPS> |
| `oauth_accounts` | Linked OAuth identities, if stored separately | <FIELDS AND RELATIONSHIPS> |
| `two_factor_settings` | 2FA configuration, if stored separately | <FIELDS AND RELATIONSHIPS> |
| <OTHER_TABLE> | <PURPOSE> | <FIELDS AND RELATIONSHIPS> |

Document foreign keys, unique constraints, indexes, cascade behavior, and any sensitive fields. Do not include real passwords, tokens, API keys, or other secrets.

## Modules and Points

The checklist supplied for this README marks the modules below as **Doing**, **Maybe**, or **NO**. Those labels indicate planning status, not proof of completion. Update the status and point total only after each module is fully implemented and can be demonstrated during evaluation.

### Selected / in progress modules

| Category | Module | Type | Points | Status | Implementation / evidence | Contributors |
|---|---|---:|---:|---|---|---|
| Web | Framework for frontend and backend | Major | 2 | In progress | <FRAMEWORKS USED AND WHERE> | <NAMES> |
| Web | Real-time features using WebSockets or similar | Major | 2 | In progress | <EVENTS, BROADCASTING, DISCONNECT HANDLING> | <NAMES> |
| Web | Public API with API key, rate limiting, docs, 5+ endpoints | Major | 2 | In progress | <DOCS URL AND ENDPOINT LIST> | <NAMES> |
| Web | ORM for the database | Minor | 1 | In progress | <ORM AND MODELS> | <NAMES> |
| Accessibility & Internationalization | At least three languages | Minor | 1 | In progress | <LANGUAGES AND TRANSLATION APPROACH> | <NAMES> |
| Accessibility & Internationalization | Additional browser support | Minor | 1 | In progress | <BROWSERS AND TEST RESULTS> | <NAMES> |
| User Management | Standard user management and authentication | Major | 2 | In progress | <REGISTRATION, LOGIN, PROFILE, AVATAR, FRIENDS/STATUS IF IMPLEMENTED> | <NAMES> |
| User Management | Game statistics and match history | Minor | 1 | In progress | <STATISTICS, HISTORY, LEADERBOARD/ACHIEVEMENTS IF IMPLEMENTED> | <NAMES> |
| User Management | OAuth 2.0 | Minor | 1 | In progress | <PROVIDERS AND CALLBACK FLOW> | <NAMES> |
| User Management | Two-factor authentication | Minor | 1 | In progress | <2FA FLOW AND RECOVERY BEHAVIOR> | <NAMES> |
| Gaming & User Experience | Complete web-based multiplayer game | Major | 2 | In progress | <RULES, WIN/LOSS CONDITIONS, MATCH DEMO> | <NAMES> |
| Gaming & User Experience | Remote players in real time | Major | 2 | In progress | <TEST SETUP ON TWO SEPARATE COMPUTERS> | <NAMES> |
| Gaming & User Experience | Multiplayer with more than two players | Major | 2 | In progress | <SUPPORTED PLAYER COUNT AND TEST EVIDENCE> | <NAMES> |
| Gaming & User Experience | Game customization options | Minor | 1 | In progress | <MAPS, POWER-UPS, SETTINGS AND DEFAULTS> | <NAMES> |
| DevOps | Prometheus and Grafana monitoring | Major | 2 | In progress | <METRICS, DASHBOARDS, ALERTS> | <NAMES> |
| DevOps | Backend as microservices | Major | 2 | In progress | <SERVICE BOUNDARIES AND COMMUNICATION> | <NAMES> |
| DevOps | Health/status, automated backups, disaster recovery | Minor | 1 | In progress | <HEALTH URL, BACKUP SCHEDULE, RESTORE PROCEDURE> | <NAMES> |

### Possible modules — not counted until completed

| Category | Module | Type | Points | Current checklist status | Plan / evidence required |
|---|---|---:|---:|---|---|
| Web | Complete notification system | Minor | 1 | Maybe | <CREATE / UPDATE / DELETE NOTIFICATIONS> |
| Web | Advanced search, filters, sorting, pagination | Minor | 1 | Maybe | <SEARCH DEMO AND TESTS> |
| User Management | Activity analytics dashboard | Minor | 1 | Maybe | <METRICS, VISUALIZATIONS, DATA SOURCE> |
| Artificial Intelligence | AI opponent | Major | 2 | Maybe | <DEMONSTRATE COMPETENT, NON-PERFECT PLAY> |
| Artificial Intelligence | Content moderation AI | Minor | 1 | Maybe | <MODERATION WORKFLOW AND SAFEGUARDS> |
| Artificial Intelligence | Voice / speech integration | Minor | 1 | Maybe | <VOICE FEATURE AND ACCESSIBILITY USE> |
| Artificial Intelligence | Sentiment analysis | Minor | 1 | Maybe | <ANALYSIS METHOD AND USER-FACING RESULT> |
| Cybersecurity | Hardened ModSecurity/WAF + HashiCorp Vault | Major | 2 | Maybe | <WAF RULES, VAULT CONFIGURATION, SECURITY TESTS> |
| Gaming & User Experience | Spectator mode | Minor | 1 | Maybe | <WATCH ONGOING MATCH WITH REAL-TIME UPDATES> |
| Data & Analytics | Data export and import | Minor | 1 | Maybe | <FORMATS, VALIDATION, BULK OPERATIONS> |

### Not currently planned

| Category | Module | Type | Points | Checklist status |
|---|---|---:|---:|---|
| Web | User interaction: basic chat, profiles, friends | Major | 2 | No |
| Web | Server-side rendering (SSR) | Minor | 1 | No |
| User Management | Advanced permissions and role-based CRUD | Major | 2 | No |
| User Management | Organization system | Major | 2 | No |

**Point total:** <VALIDATED_MODULE_POINTS> / 14 required points  
**Potential total:** <POTENTIAL_POINTS>  
**Evaluation evidence:** <LINK TO DEMO SCRIPT, SCREENSHOTS, TESTS, OR DOCUMENTATION>

Only count modules that are fully functional and meet the subject's stated criteria. The checklist's “Doing” status should not be treated as a validated module.

For any custom module, explain why it was chosen, the technical challenges it addresses, how it adds value, and why its scope qualifies as Major (2 points) or Minor (1 point).

## Installation and Instructions

There are two documented local development workflows: the React/Vite web frontend, and the separate Phaser game client plus online match server. MySQL is run in Docker. The exact Laravel startup command and full production deployment command should be confirmed against the repository before submission.

### Prerequisites

- Git and access to the project repository.
- PHP 8.3 and Composer for running Laravel outside a container.
- Node.js and npm for the frontend and game module.
- Docker Engine and Docker Compose plugin for the MySQL container.
- MySQL client or HeidiSQL (optional, for inspecting the database).
- The environment variables required by the repository's `.env.example` files.

### 1. Clone the repository

```bash
git clone <REPOSITORY_URL>
cd <REPOSITORY_DIRECTORY>
```

### 2. Configure environment variables

Copy the relevant example environment files and fill in local development values. The actual locations and required variables must match the repository:

```bash
cp .env.example .env
# If the frontend has its own environment file:
cp frontend/.env.example frontend/.env
```

Do not commit real secrets. Ensure `.env` files are ignored by Git and keep example files free of credentials. For Laravel, generate an application key if it has not already been generated:

```bash
php artisan key:generate
```

Set the database connection to the local MySQL service as appropriate. The documented local database is named `transcendence`, with host port `3305` mapped to MySQL's internal port `3306`. The correct `DB_HOST` depends on whether Laravel runs on the host or inside Docker.

### 3. Start MySQL

Use the repository's actual Compose file and service name. For example, if the MySQL service is defined in the root Compose file:

```bash
docker compose up -d <MYSQL_SERVICE_NAME>
```

Replace `<MYSQL_SERVICE_NAME>` with the real service name from `compose.yaml` / `docker-compose.yml`. Apply Laravel migrations if required:

```bash
php artisan migrate
```

Add `--seed` only if the project has seeders that are intended to run in your local environment.

### 4. Start the Laravel backend

From the directory containing `artisan`, install dependencies if needed and start the backend:

```bash
composer install
php artisan serve
```

The default Artisan development URL is usually `http://127.0.0.1:8000`; confirm the actual output in your terminal. If the frontend uses a different backend URL, update its environment configuration accordingly.

### 5. Start the main frontend (React + Vite)

In a separate terminal:

```bash
cd frontend
npm ci
npm run dev
```

The documented local URL is `http://localhost:5173`.

### 6. Start the Phaser game client

In another terminal:

```bash
cd game_module
npm ci
npm run dev
```

The game client tries to use `http://localhost:8080`. If Vite reports that the port is occupied, it may move to `8081`. Use the exact port printed in the terminal.

If the game client uses a different port, update `frontend/.env` to match it, for example:

```dotenv
VITE_GAME_PORT=8081
```

Restart the main frontend after changing its environment file.

### 7. Start the online match server

Keep this running in a separate terminal from the game client's Vite server:

```bash
cd game_module
npm run server
```

This server is needed for the regular online multiplayer mode.

### 8. Open the application

- Main web application: `http://localhost:5173`
- Phaser game client: `http://localhost:8080` (or the fallback port shown by Vite)
- Laravel backend: <CONFIRM URL FROM ARTISAN OUTPUT>
- API documentation: <URL IF IMPLEMENTED>
- Monitoring dashboards: <URLS IF PROMETHEUS/GRAFANA ARE CONFIGURED>

These are local development URLs, not production HTTPS URLs. Document the production URL, TLS setup, and deployment command separately before submitting.

### 9. Stop services and troubleshoot ports

Stop each development server with `Ctrl+C` in its terminal. Stop the MySQL container using the actual Compose service configuration:

```bash
docker compose down
```

To inspect common local development ports:

```bash
ss -ltnp | grep -E ':(5173|8000|8080|8081|3000|3305)\\b' || true
```

If a port is already in use, identify the owning process and stop it deliberately. Avoid blindly using `kill -9` against a command that matches multiple ports, since it can terminate unrelated processes.

### Restore after deleting `node_modules`

Run `npm ci` separately in each package directory that has a committed lockfile:

```bash
cd frontend
npm ci

cd ../game_module
npm ci
```

Then restart the relevant development servers using the commands above. `npm ci` expects a lockfile and recreates dependencies from it.

### Current documented local environment

```text
PHP: 8.3
Laravel: 13.18
Database: MySQL 8+
Database name: transcendence
MySQL host port: 3305
MySQL container port: 3306
Frontend: React 19 + TypeScript + Inertia.js
CSS: Tailwind CSS 4
Frontend tooling: Vite + npm
Testing: PHPUnit
Game engine: Phaser
Game module: separate Vite client and Node.js/TypeScript match server
```


## Usage

1. Open <APPLICATION_URL>.
2. Create an account or sign in using <SUPPORTED_AUTHENTICATION_METHODS>.
3. Complete 2FA if enabled for the account.
4. Open the game lobby and <CREATE OR JOIN A MATCH>.
5. Invite or wait for other players; a match supports up to <MAX_PLAYERS> players.
6. Choose <AVAILABLE CUSTOMIZATION OPTIONS>.
7. Play according to the rules: <BRIEFLY DESCRIBE CONTROLS, OBJECTIVE, AND WIN/LOSS CONDITIONS>.
8. View match results and statistics under <PROFILE / HISTORY PAGE>.

### Controls

| Action | Keyboard / input |
|---|---|
| Move left | <KEY> |
| Move right | <KEY> |
| Jump / primary action | <KEY> |
| Attack / secondary action | <KEY> |
| Pause / menu | <KEY> |

Replace these examples with the actual controls. Include screenshots or a short demonstration link if available.

## API Documentation

- **Base URL:** `<API_BASE_URL>`
- **Authentication:** <API_KEY / SESSION / BEARER TOKEN — DESCRIBE THE ACTUAL SCHEME>
- **Rate limiting:** <LIMITS, WINDOW, AND RESPONSE ON LIMIT EXCEEDED>
- **Full documentation:** <OPENAPI / SWAGGER URL OR DOCUMENT FILE>

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/<resource>` | List or retrieve resources | <REQUIRED / PUBLIC> |
| POST | `/api/<resource>` | Create a resource | <REQUIRED / PUBLIC> |
| GET | `/api/<resource>/{id}` | Retrieve one resource | <REQUIRED / PUBLIC> |
| PUT / PATCH | `/api/<resource>/{id}` | Update a resource | <REQUIRED / PUBLIC> |
| DELETE | `/api/<resource>/{id}` | Delete a resource | <REQUIRED / PUBLIC> |

Replace the sample endpoints with the real routes. Document request/response examples, validation errors, status codes, pagination, API-key handling, and rate limits. Do not publish real API keys.

## Testing and Quality Assurance

Describe the test strategy and provide reproducible commands.

- **Backend unit / feature tests:** <TOOLS, COMMANDS, COVERAGE>.
- **Frontend tests:** <TOOLS AND COMMANDS>.
- **Game simulation tests:** <PHYSICS, INPUT, MATCH LIFECYCLE, AND SYNCHRONIZATION TESTS>.
- **Integration tests:** <API, DATABASE, SOCKET CONNECTIONS, AND MULTI-CLIENT TESTS>.
- **Browser compatibility:** <BROWSERS AND VERSIONS TESTED>.
- **Manual acceptance tests:** <TEST PLAN OR LINK>.
- **Performance tests:** <CONCURRENT USERS, MATCHES, LATENCY, AND RESULTS>.

Before submission, verify that the browser console has no warnings or errors and that simultaneous users can use the application without data conflicts or race conditions.

## Security and Privacy

- Store secrets in ignored environment files or the configured secrets manager; commit only safe examples.
- Validate all user input on both the frontend and backend.
- Hash passwords using the framework's secure password-hashing mechanism.
- Use HTTPS for browser, script, and external API connections to the backend.
- Apply authentication, authorization, and rate limiting to protected endpoints.
- Protect against common web vulnerabilities and document any WAF configuration if used.
- Keep dependencies updated and avoid logging passwords, tokens, or other sensitive values.
- Provide accessible **Privacy Policy** and **Terms of Service** pages with relevant, non-placeholder content.
- Explain how users can request account/data deletion and what data is retained: <DETAILS>.

Security contact: <SECURITY_CONTACT_OR_TEAM_EMAIL>.

## Individual Contributions

Describe actual contributions rather than only assigning broad areas. Include specific work, challenges, and how they were addressed.

| Team member | Features / components implemented | Challenges and solutions | Evidence / relevant files |
|---|---|---|---|
| <MEMBER_1> | <SPECIFIC CONTRIBUTIONS> | <CHALLENGE AND SOLUTION> | <PATHS / PR LINKS> |
| <MEMBER_2> | <SPECIFIC CONTRIBUTIONS> | <CHALLENGE AND SOLUTION> | <PATHS / PR LINKS> |
| <MEMBER_3> | <SPECIFIC CONTRIBUTIONS> | <CHALLENGE AND SOLUTION> | <PATHS / PR LINKS> |
| <MEMBER_4> | <SPECIFIC CONTRIBUTIONS> | <CHALLENGE AND SOLUTION> | <PATHS / PR LINKS> |
| <MEMBER_5, IF APPLICABLE> | <SPECIFIC CONTRIBUTIONS> | <CHALLENGE AND SOLUTION> | <PATHS / PR LINKS> |

## Resources and AI Usage

### Technical resources

List the documentation, tutorials, articles, and other references used during development.

- [42 ft_transcendence subject](<SUBJECT_DOCUMENT_URL_OR_REPOSITORY_PATH>)
- [Laravel documentation](https://laravel.com/docs)
- [PHP documentation](https://www.php.net/docs.php)
- [MySQL documentation](https://dev.mysql.com/doc/)
- [Phaser documentation](https://docs.phaser.io/)
- [Matter.js documentation](https://brm.io/matter-js/docs/)
- [Socket.IO documentation](https://socket.io/docs/v4/)
- [TypeScript documentation](https://www.typescriptlang.org/docs/)
- [Docker documentation](https://docs.docker.com/)
- [Prometheus documentation](https://prometheus.io/docs/)
- [Grafana documentation](https://grafana.com/docs/)
- <OTHER REFERENCES ACTUALLY USED>

### AI usage

Describe honestly which AI tools were used, for which tasks, and which project parts they helped with. Include how generated suggestions were reviewed, tested, and understood by the team.

| Tool | Tasks / project parts | How output was validated |
|---|---|---|
| <AI TOOL, IF USED> | <E.G. EXPLANATIONS, DEBUGGING, DOCUMENTATION DRAFTS, TEST IDEAS> | <CODE REVIEW, MANUAL TESTS, AUTOMATED TESTS, PEER REVIEW> |
| <OTHER TOOL, IF USED> | <TASKS> | <VALIDATION METHOD> |

AI-generated content or code was reviewed by the team, tested where applicable, and used only where the responsible team members understood its behavior. Edit this statement if it does not accurately describe your process.

## Known Limitations

- <LIMITATION 1 — CURRENT BEHAVIOR AND WORKAROUND>.
- <LIMITATION 2>.
- <UNIMPLEMENTED OR PARTIALLY IMPLEMENTED FEATURES>.
- The game module's Vite port can move from `8080` to `8081` if `8080` is occupied; ensure `VITE_GAME_PORT` in `frontend/.env` matches the actual port.
- <KNOWN BROWSER / PERFORMANCE / NETWORK CONSTRAINTS>.

## License

<LICENSE_NAME>. See [`LICENSE`](LICENSE) for details.

If no license has been chosen, specify that the project is currently unlicensed rather than implying permission to reuse it.
