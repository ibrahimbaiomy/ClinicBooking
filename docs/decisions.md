# ClinicBooking — Decisions

Every decision binds. The decision text is the rule; **Why** is one or two lines
so the rule is applied in its spirit; **Rejected** names the alternatives that
were considered and must not be proposed again without a new decision.

The full, older text (implementation history, test lists, session notes) is in
`docs/archive/decisions-full-2026-10-06.md`. It is frozen: read it only when a
decision here is ambiguous, and never add to it.

**Status key:** `ACCEPTED` · `OPEN` · `SUPERSEDED`

**Format for a new decision** (D60):

```
### D<n> — <title>
`ACCEPTED` (refines / supersedes D<x>, if any)

- The rule, as bullets: names, numbers, keys, status codes.
**Why:** one or two lines.
**Rejected:** <alternative> (<reason in a few words>); ...
```

Add it to the index. Session reports, test lists and by-hand checks go to
`STATUS.md` or the commit, not here.

---

## Index

One line per decision. Format: `D<number> | <status> | <title> | <keywords>`. A
`*` after the number marks a **cross-cutting** decision: read it in full for
every task. The index is a map, not a summary. Sections below are grouped by
topic, not in numeric order.

```
D1* | ACCEPTED | Clean Architecture, four back-end projects | layering, projects, Domain, Application, Infrastructure, Api, DependencyInjection, project references
D2 | ACCEPTED | No repository pattern; IAppDbContext abstraction | repository, IAppDbContext, DbSet, EF Core, data access
D3 | ACCEPTED | Services, not CQRS / MediatR | services, feature folders, CQRS, MediatR
D4 | ACCEPTED | Attribute-routed controllers, not minimal APIs | controllers, routing, filters, minimal APIs
D5 | ACCEPTED | SOLID applied at service granularity | SOLID, dependency injection, one service per aggregate
D6 | ACCEPTED | long keys; protection through authorization | long id, 404 vs 403, existence leak, BookingReference, clinic-scoped, IClinicAccess
D7* | ACCEPTED | DTOs at every API boundary | DTO, entity, over-posting, controller, request, response
D8 | ACCEPTED | Manual mapping, no AutoMapper | mapping, Select, projection
D9* | ACCEPTED | Input validation and business rules | validation, FluentValidation, ValidationFilter, business rules, invariants
D10* | ACCEPTED | Errors: ProblemDetails carrying keys, never sentences | error keys, ProblemDetails, 400, 409, 422, 500, status codes, translation
D11 | SUPERSEDED | (merged into D10) | error keys
D12* | ACCEPTED | Time: UTC for storage, Cairo for rules and display | time, DateTimeOffset, UTC, Cairo, DST, TimeOnly, working hours, tzdata
D13 | ACCEPTED | SQL Server in Docker locally, Azure SQL in the cloud | SQL Server, Azure SQL, database, Docker
D14 | ACCEPTED | EF Core Migrations from the first commit | migrations, EF Core, schema
D15 | ACCEPTED | One container: API serves the built front end | Docker, Dockerfile, wwwroot, SPA, static files, CORS, image
D16 | ACCEPTED | Dockerfile and compose written on day one | Docker, Dockerfile, docker compose
D17 | ACCEPTED | Azure Container Apps, not App Service | Azure, Container Apps, ACR, scale to zero, deployment
D18 | ACCEPTED | GitHub Actions, not Azure DevOps Pipelines | CI, GitHub Actions
D19 | ACCEPTED | Secrets: .env locally, Key Vault in Azure | secrets, .env, User Secrets, Key Vault, appsettings
D20 | ACCEPTED | Two health endpoints | health, /health/live, /health/ready, probes
D21 | ACCEPTED | Serilog with structured JSON output | logging, Serilog, JSON, correlation id, PII
D22 | ACCEPTED | Angular + TypeScript | Angular, TypeScript, Vitest, zoneless, Node, versions
D23 | SUPERSEDED by D33 | TanStack Query for server state | server state, TanStack
D24 | ACCEPTED | TypeScript types generated from OpenAPI, committed | OpenAPI, openapi.json, schema.d.ts, gen:api, check:api, DTO change, generated types
D25* | ACCEPTED | Tailwind alone, logical properties only | Tailwind, RTL, logical properties, CSS, check:logical, icons, layout
D26* | ACCEPTED | Bilingual UI with Transloco from the first component | i18n, Transloco, translation keys, ar.json, en.json, RTL, check:i18n, language
D27 | ACCEPTED | Latin numerals and Gregorian dates in both languages | dates, numbers, Intl, intl pipe, Latin digits, formatting
D28 | ACCEPTED | Language of code vs. language of interface | English code, commit messages, documentation language
D29 | ACCEPTED | JWT authentication and refresh tokens | authentication, JWT, refresh token, cookie, login, lockout, rate limit
D30 | ACCEPTED | Integration tests with Testcontainers; no unit tests for CRUD | tests, Testcontainers, xunit, integration tests, WebApplicationFactory
D31 | ACCEPTED | Appointment concurrency and double-booking protection | concurrency, double booking, transaction, appointments, unique index
D32 | ACCEPTED | Multi-clinic model | doctor, DoctorClinic, working hours, multi-clinic, clinics
D33 | ACCEPTED | Front-end state: Signals + services, no state library | state, Signals, services, HttpClient, NgRx
D34* | ACCEPTED | Fine-grained, clinic-scoped permissions | permissions, clinic-scoped, authorization, policy, claims, global permissions, Permissions.cs
D35* | ACCEPTED | Soft delete | soft delete, IsDeleted, query filter, filtered unique index, hard delete, join tables
D36* | ACCEPTED | Auditing fields on the base entity | audit, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy, interceptor
D37 | ACCEPTED | Bilingual data and Arabic search | Arabic, search, normalisation, NameAr, NameEn
D38 | ACCEPTED | Patient data | patient, PII, phone, E.164, national ID, privacy
D39 | ACCEPTED | Migrations in production | migrations bundle, Azure, deployment
D40 | ACCEPTED | CI to Azure without stored secrets | OIDC, Azure, CI, managed identity, secrets
D41 | ACCEPTED | Booking rules | appointment, status machine, past booking, overlap warning, breaks, leave, booking reference
D42 | SUPERSEDED by D60 | Documentation location and AI entry point | CLAUDE.md, docs
D43 | ACCEPTED | Fixed slots per doctor | slot, duration, appointment, unique index, slot_taken, working hours
D44 | ACCEPTED | Patients are shared across clinics | patient, phone, duplicate warning, patients.* permissions, global
D45 | ACCEPTED | Build, logging and runtime conventions | warnings as errors, GlobalUsings, Serilog, correlation id, domain exceptions, health ready, SQL image
D46* | ACCEPTED | Persistence choices | EF Core, collation, nvarchar, soft delete filter, SaveChanges interceptor, ExecuteUpdate ban, IUser, migrations, Testcontainers, retry
D47 | ACCEPTED | CI conventions | CI, GitHub Actions, web job, image job, Node version, check scripts, pinned actions, concurrency
D48 | ACCEPTED | Authentication and authorization specifics | password, lockout, refresh token, access token, cookie, seed, auth error keys, rate limit, Identity, permission handler
D49 | ACCEPTED | Arabic-aware search and uniqueness of names (patient note superseded by D63) | Arabic, search, normalisation, unique names, sorting, SearchText, hamza
D50* | ACCEPTED | Specialties API and the pattern for later entities | secure by default, fallback policy, validation, concurrency, rowVersion, OpenAPI, paging, sort, conflict key, entity pattern, 409, Produces
D51 | ACCEPTED | Front-end foundation and hosting | Angular workspace, packages, scripts, static files, SPA fallback, cache headers, lint
D52 | ACCEPTED | Front-end authentication | session, interceptor, refresh, login form, returnUrl, guards, permissions.ts, parseApiError, error keys check, dev proxy
D53 | ACCEPTED | Front-end feature pattern (Specialties screens) | screens, list, URL state, form, Signal Forms, delete dialog, conflict, search debounce, translation scope
D54 | ACCEPTED | Azure deployment is postponed until the build is complete | Azure, deployment, deferred, CI, checklist, risk
D55 | ACCEPTED | Clinics back end | clinic, phone, PhoneNumber, address, E.164, seeder top-up, search, error keys, clinics.manage
D56 | ACCEPTED | Clinics screens (front end) | clinic screens, phone display, untouched guard, header, optional fields, Not set, shared code
D57 | ACCEPTED | User management and clinic-scoped permissions (back end) | users, clinic-scoped, UserClinicPermissions, doctors.manage, IClinicAccess, IClinicResolver, 404 vs 403, last administrator, seed at most once
D58 | ACCEPTED | Account state, change-password and admin reset (back end) | IsActive, MustChangePassword, disable, change-password, reset password, password, account gate, sessions, lockout, rate limit
D59 | ACCEPTED | User-management and change-password screens (front end) | users screens, change-password page, forced password change, mustChangePassword, session model, canIn, clinic-scoped UI, permission labels, check:permissions, temporary password, password fields, clinic picker, own account, guards, interceptor 403
D60 | ACCEPTED | Documentation layout for several assistants | AGENTS.md, CLAUDE.md, Codex, STATUS.md, release.md, guides, archive, decision format
D61 | ACCEPTED | Doctors back end | doctor, DoctorClinic, assignment, IsActive, DoctorSpecialty, working hours, WeeklyPeriod, slot duration, pending change, Cairo date, doctors.manage, all_clinics_required, in_use, IDoctorScheduleGuard, Phase 2 seam, shared code, NamedListQuery, split queries, periodIndex, conflictingClinicId
D62 | ACCEPTED | Doctors screens (front end) | doctor screens, list filters, IsActive filter, clinicPermissionInAnyGuard, canIn, canInAny, refreshUser, clinic picker, checkbox group, slot change, Cairo tomorrow, working hours editor, DayOfWeek, Saturday first, HH:mm, periodIndex, FeatureSession, scopeResolver, list-params, reference lists, incomplete note
D63 | ACCEPTED | Patients | patient, name, phone, E.164, PhoneNumber key, patients.read, patients.create, patients.edit, patients.delete, phone search, prefix, contains, name search, scan, full-text, duplicate phone, phone_exists, matches, matchCount, confirmDuplicatePhone, privacy, log scan, IListQuery, IPatientScheduleGuard, patient screens, duplicate panel
D64 | ACCEPTED | UI refinements and the protected administrator | toasts, ToastService, app-settings, message duration, filter panel, Filter button, header sorting, aria-sort, sort fields, pager, page size 10, show password checkbox, save on change, PermissionSaveQueue, Saved indicator, protected administrator, IsProtected, admin reset, recovery, doctor row actions, no detail page, doctor edit, doctor specialties, doctor clinics
D65 | ACCEPTED | Action button styles and icons | bootstrap-icons, icons, cb-icon, svg loader, aria-hidden, rtl mirroring, cbAction, outline buttons, add, edit, save, delete, danger, cancel, button colours, contrast, toast colours, confirmKind, bundle size
D66 | ACCEPTED | Appointments back end | appointment, booking, BookingReference, slot_taken, unique index, double booking, grid, DST, Cairo day, 90 days, MaxDaysAhead, patient overlap, confirmPatientOverlap, reschedule, cancel, record, NoShow, final status, day list, available slots, isDeleted, appointments.* permissions, leave days, confirmCancelAppointments, appointmentCount, seams, ClientNoAction
D67 | ACCEPTED | Appointment screens | appointment screens, day view, booking page, reschedule page, appointment page, find by reference, status dialogs, Cancel, Completed, No-show, clinic selectors, Appointments link, canInAny, patient overlap panel, new patient return, bookingReturnUrl, clearing steps, leave days page, confirm and cancel, appointmentCount, cairo-date, no paging exception
O1 | OPEN | Azure region: West Europe vs UAE North | Azure, region, Container Apps, ACR, Key Vault, Azure SQL, price
O2 | OPEN | Custom domain and TLS, or the default Container Apps hostname | domain, TLS, hostname, Azure
```

---

## Architecture and back end

### D1 — Clean Architecture, four back-end projects
`ACCEPTED`

- `ClinicBooking.Domain`, `.Application`, `.Infrastructure`, `.Api`. The Angular
  app and the test project are not counted.
- Service implementations live in Application. Application and Infrastructure
  each expose a static `DependencyInjection` class with an `IServiceCollection`
  extension returning `IServiceCollection`, called from `Program.cs`.
- Application never references Infrastructure (D2).

### D2 — No repository pattern; `IAppDbContext` abstraction
`ACCEPTED`

- Services depend on `IAppDbContext` (Application): the `DbSet<T>` properties and
  `SaveChangesAsync`. `AppDbContext` (Infrastructure) implements it.

**Why:** `DbSet<T>` already is a repository; the interface exists only to keep
the dependency rule.
**Rejected:** a repository over EF Core (obstructs `Include`, projection and split queries).

### D3 — Services, not CQRS / MediatR
`ACCEPTED`

- Plain scoped service classes (`DoctorService`, ...) injected into controllers.
  `Features/<Name>` folders are for navigation only: no handlers, pipelines or
  request objects.

**Rejected:** CQRS / MediatR (read and write models do not diverge here).

### D4 — Attribute-routed controllers, not minimal APIs
`ACCEPTED`

**Why:** controllers group endpoints, carry filters and attributes cleanly, and
are what reviewers expect.
**Rejected:** minimal APIs.

### D5 — SOLID applied at service granularity
`ACCEPTED`

- One service per aggregate; constructor injection against interfaces; no
  service locator, no static state.

### D6 — `long` keys; protection through authorization
`ACCEPTED`

- Entities use `long Id`. Sequential ids are not a secret and not relied on as one.
- Protection: authorization on every access, scoped to the caller's clinics;
  ids exposed only where an endpoint needs them; `Appointment` also carries a
  `BookingReference` (short, human-readable, unique, e.g. `A7K2M9`) used in URLs
  and spoken to patients.
- **Precise rule (D57):** clinic in the route and permission missing there: 403.
  Resource addressed by its own id and no clinic-scoped permission in any of its
  clinics: **404 with the entity's not-found key**; some other clinic-scoped
  permission there: 403. A soft-deleted clinic grants nothing. Implemented by
  `IClinicAccess`.

**Rejected:** hiding ids as the main control (a secondary layer only).

### D7 — DTOs at every API boundary
`ACCEPTED`

- No EF entity is accepted or returned by a controller. Separate request and
  response DTOs per endpoint.

**Why:** entities carry navigation properties and internal ids; binding to them
is over-posting.

### D8 — Manual mapping, no AutoMapper
`ACCEPTED`

- Mapping by hand in the service, or `Select` projection in the query.

**Rejected:** AutoMapper (its configuration is longer than the mapping; `Select` gives better SQL).

### D9 — Input validation and business rules
`ACCEPTED`

- FluentValidation at the API boundary through a global MVC **action filter**
  (`ValidationFilter`, D50), not automatic MVC validation (`IEndpointFilter` is
  for minimal APIs only).
- Validators own input checks: required, length, format, range.
- Business invariants (overlap, working hours, state transitions) are enforced in
  Application/Domain and never assumed from DTO validation.

**Why:** invariants must hold for every caller, not only HTTP.

### D10 — Errors: `ProblemDetails` carrying keys, never sentences
`ACCEPTED` (merges the former D10 and D11)

- One exception-handling middleware turns every failure into RFC 7807
  `ProblemDetails`; `title` is an **error key**:
  `{ "title": "error.appointment.slot_taken", "status": 409, "traceId": "..." }`.
- 400 validation (field messages are keys), 409 conflict with existing data,
  422 business-rule violation, 401/403 in the same shape
  (`error.auth.unauthorized`, `error.auth.forbidden`), 500 with a correlation id
  and no internal detail. The front end resolves keys through Transloco.

**Rejected:** English sentences from the API (forces translation in the client, leaks English into the Arabic UI).

### D11 — *(merged into D10)*
`SUPERSEDED`

### D12 — Time: UTC for storage, Cairo for rules and display
`ACCEPTED`

- Instants: `DateTimeOffset` in UTC.
- Working hours: Cairo `TimeOnly` + day-of-week per (doctor, clinic), never
  absolute times (Egypt observes DST).
- The server converts UTC ↔ Cairo (`TimeZoneInfo`, `Africa/Cairo`) only inside
  Application, only to validate rules. Display formatting is the front end's.
- The runtime image must contain tzdata: the standard .NET runtime image, not
  Alpine or chiseled unless tzdata is added.
- Accepted risk: a future appointment shifts by an hour if Egypt changes its DST rules.

**Rejected:** storing local time plus zone for every appointment (cost not justified now).

### D13 — SQL Server in Docker locally, Azure SQL in the cloud
`ACCEPTED`

- Local: SQL Server container through `docker compose`. Cloud: Azure SQL
  Database, Basic tier (revisit before deploy, `release.md`).

### D14 — EF Core Migrations from the first commit
`ACCEPTED`

- Applied at startup in Development only; in production by a pipeline step (D39).

**Rejected:** `EnsureCreated` and generated create scripts (retrofitting migrations later costs far more).

### D15 — One container: API serves the built front end
`ACCEPTED`

- Multi-stage Dockerfile: `node:24-bookworm-slim` runs `npm ci` and
  `npm run build` (with the prebuild checks, so `scripts/` and `public/i18n` are
  copied); the .NET SDK builds the API (its layers copy only .NET projects, so a
  front-end change does not invalidate them); the final stage copies
  `dist/clinic-booking-web/browser` into `/app/wwwroot` and the API serves it
  with a SPA fallback (D51).

**Why:** one image, one deployment, one cost; same origin, so no CORS in production.
**Rejected:** deploying front end and API separately (two deployments, CORS).

### D16 — Dockerfile and compose written on day one
`ACCEPTED`

- `Dockerfile` and `docker-compose.yml` existed before the first screen and must
  keep working.

**Why:** containerisation problems found late are structural; found early they are trivial.

### D17 — Azure Container Apps, not App Service
`ACCEPTED`

- Target: ACR → Container Apps → Azure SQL, secrets in Key Vault via managed identity.

**Why:** exercises the container workflow end to end, scales to zero, current skill.
**Rejected:** App Service.

### D18 — GitHub Actions, not Azure DevOps Pipelines
`ACCEPTED`

**Why:** the repositories are on GitHub, the workflow lives with the code, a public green badge.
**Rejected:** Azure DevOps Pipelines.

### D19 — Secrets: `.env` locally, Key Vault in Azure
`ACCEPTED`

- No secret in `appsettings.json` or the repository, at any point in history.
- `docker compose`: `.env` (git-ignored; `.env.example` with dummy values is
  committed). `dotnet run`: User Secrets. Azure: Key Vault via managed identity.

**Why:** User Secrets do not exist in a container, and compose is the main local path.

### D20 — Two health endpoints
`ACCEPTED`

- `/health/live`: 200 while the process runs, no dependency checked (liveness).
- `/health/ready`: 200 only when the database is reachable (readiness); a custom
  `SELECT 1` check with a 3 s timeout that logs only the exception type (D45).

**Rejected:** one endpoint that checks the database (the platform would restart a healthy container during a brief database outage).

### D21 — Serilog with structured JSON output
`ACCEPTED`

- Console sink, JSON, a correlation id per request, never patient PII (D38).
  Details in D45.

**Why:** Log Analytics can query fields instead of grepping text.

---

## Front end

### D22 — Angular + TypeScript
`ACCEPTED`

- Angular, TypeScript strict, the CLI's default test runner.
- At creation (Oct 2026): Angular and CLI **22.2.1**; Node 24 for the project and
  the image (`engines` `^24.15.0`); **TypeScript 6.0.x** (7.x is not supported by
  Angular 22); **Vitest 5 with jsdom**; **zoneless** (no zone.js; state in Signals).

**Why:** the most used enterprise front-end framework in the .NET job market.
**Rejected:** Blazor WebAssembly (cheaper and shares DTOs, but Angular is the more marketable skill; D24 recovers most of the type sharing).

### D23 — TanStack Query for server state
`SUPERSEDED` by D33 (written for React; does not apply to Angular).

### D24 — TypeScript types generated from OpenAPI, committed
`ACCEPTED`

- `openapi-typescript` generates `schema.d.ts`; `openapi.json` and `schema.d.ts`
  live in `src/clinic-booking-web/src/api/`, are committed and never hand-edited.
- `openapi.json` is generated from the API inside the test host:
  `OpenApiDocumentTests` compares it with the committed file (line endings
  ignored) and fails with the regeneration command;
  `UPDATE_OPENAPI=1 dotnet test --filter OpenApiDocumentTests` rewrites it (LF).
- `npm run gen:api` runs that test (needs the .NET SDK), then `openapi-typescript`.
  `npm run check:api` regenerates `schema.d.ts` in memory and fails on any
  difference (Node only, for CI). Output is LF and deterministic. `schema.d.ts`
  is excluded from lint.
- `package.json` carries an npm `overrides` entry so `openapi-typescript` uses
  TypeScript 6; remove it when the package supports TypeScript 6.

**Why:** the Docker build compiles Angular before the API exists.
**Rejected:** generating `openapi.json` at build time (it starts the app, so every build, including Docker's, would need a valid JWT key).

### D25 — Tailwind alone, logical properties only
`ACCEPTED`

- Use `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`,
  `rounded-s-*`, `rounded-e-*`, `border-s`, `border-e`. Never `ml-`, `mr-`, `pl-`,
  `pr-`, `left-`, `right-`, `text-left`, `text-right`, `rounded-l-*`, `rounded-r-*`.
- `scripts/check-logical-properties.mjs` (no dependencies) catches physical
  utilities, also behind variants and with arbitrary values, physical corner and
  scroll utilities and physical CSS properties; it runs in `npm run lint` and
  `prebuild`. A line may carry `logical-ok` with a reason.
- Directional icons are mirrored with `rtl:-scale-x-100` (a review rule: no
  linter sees an icon's direction).

**Rejected:** Angular Material, PrimeNG, any component library (RTL must stay under our control).

### D26 — Bilingual UI with Transloco from the first component
`ACCEPTED`

- `@jsverse/transloco`, runtime switching, **Arabic default**. `LanguageService`
  holds the language as a signal, saved in `localStorage` (`clinicbooking.lang`;
  anything but `ar`/`en` falls back to Arabic; a failing storage never crashes)
  and mirrors it to `<html lang dir>` and Transloco.
- Files: `public/i18n/{ar,en}.json` (served as `/i18n/<lang>.json`); a scope in
  `public/i18n/<scope>/{ar,en}.json`, loaded with `provideTranslocoScope`, keys
  `<scope>.<key>`.
- Before first paint: `index.html` ships `lang="ar" dir="rtl"` and a tiny inline
  script that corrects both from the saved choice; an app initializer loads the
  language file before the first render. No fallback language.
- `npm run check:i18n` (in `prebuild`) fails on: a folder missing `ar.json` or
  `en.json`, differing key sets or `{{placeholders}}`, an empty or non-string
  value, a used key that does not exist, literal text in a template (also literal
  `title`/`alt`/`placeholder`/`aria-label` and interpolated literals), an inline
  `template`. A runtime key needs `i18n-keys: a.b, c.d` on its line. Back-end
  `error.*` keys are checked too (D52). Not detected: literal strings in `.ts`
  code. Unused keys are warnings.

**Rejected:** Angular built-in i18n (build-time: one build per language).

### D27 — Latin numerals and Gregorian dates in both languages
`ACCEPTED`

- The `intl` pipe (`{{ v | intl: 'date' }}`; kinds `date`, `time`, `datetime`,
  `number`, `percent`; optional `Intl` options) over `formatIntl`. Locales
  `ar-EG-u-nu-latn-ca-gregory` and `en-GB-u-nu-latn-ca-gregory` (day first,
  24-hour). Instants shown in `Africa/Cairo`; a date-only string is a calendar
  day shown as such (`date` kind only); `null` or invalid input renders `''`.
  The pipe is impure (follows the language).

**Why:** Egyptian clinical practice uses Latin digits.
**Rejected:** Angular `DatePipe` (follows `LOCALE_ID`); plain `ar-EG` (Arabic-Indic digits).

### D28 — Language of code vs. language of interface
`ACCEPTED`

- Code, schema, commit messages and documentation in English; only the UI is
  bilingual. Patient names and free text are stored as entered.

### D33 — Front-end state: Signals + services, no state library
`ACCEPTED`

- Server data through injectable services over `HttpClient` (`httpResource` /
  `rxResource` where they fit); local and derived state in Signals.

**Rejected:** NgRx, TanStack Query, any state library (nearly all state is server state).

---

## Security and data

### D29 — JWT authentication and refresh tokens
`ACCEPTED` (specifics: D48)

- JWT bearer; several users in ASP.NET Core Identity, framework-hashed passwords.
- Short-lived access tokens. Refresh tokens rotate on every use, are invalidated
  on logout or revocation; reuse of a rotated token revokes the token family; a
  short grace window tolerates concurrent refreshes.
- The refresh token lives in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie,
  never in `localStorage`. Login has lockout and rate limiting.
- Authentication establishes identity; authorization (D34) controls access.

**Why:** a realistic flow without an external provider, replaceable later without
touching authorization.
**Rejected (for now):** an external identity provider.

### D34 — Fine-grained, clinic-scoped permissions
`ACCEPTED`

- Claim-based, fine-grained names (`patients.create`, `doctors.manage`, ...).
- **Clinic-scoped** grants are stored per (user, clinic, permission) in
  `UserClinicPermissions` (D57), not in the JWT. The first is `doctors.manage`.
- **Global** permissions: `users.manage`, `specialties.manage`, `clinics.manage`
  (a clinic list cannot be scoped to a clinic that does not exist yet, D55) and
  all `patients.*` (patients are shared, D44). Stored as Identity user claims of
  type `permission` (D48). Every check reads the database.
- One policy and handler per permission; the handler resolves the clinic through
  an `IClinicResolver` (default: route value `clinicId`); a resource addressed by
  its own id is checked by `IClinicAccess` in the service (D57).
- Permission names are constants in one place in Domain.

**Why:** a doctor works in several clinics; a receptionist at one must not act on another.
**Rejected:** coarse roles (cannot express per-clinic access); permissions in the JWT (token size, delayed revocation).

### D35 — Soft delete
`ACCEPTED`

- Only **Specialties, Clinics, Doctors, Patients**: `IsDeleted`, `DeletedAt`,
  `DeletedBy`, hidden by a global EF query filter. Their unique indexes are
  filtered `WHERE IsDeleted = 0`, so a deleted record does not block re-creation.
- Appointments are never deleted (cancelled by status). Join tables,
  slot-duration history and refresh tokens are hard-deleted. Identity tables
  follow Identity's rules.
- Tiers in Domain: `BaseEntity` (`long Id`) → `AuditableEntity` (`IAuditable`,
  D36) → `SoftDeletableEntity` (`ISoftDeletable`).
- Deleting a doctor with upcoming appointments needs explicit UI confirmation
  that they will be cancelled; the cancellations and the delete run in one
  transaction.

### D36 — Auditing fields on the base entity
`ACCEPTED`

- `CreatedAt`, `CreatedBy`, `UpdatedAt`, `UpdatedBy`, set by a `SaveChanges`
  interceptor (D46). The full audit trail (before/after) is Phase 2.

### D37 — Bilingual data and Arabic search
`ACCEPTED` (mechanism: D49)

- Reference data stores `NameAr` and `NameEn`. Arabic search folds أ/إ/ا, ة/ه
  and ى/ي through normalised columns computed in code.

**Rejected:** a collation (none folds these letters, D46).

### D38 — Patient data
`ACCEPTED`

- A patient stores a name and a phone only; any further field needs a new
  decision. Phone in E.164. No national ID. No patient PII in logs.
- Egypt's Personal Data Protection Law (Law 151 of 2020) is reviewed before
  Phase 4, or earlier if anything beyond contact details is stored.

### D39 — Migrations in production
`ACCEPTED`

- CI builds an EF migrations bundle and runs it as a Container Apps Job before
  the new revision receives traffic. Never by hand.

### D40 — CI to Azure without stored secrets
`ACCEPTED`

- GitHub Actions authenticates with OIDC federated credentials. The app reaches
  Azure SQL with Managed Identity / Entra where possible (no password in a
  connection string).

**Rejected:** a stored service-principal secret.

---

## Appointments and clinical model

### D30 — Integration tests with Testcontainers; no unit tests for CRUD
`ACCEPTED`

- Tests run against a real SQL Server (Testcontainers) through
  `WebApplicationFactory`. Unit tests only for logic with real branching
  (overlap, working hours, booking reference).

**Rejected:** unit tests that mock a `DbContext` (they test the mock).

### D31 — Appointment concurrency and double-booking protection
`ACCEPTED` (mechanism: D43)

- Booking and rescheduling run in an explicit transaction, guarded by a
  database-enforced unique index (D43). A conflict is a 409 `ProblemDetails`
  with a key. If an EF retry strategy is enabled, the whole transaction runs
  inside it.
- Integration tests: concurrent attempts for the same doctor and time produce at
  most one appointment.

**Rejected:** an application-only availability check (two requests both see the slot free).

### D32 — Multi-clinic model
`ACCEPTED`

- A doctor may work in several clinics (`DoctorClinic`). Working hours belong to
  a (doctor, clinic) pair and may hold several periods per day.
- No overlap applies to the doctor **across all clinics**; a doctor's periods in
  different clinics must not overlap on the same day (validated on save).
- Slot duration belongs to the doctor (D43).

### D41 — Booking rules
`ACCEPTED` (implemented by D66)

- Status machine: `Booked → Completed | Cancelled | NoShow`. Cancelled frees the
  slot; completed does not.
- No booking in the past.
- A patient's overlapping appointment (even with another doctor) is a
  **warning** the user confirms: not blocked, not enforced by the database.
- Doctor breaks and leave days are modelled so working hours can exclude them.
- Booking references are unique and collision-checked on insert. Slots: D43.

### D43 — Fixed slots per doctor
`ACCEPTED` (implemented by D66)

- One slot duration per doctor, in every clinic, stored as history rows
  `(DoctorId, SlotMinutes, EffectiveFrom)` (`EffectiveFrom` is a Cairo date).
- A new duration takes effect only on a date **after the doctor's last active
  appointment**; existing appointments are never touched.
- The grid is anchored on the working-hour period start: an appointment starts at
  `period start + n × duration` and ends inside the period (validated in
  Application). One appointment occupies **exactly one slot**; longer procedures
  need a new decision.
- A working-hours change that would leave an active future appointment outside
  its period or off the grid is rejected.
- **Database guard:** unique filtered index `(DoctorId, StartUtc) WHERE Status <>
  Cancelled`, per doctor (so also across clinics). Its violation is 409
  `error.appointment.slot_taken` (the `ConflictKey` mechanism, D50).

**Why:** one duration and one slot per appointment make a plain unique index a
complete overlap guard, with no locks.
**Rejected:** a per-clinic duration (one doctor on different grids, which the index cannot reconcile).

### D44 — Patients are shared across clinics
`ACCEPTED`

- A patient belongs to no clinic. Name and phone only (D38). `patients.*` are
  global; `patients.read` returns name and phone.
- On create and edit, a matching phone shows a **duplicate warning** with the
  matched name and phone; the user may continue. No unique constraint on phone
  (family members share numbers).
- Revisit when Phase 4 adds medical records: their visibility will probably be
  clinic-scoped.

**Rejected:** patients per clinic (duplicates of the same person); a separate "read all" permission (staff seeing different data is confusing).

---

## Repository, build and CI

### D42 — Documentation location and AI entry point
`SUPERSEDED` by D60.

### D45 — Build, logging and runtime conventions
`ACCEPTED`

- `TreatWarningsAsErrors` on; implicit usings off (`GlobalUsings.cs` only);
  xunit v2. Migrations are excluded from analyzer rules in `.editorconfig`;
  NU190x audit warnings are not fatal.
- Serilog: compact JSON (`RenderedCompactJsonFormatter`) to the console,
  configured in code. Correlation id: an incoming `X-Correlation-Id` is accepted
  only if it matches `[A-Za-z0-9_-]{1,64}`, otherwise a GUID; returned in the
  response header. Request logs: method, path, status, elapsed time only;
  `/health` at Debug.
- `ProblemDetails` carries `traceId` and `correlationId`. Framework keys:
  `error.http.<status>`, `error.validation.failed`, `error.validation.invalid`,
  `error.unexpected`, `error.health.not_ready`.
- Domain exceptions, each with a key: `InvalidRequestException` (400),
  `NotFoundException` (404), `ConflictException` (409),
  `BusinessRuleException` (422); D48 adds `Unauthorized` (401), `Forbidden`
  (403), `AccountLocked` (423).
- Exception messages never contain patient data; `EnableSensitiveDataLogging` stays off.
- Local SQL Server image pinned (`2022-CU27-ubuntu-22.04`), published on
  127.0.0.1 only. `TrustServerCertificate=True` is for the local container only.
  Runtime image: standard Debian (tzdata, D12).

### D46 — Persistence choices
`ACCEPTED`

- Collation: the server default (`SQL_Latin1_General_CP1_CI_AS`, also Azure
  SQL's). Arabic text is `nvarchar`, never `varchar`. No collation folds the
  Arabic letters (checked: `Arabic_CI_AI`, `Arabic_100_CI_AI`, `Arabic_CI_AS`), so
  folding is D49's normalised columns.
- Soft delete: a named EF query filter `"SoftDelete"` on every `ISoftDeletable`.
- `AuditSaveChangesInterceptor` (`TimeProvider`, `IUser`): create sets
  `Created*` (`UpdatedAt` stays null); update sets `Updated*`, never `Created*`;
  `Remove()` of a soft-deletable entity becomes an update setting `IsDeleted`,
  `DeletedAt`, `DeletedBy` and `Updated*`. Soft delete does not cascade; services do that.
- **`ExecuteUpdate` / `ExecuteDelete` are banned** in `src/` (they bypass the
  interceptor); a test scans the sources.
- `IUser` (Application) exposes `long? Id` (null = system or anonymous); Api
  implements it from the JWT. `*By` columns are nullable `bigint`.
- Migrations run at startup in Development only. `docker-compose.yml` is
  production-shaped; `docker-compose.override.yml` (loaded only by local
  `docker compose up`) sets Development. Database tests run in Development.
- No `EnableRetryOnFailure` yet: reconsider before deploy, with D31's wrapper.
- `dotnet-ef` pinned in `.config/dotnet-tools.json` (10.0.x);
  `Microsoft.EntityFrameworkCore.Design` lives in Api.
- Tests: one SQL Server container per run, a fresh database per test class,
  `TimeProvider` and `IUser` replaced. `dotnet test` needs Docker running.
- EF SQL command logging at Warning; migration messages at Information.

### D47 — CI conventions
`ACCEPTED`

- `global.json` pins the SDK (≥ 10.0.100, `rollForward: latestFeature`), used by
  CI and the Dockerfile.
- Every action pinned to a full commit SHA with a version comment; only
  `actions/*`, no `docker/*`; runner `ubuntu-24.04`; checkout with
  `persist-credentials: false`. CI relies on `Directory.Build.props` for warnings
  as errors (no `-warnaserror`).
- Three parallel jobs `test`, `web`, `image`; a later push job `needs` all three.
  `test` uploads a TRX artifact (7 days); no test-logger package.
- `web` steps in order: Node-version guard, `setup-node`, `npm ci`,
  `npm run lint`, `npm test`, `npm run check:i18n`, `npm run check:api`,
  `npm run build`. After a failure the later steps still run (only if `npm ci`
  succeeded); a failing `check:api` adds an annotation to run `npm run gen:api`.
- One Node major: `actions/setup-node` v7.0.0
  (`820762786026740c76f36085b0efc47a31fe5020`, the runner ships Node 22);
  `src/clinic-booking-web/.nvmrc` = `24`; `.npmrc` `engine-strict=true`;
  `.github/scripts/check-node-version.sh` fails when `.nvmrc`, the Dockerfile's
  `FROM node:<major>` and `engines` differ or cannot be parsed.
- No npm, NuGet or Docker-layer caching until a run exceeds about 5 minutes.
- Concurrency: workflow + ref, `cancel-in-progress: true`; revisit with a deploy job.
- Every job has `timeout-minutes`: `test` 20, `web` 15, `image` 20, so a stalled run
  fails fast instead of running for GitHub's 6-hour default. A later push or deploy
  job gets its own.
- The SQL Server image tag is in both `docker-compose.yml` and the Testcontainers
  fixture: keep them in sync.

**Rejected:** `docker/*` actions; `ubuntu-latest`; early caching.

### D48 — Authentication and authorization specifics
`ACCEPTED` (refines D29 and D34)

- **Layers.** `AuthService` (Application): login, rotation, reuse detection,
  logout; depends on `IAppDbContext`, `TimeProvider`, and on `IIdentityService`
  (wraps `UserManager`), `IAccessTokenService`, `IPermissionChecker`
  (Infrastructure).
- **Identity.** `ApplicationUser : IdentityUser<long>` (Infrastructure), audited,
  not soft-deletable. `AppDbContext` is an `IdentityUserContext`: users and
  claims, **no role tables**. Failed-login bookkeeping updates `UpdatedAt`
  (accepted until the Phase 2 trail).
- **Access token.** HS256, 15 minutes, claims `sub` and `jti` only (+ iat/nbf/exp).
  `Jwt:SigningKey` (compose: `JWT_SIGNING_KEY`), ≥ 32 bytes; the host **fails at
  startup** if it is missing or short, in every environment (tests supply a
  throwaway key). Clock skew 30 s. Inbound claim mapping off; `CurrentUser` reads
  `sub`. Lifetime checked against `TimeProvider` by a custom `LifetimeValidator`;
  `DateTime` only at the IdentityModel boundary.
- **Refresh token.** 32 random bytes, stored as SHA-256 only. 7 days sliding, a
  30-day absolute cap per family. Every use consumes it and issues a new one. A
  consumed token presented again **within 10 s** (`Auth:ReuseGraceSeconds`): 401,
  nothing revoked; **after** that: the whole family is revoked. A rowversion makes
  simultaneous rotations fail cleanly. On refresh the user must exist, be active
  and not locked out, or the family is revoked (D58). Logout revokes the family,
  idempotent. A user's long-expired rows are removed at that user's login (no
  purge job until Phase 5).
- **Cookie.** `refresh_token`, `HttpOnly`, `Secure` (always, also on
  `http://localhost`), `SameSite=Strict`, `Path=/api/auth`, no Domain. Refresh and
  logout are POST-only and reject an `Origin` that is neither this host (compared
  without scheme) nor in `Auth:AllowedOrigins`.
- **Lockout and rate limits.** 5 failures lock the account for 15 minutes. The
  lockout is checked **before** the password; an unknown user is checked against
  a dummy hash. Per client address, fixed one-minute window: 10 logins, 30
  refreshes (`RateLimiting`).
- **Password policy** (defined once, in the Identity options): ≥ 12 characters,
  upper-case, lower-case, digit, ≥ 4 distinct characters; no breached-password check.
- **Error keys.** 401 `error.auth.invalid_credentials` (wrong password and
  unknown user alike); 423 `error.auth.locked_out` + `Retry-After` (reveals that a
  locked account exists: accepted); 429 `error.auth.rate_limited` + `Retry-After`;
  401 `error.auth.invalid_refresh_token` (cookie cleared); 401
  `error.auth.unauthorized`; 403 `error.auth.forbidden` (missing permission or
  foreign origin).
- **Permissions.** `Domain/Permissions/Permissions.cs` with `Global`,
  `ClinicScoped` (D57) and `All`; one policy per permission, named after it;
  global grants are claims `permission`, read from the database on every check,
  so revocation is immediate. A disabled user fails every check.
- **Seeding.** `Seed:AdminUserName` / `Seed:AdminPassword` (compose:
  `SEED_ADMIN_USERNAME` / `SEED_ADMIN_PASSWORD`), at startup in every environment
  when both are set. With no user: create it with every global permission. With
  users: **top up** that user with the `Permissions.Global` it lacks, each **at
  most once** (marker claim `seeded_permission`, D57), so a removed permission
  stays removed. Never creates another user, touches a password or removes a
  permission; logs a count only. The seed variables are removed after the first
  deploy (`release.md`); then new global permissions go through user management.
- **Endpoints.** `POST /api/auth/login`, `/refresh`, `/logout`,
  `/change-password` (D58); `GET /api/auth/me` (id, user name, permissions,
  `mustChangePassword`, `clinicPermissions`).
- **Front end:** refresh is single-flight.

**Rejected:** `SignInManager` (cookie-oriented); role tables; the `__Host-` cookie prefix (needs `Path=/`).

### D49 — Arabic-aware search and uniqueness of names
`ACCEPTED` (completes D37; its patient-search note superseded by D63)

- `SearchText.Normalize` (Domain) is the only normalisation, applied to stored
  values and to search terms. Stored in plain `nvarchar(100)` columns next to the
  display text (`NameArNormalized`, `NameEnNormalized`).
- Pipeline: NFKC; remove Arabic diacritics (U+064B–U+065F, U+0670), tatweel and
  invisible format characters (ZWJ, ZWNJ, LRM, RLM, BOM); fold `أ إ آ ٱ → ا`,
  `ة → ه`, `ى → ي`; fold Arabic-Indic and Persian digits to `0-9`; lower-case;
  collapse whitespace; trim. `ؤ` and `ئ` are **not** folded. English goes through
  the same function (no accent folding).
- Display names and normalised copies have private setters and are set together
  by `SetNames`. Display names are stored as entered (trimmed).
- Search: one `search` parameter; the normalised query is split on spaces and
  **every word** must `Contains`-match one of the two normalised columns
  (wildcards literal). A leading wildcard is fine for reference data. ~~Patients
  need a prefix or full-text approach~~: **superseded by D63** (a phone or name
  search, the name search a scan accepted for Phase 1).
- Uniqueness over the **normalised** text, per language, among live rows, for
  **reference data only** (Specialties, Clinics). Patients get a normalised
  column for search and **no unique constraint on names**.
- Arabic sort order is the normalised text.

**Rejected:** a SQL computed column (duplicates the logic; stored value and query can drift).

### D50 — Specialties API and the pattern for later entities
`ACCEPTED`

Specialties is the reference implementation; Clinics, Doctors and Patients copy it
(`docs/guides/backend-entity.md`).

- **Endpoints** `/api/specialties`: `GET` list, `GET {id}`, `POST` (201 +
  `Location`), `PUT {id}`, `DELETE {id}` (204). Query `Search`, `Page` (1),
  `PageSize` (20, max 100), `SortBy` (`nameEn` default, `nameAr`, `createdAt`),
  `SortDirection` (`asc` default); bound case-insensitively, PascalCase in the
  OpenAPI document. Response `{ items, page, pageSize, totalCount }`; ties broken
  by `Id` (descending for newest-first). Responses carry id, both names,
  `createdAt`, `updatedAt`, `rowVersion`; never normalised columns or audit user ids.
- **Permissions.** Any signed-in user reads; `specialties.manage` writes.
- **Secure by default.** A fallback policy requires an authenticated user for any
  endpoint without authorization metadata **and for unmatched requests** (an
  anonymous unknown route is 401, not 404). Anonymous on purpose:
  `[AllowAnonymous]` on login, refresh, logout; `.AllowAnonymous()` on health and
  OpenAPI; static files and the SPA fallback (D51). A test proves an action
  without attributes returns 401.
- **Validation.** One validator per request DTO and per query object in
  `Application/Validators` (assembly scanning). `ValidationFilter` returns 400
  `error.validation.failed` with camelCase field names and key messages; a message
  that is not an `error.` key becomes `error.validation.invalid`. A reflection
  test fails if a production action's request DTO has no validator.
- **Concurrency.** `RowVersion` on every auditable entity. `PUT` sends it back; a
  stale one is 409 `error.concurrency.conflict` (checked in the service and by
  EF). `DELETE` needs none.
- **Duplicates.** The service pre-checks for a friendly 409
  (`error.specialty.name_ar_taken` / `name_en_taken`, Arabic first); the unique
  indexes are the real guard. A unique violation becomes a 409 **only** for an
  index carrying the `ClinicBooking:ConflictKey` annotation (its value is the key),
  matched by the ASCII index name in the SQL error; others are rethrown.
- **Error keys.** `error.specialty.name_ar_required|too_long|invalid` (and
  `name_en_*`), `error.specialty.not_found`, `error.paging.page_invalid`,
  `error.paging.page_size_invalid`, `error.sort.invalid`, `error.search.too_long`,
  `error.concurrency.row_version_required|invalid`, `error.concurrency.conflict`;
  login: `error.auth.user_name_required`, `error.auth.password_required`,
  `error.auth.field_too_long`.
- **Delete** is a soft delete through `Remove()`; a second delete is 404; the name
  can be re-created. When a Doctor uses a Specialty, delete returns 409
  `error.specialty.in_use` (no cascade; soft-deleted doctors keep the reference).
- **Queries** project with `Select` from one hand-written expression
  (`SpecialtyMapping`); updates and deletes load the entity.
- **OpenAPI.** `Microsoft.AspNetCore.OpenApi`; `/openapi/v1.json` only when
  `OpenApi:Enabled=true` (Development, tests); a transformer removes `servers` and
  non-JSON media types. Every action documents its success response with
  `[ProducesResponseType]` (D52). **Never `[Produces]`** on a controller (it
  overrides `application/problem+json`).

### D51 — Front-end foundation and hosting
`ACCEPTED` (implements D15, D22, D24–D27; agreed packages extended by D65)

- Workspace `src/clinic-booking-web`: prefix `cb`, standalone, `strict` and
  `strictTemplates`, OnPush, no `any`, `inject()`, Signals, `templateUrl` only,
  no zone.js; CLI file naming (`app.ts`, no `.component` suffix).
- **Agreed packages** beyond the CLI's (rule 8): `tailwindcss`,
  `@tailwindcss/postcss`, `postcss` (Tailwind 4 through `.postcssrc.json`),
  `@jsverse/transloco`, `openapi-typescript`, `eslint`, `typescript-eslint`,
  `angular-eslint`, and `bootstrap-icons` (D65: self-hosted SVG, only the icons used ship).
  Check scripts and `gen:api` are plain Node, tested with
  `node --test`. `package-lock.json` committed; `npm ci` in the image.
- **Scripts:** `build` (`prebuild` runs `check:logical` and `check:i18n`), `lint`
  (angular-eslint then `check:logical`, plus `check:permissions`, D52), `test`
  (`ng test --no-watch`, then the Node script tests), `check:i18n`,
  `check:logical`, `check:permissions`, `gen:api`, `check:api`.
- **Hosting.** `UseStaticFiles` runs before logging, correlation and
  authorization; the SPA fallback endpoints are `AllowAnonymous`. The catch-all
  excludes a first segment of exactly `api`, `health` or `openapi` and any path
  with a file extension; `/` has its own fallback. Excluded paths answer
  ProblemDetails 401/404, never `index.html`. Cache: `index.html` and `/i18n/*`
  `no-cache`; fingerprinted `*.js`/`*.css` `public,max-age=31536000,immutable`.

**Rejected:** `MapStaticAssets` (knows only files present at publish; the bundle is copied in afterwards).

### D52 — Front-end authentication
`ACCEPTED` (implements D29 and D48 on the client; refined by D59)

- **Session.** `SessionService` keeps the access token in a private field, never
  in `localStorage` or `sessionStorage` (tested). State `unknown` →
  `authenticated` | `anonymous`, plus the user from `/me`.
- **Startup.** An app initializer calls refresh then `/me` before the first render;
  it never rejects and gives up after 10 s; 401, 429, 5xx, network failure or
  timeout mean anonymous at once, no retry. `index.html` shows a text-free spinner.
  Known edge (accepted): two tabs opened at the same moment; the loser shows login.
- **Interceptor.** `Authorization` only on same-origin `/api/` requests, never on
  login, refresh or logout. On a 401 `error.auth.unauthorized`: one shared
  refresh, one retry; a request carrying an older token retries with the current
  one without refreshing; a second rejection ends the session. A 403 or another
  401 passes through. Refresh is **reactive only**.
- **Grace window.** During an active session a refresh that gets 401
  `invalid_refresh_token` is retried **once** after 1 s + 0–500 ms jitter, inside
  the single flight. A second 401 ends the session:
  `/login?returnUrl=<current>` with a one-time "session expired" notice. 429, 5xx
  and network failures are transient: no logout, no retry.
- **returnUrl.** `safeReturnUrl`: a single leading `/`, no backslash or control
  characters, not `/login`, ≤ 2048 characters, the same after one decode;
  otherwise `/`. Router only, never `window.location`.
- **Routes.** `/login` (guest guard), `/forbidden`, `/` (auth guard), a catch-all
  running the auth guard first. `permissionGuard(name)` sends a user without the
  permission to `/forbidden`.
- **Permissions.** `permissions.ts` names what the UI asks about;
  `npm run check:permissions` (part of `lint`) fails when a name is not in
  `Permissions.cs`. `*cbCan` and `can()` are UX only.
- **API client and errors.** One method per endpoint; `src/api/types.ts` derives
  types from `schema.d.ts`. `parseApiError` is the only reader of ProblemDetails:
  `{kind, status, key, fieldErrors, correlationId, retryAfterSeconds}`; a title
  that is not a well-formed `error.…` key becomes `error.unexpected`; status 0 is
  `error.network`. `ErrorMessageService.keyFor` falls back to `error.unexpected`.
  The correlation id is shown only for unexplained failures.
- **Login form.** Signal Forms; required, ≤ 256; same message for unknown user and
  wrong password; 423/429 show "about N min" from `Retry-After`; the password is
  cleared after a failure.
- **Dev proxy.** `proxy.conf.json` forwards `/api` to `http://localhost:8080`
  (`changeOrigin: false`); the Origin check passes without back-end changes.
- **Back-end `error.*` keys.** `scripts/backend-error-keys.mjs` reads the C# under
  `src/ClinicBooking.*` (not tests, bin, obj, Migrations), skipping comments;
  `check:i18n` fails when a key lacks a translation. A prefix literal `"error."`
  must be declared in `scripts/backend-error-keys.json` (today `error.http.*`
  from `ProblemDetailsEnricher`, and `ValidationFilter`); undeclared or stale
  declarations fail. Without sources it warns; with `CI` set it fails.
- **OpenAPI guard.** The document is generated from a host without test
  controllers (`PlainApiFactory`); tests fail if an operation lacks a success
  schema (204 excepted), a test path appears, or the auth schemas are missing.

**Rejected:** proactive (timer) refresh (throttled timers, clock drift, multi-tab collisions); a stored "was signed in" hint (can drift); the token in browser storage.

### D53 — Front-end feature pattern (Specialties screens)
`ACCEPTED` (implements D50 on the client; the reference for every entity screen; refined by D64)

- **Layout:** `src/api/<entity>-api.ts`; `src/app/shared/ui/` (`confirm-dialog`,
  `pager`, no strings of their own); `src/app/features/<entity>/` with
  `<entity>.routes.ts`, `<entity>.scope.ts`, `list/` (+ `list-query.ts`), `form/`,
  `<entity>-session.ts`; strings in `public/i18n/<entity>/{ar,en}.json`.
- **Translations.** Screen strings in the scope; **the entity's `error.*` keys in
  the root files** (the back-end key check reads them). A resolver preloads the
  scope before render.
- **List: the URL is the state** (`?q=&page=&size=&sort=&dir=`, defaults omitted).
  `parseListState` clamps invalid values to defaults; `toQueryParams`;
  `toApiQuery` always explicit. Defaults in one constant: Arabic name ascending,
  page 1, 20 per page; sizes 10, 20, 50. `rxResource` cancels stale requests; the
  previous result stays (`aria-busy`); Retry calls `reload()`. Search: 300 ms
  debounce into a `replaceUrl` navigation, Enter at once, IME ignored, sent trimmed,
  blank omitted, `maxlength` 100; any change returns to page 1. A page past the end
  steps back. The client sends PascalCase query names; allowed sort values are
  mirrored in `list-query.ts`.
- **List layout:** a real `<table>` (caption, `th scope`, `aria-sort`) from md up,
  cards below, sharing the action template; one sort control; the UI-language
  name first; every name in a `<bdi>` with its `lang`/`dir`; interpolation only
  (stored HTML shows as text). Pager is text-only. Dates through `intl`.
- **Create and edit:** separate pages; Signal Forms mirroring the API (trimmed,
  required, ≤ 100) with its keys; each field with its own `lang`/`dir`. After
  save: back to the remembered list query, a one-time `role="status"` message,
  focus on the heading (every feature page focuses its `h2` on entry).
- **Server errors:** a 400's field keys and the name-taken 409s go on their field
  from `submit()`; anything else is a form-level `aria-live` message; 404 on save
  shows "not found".
- **Conflict (409 `error.concurrency.conflict`):** keep the input, a focused
  `role=alert` banner, **Save disabled until Reload**; Reload loads the latest
  values and `rowVersion` and lists the user's earlier entries in a dismissible
  panel; 404 on reload says the record is gone.
- **Delete:** `confirm-dialog` on native `<dialog>` (`showModal()`), focus on
  Cancel, both names shown, Esc ignored while pending; success reloads, shows a
  status message, focuses the heading; 404 = already deleted; other errors stay in
  the dialog, translated.
- **Shell:** a header link (`routerLinkActive`, `aria-current`).
- Known minor point: a lazy chunk is fetched before its guard runs for a
  signed-out deep link (nothing sensitive; `canMatch` would avoid it).

- **Refined by D64:** the one-time `role="status"` messages after save and delete are toasts; the
  default page size is 10 (sizes unchanged); the table sorts from its headers (the cards keep the one sort
  control); the page-size select moves into the pager.
**Rejected:** a modal for create and edit (deep links, back button, focus, phones and RTL are simpler with pages).

### D54 — Azure deployment is postponed until the build is complete
`ACCEPTED` (replaces the old "no feature before Azure" rule; D16 and D17 stay as the target)

- Decided 4 Oct 2026 by the owner: deploy to Azure only when the build is
  complete; the owner declares that point.
- Meanwhile: CI green on every push to `main` and every PR, and green before the
  next step; every commit builds; `Dockerfile` and compose keep working; no
  secret in the repository; every postponed item stays on the checklist in
  `docs/release.md`.
- Phases 1 to 5 remain the scope, in order; Appointments (Phase 2) do not start
  before Phase 1 is complete. Not released until the checklist is done.
- O1 and O2 are deferred with the deployment and block no feature.

**Why:** a new Azure free account's credit lasts 30 days; spending it before there
is anything to deploy wastes it.
**Accepted risk:** Azure-only problems (ingress, identity, Key Vault, Azure SQL,
migrations) are found late.

### D55 — Clinics back end
`ACCEPTED` (follows D50; refines D34, D38, D48)

- Copies Specialties (soft delete, audit, `RowVersion`, normalised unique names,
  `Select`, validators, error keys).
- **Fields:** `NameAr`, `NameEn` (as Specialty); `Address` optional, trimmed,
  ≤ 300, `nvarchar(300)`, blank stored as null; `Phone` optional, `nvarchar(16)`.
  Unique filtered indexes `UX_Clinics_NameArNormalized` /
  `UX_Clinics_NameEnNormalized` with conflict keys. No index on phone.
- **Endpoints** `/api/clinics`, the Specialties shape; responses add `address`
  and `phone`. **`PUT` is a full replace:** an omitted or blank address or phone
  is cleared.
- **Search** matches both names only.
- **Permission:** global `clinics.manage` for create, edit, delete. Any signed-in
  user reads.
- **Error keys:** `error.clinic.name_ar_required|too_long|invalid|taken` (and
  `name_en_*`), `error.clinic.not_found`, `error.clinic.address_too_long`,
  `error.clinic.phone_invalid`. `error.clinic.in_use` arrives with Doctors.
- **`PhoneNumber`** (Domain/ValueObjects, no package; reused by Patients). Stored
  as E.164. Ignores spaces, hyphens, dots, parentheses, bidi and invisible format
  characters; folds Arabic-Indic and Persian digits. Accepts the international form
  (`+…` or `00…`, 8–15 digits, first digit not 0) and Egyptian national numbers
  with one leading 0 (mobile `01[0125]` + 8 digits; landline `0[2-9]` + 7 or 8
  digits), stored as `+20…`. Rejects anything else, a number with neither `+` nor
  a leading 0, and raw input over 32 characters. Blank = absent. One key:
  `error.clinic.phone_invalid`.
- **A value that slips past a validator is a 400, never a 500:**
  `Clinic.SetContact` and `PhoneNumber.Normalize` throw `InvalidRequestException`
  with the key. Every later entity follows this.
- **Seeder top-up:** see D48 (each global permission at most once, D57).
- Name rules are copied (`ClinicRules`), not shared with Specialties; a shared
  helper comes at the third copy.

**Rejected:** a unique index on phone (clinics may share a switchboard); searching address or phone (not normalised, surprising matches; moved to Later).

### D56 — Clinics screens (front end)
`ACCEPTED` (follows D53; implements D55 on the client)

- Copies the Specialties screens: `/clinics`, `/clinics/new`, `/clinics/:id/edit`,
  scope `clinics`; `permissionGuard(Permissions.ClinicsManage)` on the forms; a
  "Clinics" header link.
- **Copied, not shared.** `list-query.ts`, the session service and the list and
  form components are copies. **At the third entity (Doctors or Patients), decide
  what to extract** (list state, session service, scope resolver, form error
  mapping) from what the three copies share. Until then a fix in one copy is made
  in the others.
- **Phone display** (`formatPhone` and the `phone` pipe, `core/format`): pure,
  never throws; non-strings and blanks give `''`; never changes the stored value.
  After `+20`: mobile `1[0125]` + 8 → `010 1234 5678`; landline 9 digits starting
  2 or 3 → `02 2345 6789`; 8 digits starting 2–9 → `03 123 4567`; 9 digits
  starting 4–9 → `040 312 3456`. Anything else shown exactly as stored. Always in
  `<bdi dir="ltr" class="whitespace-nowrap">`; plain spaces.
- **`tel:` links on cards only** (the `href` is the stored E.164); none in the table.
- **List:** columns Clinic (both names), Phone, Address (`line-clamp-2`, full text
  in `title` and the DOM), Created (`lg` up), Actions. Cards show the full address
  (`break-words`, `<bdi dir="auto">`). Missing values show a "Not set" key. The
  search placeholder says it matches the clinic **name**.
- **Form:** address `<textarea dir="auto">` with a counter of the trimmed length
  (not a live region); phone `type="tel"`, `inputmode="tel"`, `dir="ltr"`, a hint
  with examples. Client rules: names as before, address ≤ 300 after trimming, phone
  raw input ≤ 32 only; everything else is the server's. Blank address and phone
  are sent as `null`.
- **Untouched-phone guard:** the form keeps the stored E.164 and the text shown;
  if the field still holds that text the stored value is sent back unchanged,
  otherwise exactly what was typed. Refreshed after a conflict Reload.
- **Header:** wraps (`flex-wrap`), user name truncated (`max-w-40 truncate`),
  smaller padding below `sm`; no horizontal overflow at 360 px (by-hand check).

**Rejected:** extracting shared code at two entities (a guess about what varies).

### D57 — User management and clinic-scoped permissions (back end)
`ACCEPTED` (refines D6, D34, D48, D55; refined by D64)

- An administrator with global `users.manage` creates users, disables and
  re-enables them, and grants global and per-clinic permissions. Users are
  **never deleted**, only disabled. No roles; the JWT carries no permission.
- **Layers.** `UserService` (Application) depends on `IUserAccounts`
  (Infrastructure, wraps `UserManager`), `IPermissionChecker`, `IAppDbContext`,
  `TimeProvider`. `IAppDbContext.InSerializableTransactionAsync` runs
  read-then-write rules; a deadlock victim (1205) becomes 409
  `error.concurrency.conflict`.
- **Data.** `AspNetUsers` gains `IsActive` (existing rows migrated to `true`) and
  `MustChangePassword` (`false`); no database defaults, every insert explicit.
  `UserClinicPermissions` (`AuditableEntity`): `UserId`, `ClinicId`, `Permission`
  (`varchar(64)`), unique `UX_UserClinicPermissions_User_Clinic_Permission`
  (conflict key `error.concurrency.conflict`), index on `ClinicId`; FK user
  cascade, clinic restrict. **Revoking deletes the row.** A soft-deleted clinic
  keeps its rows but grants nothing and is not listed; a disabled user fails every
  check. The normalised user-name index carries `error.user.user_name_taken`.
- **Permission model.** `Permissions.Global`: `users.manage`,
  `specialties.manage`, `clinics.manage` (later `patients.*`).
  `Permissions.ClinicScoped`: **`doctors.manage` only**. No `doctors.read`:
  reading doctors stays open to any signed-in user. `GET /api/permissions` returns
  `{ global, clinicScoped }` from the constants.
- **The seeded admin has no clinic-scoped permission**; it grants itself
  `doctors.manage` through the API like any user.
- **Checker.** `IPermissionChecker`: `HasClinicPermissionAsync`,
  `HasClinicPermissionInAnyAsync`, `HasAnyClinicPermissionInAnyAsync`,
  `GetClinicIdsWithPermissionAsync`, `GetClinicPermissionsAsync`; every check
  reads the database; global never satisfies clinic-scoped and the reverse.
- **Handler.** The policy builder uses `ClinicPermissionRequirement` for
  `ClinicScoped` names; `ClinicPermissionAuthorizationHandler` asks the
  `IClinicResolver`s in order (default `RouteClinicResolver`, route value
  `clinicId`). No clinic resolved, a missing or deleted clinic, a disabled user,
  or a grant only in another clinic: 403. A resource addressed by its own id:
  `IClinicAccess.RequireAsync(clinicIds, permission, notFoundKey)` in the service.
- **404 vs 403:** see D6 and `docs/guides/clinic-permissions.md`. A global
  administrator is not a clinic member.
- **Endpoints** (all need `users.manage`; every `PUT` is a full replace):
  `GET /api/users` (`Search`, `IsActive`, `Page`, `PageSize` ≤ 100, `SortBy`
  `userName`|`createdAt`, `SortDirection`); `GET /api/users/{id}` (summary,
  `globalPermissions`, `clinicPermissions`); `POST /api/users` (`userName`,
  `temporaryPassword`; starts with `MustChangePassword = true` and no permission);
  `POST /api/users/{id}/disable` and `/enable` (idempotent);
  `PUT /api/users/{id}/global-permissions`;
  `PUT /api/users/{id}/clinics/{clinicId}/permissions` (empty list removes all;
  unknown user 404 `error.user.not_found` checked first, unknown or deleted clinic
  404 `error.clinic.not_found`); `POST /api/users/{id}/reset-password` (D58);
  `GET /api/permissions`.
- **Lock-out safety** (inside the serializable transaction): no disabling
  yourself (422 `error.user.cannot_disable_self`); the last active holder of
  `users.manage` cannot be disabled nor lose it (422 `error.user.last_administrator`).
- **Validation.** User name 3–64, ASCII letters, digits, `.`, `_`, `-`
  (`error.user.user_name_required|too_short|too_long|invalid`), unique ignoring
  case (409 `error.user.user_name_taken`). Passwords: the validator checks only
  required and ≤ 128 (`error.password.required|too_long`); the policy's refusals
  come back as `error.password.too_short|requires_digit|requires_lowercase|
  requires_uppercase|requires_unique_chars` on the field. Permission names must be
  in the right list (`error.user.permission_unknown`).
- **Concurrency:** `ApplicationUser` has no row version, so permission
  replacements are last-write-wins (an exception to D50's `rowVersion` rule).
- **Logs:** one Information line per create, grant, revoke, disable, enable, reset
  and password change, with ids and permission names only: never a password, a
  user name or patient data (tested against real console output).

- **Refined by D64:** the protected administrator (`IsProtected`) cannot be disabled nor lose
  `users.manage` (422 `error.user.protected_cannot_disable`, `protected_keeps_users_manage`); the user
  summary and detail return `isProtected`; new list sort fields `isActive` and `mustChangePassword`.
**Rejected (for now):** roles; renaming users; email/SMS/invitation links; two-factor; `doctors.read`.

### D58 — Account state, change-password and admin reset (back end)
`ACCEPTED` (refines D48 and D57; refined by D64)

- **Account gate.** `AccountStateMiddleware` (after authentication, before
  authorization) reads `IsActive` and `MustChangePassword` from the database on
  every authenticated, non-anonymous request (never a claim, never cached).
  Missing or disabled user: 401 `error.auth.unauthorized`. `MustChangePassword`:
  403 `error.auth.password_change_required`, except on
  `[AllowWhilePasswordChangeRequired]` endpoints — **`GET /api/auth/me` and
  `POST /api/auth/change-password` only** (a reflection test enforces it). The
  gate ignores lockout. The rate limiter runs after authentication.
- **Disabling.** Login treats a disabled account exactly like a wrong password
  (same 401 and timing; checked before lockout). Disabling revokes every refresh
  token of the user in the same transaction. Re-enabling restores no session.
- **Change-password.** `POST /api/auth/change-password`, `{ currentPassword,
  newPassword }`, 204. A wrong current password counts as a failed login (lockout
  423 as at login); a right one resets the counter. Own rate limit, per user id
  (`RateLimiting:ChangePasswordPerMinute`, default 10). Errors: 400
  `error.auth.current_password_incorrect` (on `currentPassword`), 400
  `error.auth.password_unchanged` (on `newPassword`), 400
  `error.validation.failed` with policy keys. Runs the `SameOriginFilter`. **Other
  sessions end, the current one survives** (found from the refresh cookie); if the
  cookie cannot name a session, all sessions end. Success clears
  `MustChangePassword`.
- **Admin reset.** `POST /api/users/{id}/reset-password` (`users.manage`,
  `{ temporaryPassword }`, 204): policy applied, new security stamp,
  `MustChangePassword = true`, lockout cleared, every refresh family revoked; a
  disabled user stays disabled; not on your own account (422
  `error.user.cannot_reset_own_password`); unknown user 404.
- **Passwords** (temporary, new, current) are accepted only in a request body and
  never returned, logged, put in an exception or echoed in an error (tested).

- **Refined by D64:** nobody resets the protected administrator's password through the admin reset (422
  `error.user.protected_reset_refused`); recovery is a database procedure (`build-and-run.md`).
**Rejected:** caching the gate (loses the immediate cut-off); a session-id claim in the JWT; self-service "forgot password", password history, breached-password check (not built).

### D59 — User-management and change-password screens (front end)
`ACCEPTED` (implements D57 and D58; refines D52; follows D53 and D56; refined by D64)

- **Areas.** `/change-password` (scope `account`, any signed-in user) and
  `/users`, `/users/new`, `/users/:id` (scope `users`, `authGuard` +
  `permissionGuard(users.manage)` on the parent route). Types from `schema.d.ts`
  only (`users-api.ts`, `AuthApi.changePassword`).
- **Session model.** `CurrentUser` has `mustChangePassword` and
  `clinicPermissions`. `SessionService` adds `canIn(permission, clinicId)`,
  `canInAny(permission)`, `isCurrentUser(id)`, `refreshUser()`,
  `requirePasswordChange()`, `clearPasswordChangeRequired()`. **`can()` stays
  global-only.** Ids are compared through `Number()` (int64 arrives as number or
  string). `*cbCan="'doctors.manage'; clinic: id"`. No clinic-aware route guard yet.
- **Forced change.** While `mustChangePassword` is true the user reaches only
  `/change-password`, sign-out and the language switcher. `authGuard` and
  `permissionGuard` redirect to `/change-password?returnUrl=<url>`, so every route
  inherits it; the page uses `changePasswordGuard` (no loop). The interceptor, on a
  403 `password_change_required` from a same-origin `/api/` call (not login,
  refresh, logout), calls `requirePasswordChange()` once (shared navigation); the
  request still fails. After success: `refreshUser()` (if it fails, clear the flag
  locally), then the `safeReturnUrl` or `/`. The header hides navigation meanwhile.
- **Change-password page.** Current, new, confirm. Client checks: required,
  ≤ 128, confirm equals new (`account.mismatch`). Server errors on their fields;
  423 and 429 form-level with "about N minutes". Voluntary variant stays on the
  page with a focused `role="status"`. A visible policy hint (**update it together
  with D48**): "at least 12 characters, with an upper-case letter, a lower-case
  letter and a digit". `autocomplete` `current-password` / `new-password`.
- **Secrets.** Read once, sent once; the field is emptied **before** the answer
  comes back, the show toggle reset, the form pristine; never in the URL, router
  state, `history.state`, storage, a long-lived signal, a log or an error. Toggles:
  a fixed label with `aria-pressed`. Server messages for a field are kept as keys
  in a small signal.
- **Users list.** User name (always LTR), status in words, a "password change
  required" indicator, created date, an "Open" link; search by user name, status
  filter (all, active, disabled), sort (user name default, created). URL
  `?q=&status=&page=&size=&sort=&dir=`; `list-query.ts` copied from Clinics.
- **Create user.** User name (3–64, `^[A-Za-z0-9._-]+$`) and temporary password
  (required, ≤ 128); the name is kept after a failure, the password never; success
  opens the user's page with a message that never contains the password.
  `autocomplete="new-password"`.
- **User detail.** Enable (immediate), disable (confirm, focus on Cancel), reset
  password (a `confirm-dialog` with a field, focus on the field through
  `focusSelector`; every close empties it), then the two editors. **Your own row
  has no disable or reset.** Every save reloads the detail and shows the server's
  state. Saving your own permissions calls `refreshUser()`; losing `users.manage`
  leaves for `/`.
- **Permission editors.** Names from `GET /api/permissions`, never hard-coded
  twice. Labels: one object `users.permissions.<area>.<action>.{label,
  description}`, read with `translateObject`. `check:permissions` compares
  `Permissions` with `Permissions.Global` and `ClinicPermissions` with
  `Permissions.ClinicScoped`, and fails when a C# name lacks a label in
  `users/ar.json` or `users/en.json`. `check:i18n` exempts `users.permissions.`
  from the unused-key warning.
- **Per-clinic editor.** One card per clinic the user has (both names), each with
  its own Save (full replace, offered only when changed) and "Remove all"; unsaved
  edits of one card survive another's save. Adding a clinic: search over
  `GET /api/clinics` (`PageSize` 20, debounced, a "refine" hint, clinics already
  listed not offered).
- **Refined by D64:** "show password" is a checkbox with a visible label (not `aria-pressed`); the
  permission editors save on each change (no Save, no "Remove all"); success messages are toasts; the
  users list has separate Status and Password columns and the status filter sits behind a Filter button;
  the protected administrator's page has no disable or reset and locks `users.manage`.

### D60 — Documentation layout for several assistants
`ACCEPTED` (supersedes D42)

- **`AGENTS.md`** (repository root) is the single source of instructions for
  every assistant and the owner: reading protocol, non-negotiable rules,
  structure, conventions, domain rules, workflow. Codex reads it directly;
  **`CLAUDE.md`** only imports it (`@AGENTS.md`) and holds Claude-only notes.
- **`docs/STATUS.md`**: what is done, the next step, scope, by-hand checks,
  Later. Read at the start of every session, updated at the end.
- **`docs/decisions.md`**: decisions in the compact format at the top of this
  file. Implementation reports, test lists and "not verified" lists do not go here.
- **`docs/guides/`**: task playbooks, read only for the matching kind of task.
- **`docs/release.md`**: Definition of Done, CI coverage, the deferred-until-deployment checklist.
- **`docs/archive/`**: the full text of D1–D59 as of 2026-10-06, frozen.

**Why:** the owner works with Claude Code, Codex and alone; every one of them must
read the same rules, and a session should load only what its task needs.
**Rejected:** instructions only in `CLAUDE.md` (Codex does not read it); importing
every document into `CLAUDE.md` (imports load in full every session); dropping the
rejected alternatives (an assistant would propose them again).

### D61 — Doctors back end
`ACCEPTED` (refines D32, D35, D43, D50, D55, D57; refined by D62; Phase 2 seam filled by D66)

- **Doctor.** `NameAr`, `NameEn`: required, trimmed, ≤ 100, normalised copies for
  search (D49), **no unique constraint** (people share names). No phone, no other
  personal field, no link to a user account. Soft-deletable, audited, `RowVersion`.
  `PUT` is a full replace of names and specialties (D55); clinics have their own
  endpoints.
- **Endpoints** `/api/doctors`: `GET` list, `GET {id}`, `POST`, `PUT {id}`,
  `DELETE {id}`; `POST {id}/clinics/{clinicId}` (add), `POST
  {id}/clinics/{clinicId}/activate` and `/deactivate` (idempotent), `GET` and `PUT
  {id}/clinics/{clinicId}/working-hours`, `POST {id}/slot-durations`. Add,
  activate, deactivate and slot change return the doctor (200).
- **Reading** (list, get, working-hours `GET`) is open to any signed-in user (D57);
  the working-hours `GET` does not go through the policy.
- **List** as Specialties (D50), plus `ClinicId`, `SpecialtyId` and `IsActive`.
  `IsActive` applies only with `ClinicId` (that assignment's state); alone it is
  400 `error.doctor.is_active_requires_clinic`, never ignored. List and detail
  share one shape: id, both names, `specialties` (id, both names), `clinics`
  (clinicId, both names, isActive; live clinics only), `slotMinutes` (in effect
  today), `pendingSlotChange` (slotMinutes, effectiveFrom, or null), createdAt,
  updatedAt, rowVersion. Working hours are not in it.
- **Specialties** many-to-many (`DoctorSpecialties`, rows hard-deleted, D35): 1 to
  10, set by the doctor's `POST`/`PUT`. An unknown or soft-deleted specialty: 400
  `error.doctor.specialty_unavailable` on `specialtyIds`. Duplicate ids in any list
  are collapsed. Deleting a specialty used by a live doctor: 409
  `error.specialty.in_use` (D50).
- **Clinic assignments** (`DoctorClinics`, `IsActive`). **Rows are never deleted**
  (refines D35 for this join table): deactivating means the doctor stopped working
  there, reactivating that they returned; a wrong assignment is deactivated. New
  assignments start active. An existing assignment, active or not: 409
  `error.doctor.clinic_already_assigned`. Deleting a clinic with any assignment of a
  live doctor, active or inactive: 409 `error.clinic.in_use` (D55). Soft-deleted
  clinics are ignored everywhere (D57).
- **Authorization** (`doctors.manage`, clinic-scoped). Create: 1 to 20 clinics,
  the permission in **every** one (unknown, deleted or not held: 403
  `error.auth.forbidden`). Add, activate, deactivate, working-hours `PUT`: in that
  clinic (policy, route value `clinicId`). Edit names and specialties, slot change:
  in **any** of the doctor's clinics (`IClinicAccess`: 404 `error.doctor.not_found`
  when none). Delete: in **all** of them; only some: 403
  `error.doctor.all_clinics_required`. "The doctor's clinics" means every
  assignment, active and inactive, so a doctor with every assignment inactive stays
  manageable and can be reactivated.
- **404 order on `{id}/clinics/{clinicId}` routes**, after authorization: unknown
  or deleted doctor 404 `error.doctor.not_found`; unknown or deleted clinic 404
  `error.clinic.not_found` (working-hours `GET` only; the policy gives 403 on the
  others); not assigned 404 `error.doctor.clinic_not_assigned` (activate,
  deactivate, working hours).
- **Working hours** (D12, D32) per assignment and weekday, several periods a day,
  Cairo `TimeOnly`, whole minutes, start before end, never crossing midnight;
  breaks are the gaps (no break model). Body `{ periods: [{ dayOfWeek, start, end
  }], rowVersion }`, at most 50 periods, empty = no hours. **`dayOfWeek` is .NET
  `DayOfWeek` (0 = Sunday)**; the screens order the week from Saturday, a
  front-end concern. Times "09:00" or "09:00:00". Input faults are 400 on the
  field (`error.doctor.periods_required|periods_too_many|period_day_invalid|
  period_start_required|period_end_required|period_time_invalid|
  period_end_not_after_start`). 422: `error.doctor.periods_overlap` (same day,
  same clinic), `error.doctor.period_overlaps_other_clinic` (the doctor's periods in
  any **other active** assignment, same weekday), `error.doctor.
  period_shorter_than_slot` (against the duration **in effect today**, Cairo).
  Periods that only touch do not overlap. Saving is allowed on an inactive
  assignment and skips the cross-clinic check there; its periods are kept and
  ignored by that check. **Reactivating re-runs it** and is 422 when the kept
  periods now overlap. Full replace, rows hard-deleted; checks run in a
  serializable transaction.
- **Refinement (D62): the working-hours 422s name what they refuse.**
  `BusinessRuleException` carries numeric extension members only (no text can
  leak). `periodIndex` is the index in the request: the later of the first
  overlapping pair, the first period shorter than a slot, the first period
  overlapping another clinic. `conflictingClinicId` names the other clinic of an
  overlap. Reactivation sends only `conflictingClinicId` (no list was sent). The
  request accepts times as "HH:mm" (tested against the API).
- **Slot duration** (D43): history rows `(DoctorId, SlotMinutes, EffectiveFrom)`,
  5 to 120 minutes in steps of 5 (`error.doctor.slot_minutes_required|invalid`).
  Required at creation, effective from the Cairo creation day. A change needs a
  date **after today** in Cairo (422 `error.doctor.effective_from_not_future`;
  missing: 400 `error.doctor.effective_from_required`). **At most one pending
  change**; a new one replaces it by a hard delete. There is no cancel (Later).
  **Existing working-hour periods are not revalidated against a new duration.**
- **Concurrency.** Doctor `PUT`: the doctor's `rowVersion`; a change to the
  specialties alone still moves it (`IAppDbContext.MarkModified`). Working-hours
  `PUT`: the **assignment's** `rowVersion` (from the working-hours `GET`); saving
  hours, activating and deactivating move it. Add, activate, deactivate and slot
  change are `POST`s without a row version. Create, edit, hours, add, activate,
  slot change and the specialty/clinic deletes run read-then-write rules in
  serializable transactions (D57).
- **Phase 2 seam** `IDoctorScheduleGuard` (Phase 1: `NoAppointmentsScheduleGuard`,
  allows everything): deleting a doctor with upcoming appointments (D35),
  deactivating an assignment with future appointments, a slot change before the
  last active appointment (D43), a working-hours change leaving a future
  appointment outside its period or off the grid (D43). **Leave days** come with
  Appointments.
- **Shared code** (the third copy, D55): `CommonRules` (name, row version, list
  rules), `NamedListQuery` + `NameSortFields`, `NamedListing` (every-word search,
  ordering, paging) over the Domain interface `IBilingualName`, `ConcurrencyGuard`
  (row-version check, guarded save). Confirmed by the owner.
- **Persistence.** No cascade from `Doctor` (a soft delete keeps every row).
- **Split queries are the global default** (`UseQuerySplittingBehavior(SplitQuery)`
  in Infrastructure), because a doctor projects three collections. This changed
  the behaviour of **every existing query** that loads or projects a collection,
  not only Doctors; the full test suite passed after the change.
- **EF warning 10622 is ignored** (`PossibleIncorrectRequiredNavigationWithQuery
  FilterInteractionWarning`: a soft-delete-filtered principal at the required end
  of a relationship). Accepted **only** for `DoctorClinic → Clinic` and
  `DoctorSpecialty → Specialty`, where hiding the row of a deleted clinic or
  specialty is the intended rule (D57). The ignore is global, so **any new
  relationship that would raise this warning must be reviewed** on its own; it is
  not assumed covered by this decision.

**Why:** a doctor's history (where they worked, which hours, which durations) must
survive; authorization over every assignment keeps a doctor manageable whatever its
state.
**Rejected:** unique doctor names (people share names); deleting assignments (loses
history; a wrong one is deactivated); a separate break model (gaps are breaks);
several pending slot changes (one is enough until a need appears); `AsSplitQuery`
per query (needs the relational EF package in Application, rule 8).

### D62 — Doctors screens (front end)
`ACCEPTED` (follows D53, D56, D59; implements D61 on the client; refines D61; refined by D64)

- **Shared code at the third entity (D56).** Extracted only what Specialties,
  Clinics and Users had identically: `FeatureSession` (each feature keeps its own
  injectable subclass), `scopeResolver(scope)` (account too), and `list-params`
  (search, page, size, sort, direction, constants). Each feature keeps its own
  state, sort fields, filters and API mapping. Form error mapping differs between
  the copies and is not extracted.
- **Routes (UX only; the API decides).** `/doctors` (authGuard); `/doctors/new`
  with the new `clinicPermissionInAnyGuard(permission)` (`canInAny`, otherwise
  `/forbidden`; keeps the forced password change); `/doctors/:id`,
  `/doctors/:id/edit` and `/doctors/:id/clinics/:clinicId/hours` behind authGuard
  only, the page deciding after loading. A "Doctors" header link after Clinics.
- **Who sees what.** Edit and slot change: `canIn(doctors.manage, c)` for at least
  one of the doctor's clinics. Delete: for all of them. Per assignment row
  (working-hours link, Deactivate, Activate): for that clinic. Working hours are
  editable only with it for that clinic, otherwise read-only. The edit page for a
  user without it says so and shows no form.
- **List.** Columns: both names (D53), specialties, clinics (an inactive
  assignment marked in words), today's slot; cards below md; an "Open" link, no
  edit or delete in rows. URL `?q=&specialty=&clinic=&active=&page=&size=&sort=&dir=`;
  `active` is `all|active|inactive` (`all` omitted), enabled only with a clinic,
  reset when the clinic is cleared, never sent alone.
- **Reference lists.** Specialty and clinic selects are loaded once with
  `PageSize` 100, sorted by the UI-language name; when the API holds more, a
  visible "incomplete list" note (a searchable picker is under Later). The same
  applies to the specialties in the forms; the doctor's own specialties are always
  offered.
- **Clinic options** (create and "add a clinic") come from the session's
  `clinicPermissions` with `doctors.manage` (live clinics, both names), not from
  `/api/clinics`. **`refreshUser()` is called when the create page or the picker
  opens**, so a grant made after sign-in is offered at once. The picker leaves out
  clinics the doctor already has, active or inactive.
- **Create** (names, specialties and clinics as checkbox groups, slot select 5 to
  120 step 5, default 15): field keys on their fields
  (`error.doctor.specialty_unavailable` on specialties), 403 form-level; success
  opens the new doctor's detail with a one-time message. **Edit** (names and
  specialties, full replace with `rowVersion`, D53 conflict flow) returns to the
  detail with a one-time message.
- **Detail.** Summary with dates (`intl`); specialties and clinics sorted by the
  UI-language name (`Intl.Collator`, display order only: it does not fold hamza
  forms like the server's search). Activate is immediate; Deactivate has a
  confirm dialog (focus on Cancel). A refused reactivation (422) shows in its row
  and names the other clinic (`conflictingClinicId`, names from the doctor's
  clinics or the session; otherwise the generic message). Slot change: an inline
  form (minutes select, a date with `min` = tomorrow in Cairo from the browser
  clock), stating that it replaces the pending change; a 422 for the date goes on
  the date field. Delete: confirm dialog; `error.doctor.all_clinics_required` and
  other errors stay in it; success returns to the remembered list.
- **Working hours.** Doctor and clinic names; an "inactive" notice. **The API
  keeps .NET `DayOfWeek` (0 = Sunday); the screen shows Saturday to Friday**,
  mapped in one tested module (`week.ts`). Periods use `<input type="time">`
  (`dir="ltr"`, step 60) with add and remove; times are sent as **"HH:mm"**. The
  request is built in the displayed order (Saturday first, then by start), and
  one tested function maps request index to displayed period for both
  `periods[i].start|end` field errors and `periodIndex`. A 422 sits next to the
  period it names (an overlap names the other clinic); without an index it is
  form-level; 409 follows D53. The only client rule is "a time is entered". The
  dynamic list is kept in plain signals, not a Signal Forms tree. No "copy to
  other days" or templates.
- **Errors.** `parseApiError` reads `periodIndex` and `conflictingClinicId`
  (non-negative integers, number or digit string; anything else absent). A
  correlation id is shown only for unexplained failures (D52), through
  `supportReference(error)` in every form (Specialties, Clinics, Users, the global
  permissions editor, Doctors); lists, login and change-password already followed it.

- **Refined by D64:** no detail page; rows offer Edit, Specialties, Clinics and Delete directly (separate
  pages for names plus slot, specialties, and clinics); the list's filters sit behind a Filter button;
  create returns to the list.
**Why:** every control follows the clinic it concerns, so the screen never offers
what the API refuses; the API keeps its own weekday numbering and the screen owns
the local week order.
**Rejected:** a searchable picker for specialties and clinics now (100 is enough
today; Later); clinic options from `/api/clinics` (would offer clinics the user
cannot use); a native `<select multiple>` (poor on phones and with screen readers);
a route guard for edit (only the loaded doctor knows its clinics); form-level-only
422s (the owner wanted them next to the period).

### D63 — Patients
`ACCEPTED` (implements D38 and D44; supersedes D49's patient-search note; follows D50, D53, D55, D56; Phase 2 seam filled by D66)

- **Patient:** `Name` (one name, stored as entered and trimmed, required, ≤ 100,
  `nvarchar`) with `NameNormalized` for search (D49), and `Phone` (required, E.164
  through `PhoneNumber`). Nothing else. **No unique constraint** on name or phone.
  Soft-deletable, audited, `RowVersion`; `PUT` is a full replace. Indexes (filtered
  on live rows, not unique) on `Phone` and `NameNormalized`.
- **Phone key.** `PhoneNumber.Normalize(value, errorKey)` already lets the caller
  choose the key: Patients use `error.patient.phone_invalid`, Clinics keep
  `error.clinic.phone_invalid`; `PhoneNumber` is unchanged.
- **Error keys:** `error.patient.not_found|name_required|name_too_long|
  name_invalid|phone_required|phone_invalid|phone_exists`.
- **Permissions:** four **global** ones, `patients.read` (list, get),
  `patients.create`, `patients.edit`, `patients.delete`, each opening only its own
  endpoint. Reading needs a permission (personal data), unlike Specialties and
  Clinics. In `Permissions.Global` (the seeded admin gets each once through the
  top-up, D57), in `permissions.ts`, labelled in the users scope.
- **Search** (one `Search`). Ignoring spaces, hyphens and a leading `+`, a query of
  **3 or more digits only** (Arabic-Indic and Persian digits folded) is a **phone
  search**; anything else a **name search** (every word must match the normalised
  column, D49). Phone: a leading `0` becomes `+20`, a leading `00` becomes `+`, a
  typed `+` stays: these are a **prefix** match on the stored E.164 value; digits
  with none of them (`1012345`) are a **contains** match. **Full-text is not
  used** (not installed in the SQL Server Linux image the tests use): **name search
  is a scan**, accepted for Phase 1, **to be revisited if the patient count passes
  about 100,000 or a search takes more than 200 ms**. Sort: `name` (normalised,
  default ascending) or `createdAt`; `Id` breaks ties.
- **Shared list rules.** `IListQuery` and `AddListRules(sortFields)` give any list
  the paging, sort and search-length rules; Patients (one name) cannot reuse
  `NamedListQuery`/`NamedListing`, so their sort fields and query live with them.
- **Duplicate-phone warning (D44), enforced by the server.** On create, and on edit
  **when the stored phone changes**, live patients other than this one with the
  same E.164 number make **409 `error.patient.phone_exists`** and nothing is saved.
  The body carries **`matchCount`** and, **only for a caller who holds
  `patients.read`**, **`matches`** (up to 5: id, name, phone, ordered by normalised
  name then id); without it there is no name or phone anywhere in the body. The
  client resends with **`confirmDuplicatePhone: true`** to save anyway; the flag is
  ignored when there is no match. A typed `DuplicatePhoneException` carries the
  matches; its message is the key only. Not a constraint: two saves at the same
  moment may both pass (accepted). **This mechanism is the one Phase 2 reuses for
  the patient-overlap warning (D41).**
- **Privacy (D38, D45).** No patient name or phone in any log line or exception
  message. A test scans the host's real console output after a create, an edit,
  name and phone searches, the 409, a validation failure and a delete. Request
  logs carry the path only, never the query string.
- **Phase 2 seam:** `IPatientScheduleGuard.EnsureCanDeleteAsync` (Phase 1 allows
  everything): deleting a patient with future appointments.
- **Screens.** `/patients` behind `patients.read`; `/patients/new` behind
  `patients.create`; `/patients/:id/edit` behind **`patients.read` and
  `patients.edit`** (the page loads the patient first); Delete in the list behind
  `patients.delete`, Edit behind `patients.edit` (`*cbCan`). A "Patients" header
  link after Doctors, shown only with `patients.read`. Follows Clinics (D53, D56)
  and the shared helpers (D62): URL-driven list (name ascending by default),
  separate create and edit pages, the conflict flow, the delete dialog,
  `supportReference`.
- **List:** name in `<bdi dir="auto">` (its language is unknown), phone through
  `formatPhone` in `<bdi dir="ltr">` with a `tel:` link on cards only, created
  date; one search box whose placeholder says "name or phone".
- **Form:** name (`dir="auto"`) and phone (as Clinics: `type="tel"`, `dir="ltr"`,
  the hint, the untouched guard), both required. **After a create**, a user with
  `patients.read` returns to the list with a one-time message; **without it**, the
  page stays on an empty create form with the message.
- **Duplicate panel:** on the 409 the input is kept and a focused panel
  (`role="alert"`) lists the matches (name and phone; not links; "and N more" when
  the count is larger), or **only the count** when the server sent no matches, with
  "Save anyway" (resends with `confirmDuplicatePhone: true`) and "Cancel". Changing
  the phone hides it. `parseApiError` reads `matchCount` and well-formed `matches`.

**Why:** patients are personal data shared by every clinic: every access is a
permission, nothing personal reaches a log or a user who may not read it, and a
shared phone is a warning, never a block.
**Rejected:** a unique index on phone (family members share numbers, D44);
full-text search now (not in the test image; a scan is enough for Phase 1); a
client-only duplicate check (the server must decide for every caller); showing the
matches to a user without `patients.read`; reading patients without a permission.

### D64 — UI refinements and the protected administrator
`ACCEPTED` (refines D53, D57, D58, D59, D62; decided by the owner on 2026-11-05; refined by D65)

- **Toasts.** Every one-time success message (create, edit, delete and "already deleted", activate,
  deactivate, add a clinic, slot change, working hours, specialties, reset password, enable, disable, the
  voluntary change-password) is a toast from `ToastService`, shown by the shell's `cb-toasts`; the D53
  status line and `FeatureSession`'s flash are gone. Duration: `APP_SETTINGS.messageDurationMs` in
  `src/app/app-settings.ts` (5000; token `MESSAGE_DURATION_MS`), no settings screen. A Close button;
  paused while hovered or focused, resumed with the time left; stacked at the bottom on the inline-end
  side (logical utilities only); a `role="status"` polite region that is always in the DOM; a toast
  never takes focus and pages still focus their heading. **Errors are never toasts.** `check:i18n`
  verifies the literal keys passed to `showToast('…')`.
- **Filter panel (Doctors, Users).** `cb-filter-panel`: a "Filter" button next to the search shows the
  number of active filters, carries `aria-expanded`/`aria-controls`, and opens a dropdown with the filter
  form, Apply and Clear. The list keeps a draft: nothing applies until Apply; Clear resets the filters
  (not the search) and applies. Esc and a click outside close it and return focus to the button; opening
  focuses its first field. Doctors: specialty, clinic, status (enabled only with a clinic chosen in the
  draft, reset when it is cleared) and the incomplete-list notes; Users: status. Opens at `start-0`
  below sm and `sm:end-0`, at most `100vw - 2rem` wide. The URL stays the state; the search stays
  outside, live.
- **Header sorting** (`cb-sort-button` inside the `th`; a vertical arrow icon, `aria-hidden`, a faint
  pair when not the sort; `aria-sort` on the sorted `th` only). A new column starts ascending, the same
  column toggles, any change returns to page 1. A column showing both names sorts by the UI-language
  name and toggles while either name is the sort. Sortable columns: **Specialties** Specialty, Created;
  **Clinics** Clinic, Phone, Address, Created; **Doctors** Doctor, Appointment length; **Patients** Name,
  Phone, Created; **Users** User name, Status, Password (Status and the password-change flag are now
  separate columns), Created. Not sortable: a doctor's Specialties and Clinics (several values) and every
  Actions column. The cards view (below md) keeps its sort select and direction button (hidden from md
  up), now listing every sort field.
- **API sort fields.** Clinics `phone`, `address` (a missing value sorts last in both directions);
  Doctors `slotMinutes` (the duration in effect today in Cairo); Patients `phone` (the stored E.164);
  Users `isActive`, `mustChangePassword` (false first when ascending; user name then `Id` break ties).
  `NamedListing.ToPageAsync` takes per-entity orderings; `AddNamedListRules(extraFields)`.
- **Pager.** One row: navigation on the inline-start side, page size on the inline-end side (it wraps
  only when the width cannot hold both); one root key `pager.page_size`. **Default 10 per page** in every
  list (sizes 10, 20, 50); the API's own default stays 20.
- **Show password** is a real checkbox with a visible label (replaces D59's `aria-pressed` toggle); the
  field is still emptied and the checkbox unchecked after each request.
- **Permissions save on change.** One `PermissionSaveQueue` per user page for the global and per-clinic
  editors: each change sends the target's full set (the API is a full replace), one request at a time in
  the order of the changes, the set read when the request leaves (so a failed change never undoes a later
  one). The checkbox is disabled while its change is queued or in flight. Success: the PUT's answer is the
  state and "Saved" shows next to the item for the toast duration. Failure: that item returns to the
  server's state and its translated error shows next to it (e.g. `error.user.last_administrator`). No
  Save buttons, no "Remove all". Removing `users.manage` from your own account asks first; afterwards D59
  applies (refresh the session; losing `users.manage` leaves for `/`). A clinic added through the picker is
  saved by its first checked permission; a card whose last permission was removed stays until the page is
  left (the server then has no row for it).
- **The protected administrator.** `ApplicationUser.IsProtected`, set by the seeder on the first user it
  creates and by the `AddProtectedUser` migration on the existing user with the lowest id, **whatever its
  state** (a disabled or permission-less first user is flagged too; it can still be enabled and granted
  `users.manage`). Never settable through the API, not identified by configuration (`Seed__*` is removed
  after the first deploy, D48). It cannot be disabled (422 `error.user.protected_cannot_disable`), cannot
  lose `users.manage` once held (422 `error.user.protected_keeps_users_manage`), and nobody resets its
  password through the admin reset (422 `error.user.protected_reset_refused`); only its owner changes it
  through change-password. Other users keep the admin reset (D58), the only recovery path until a
  self-service "forgot password" exists (Later). A lost protected password is recovered in the database
  (`docs/guides/build-and-run.md`). The user summary and detail return `isProtected` (read-only). Screen:
  a note, no disable, no reset, `users.manage` locked; the API still decides.
- **Doctors: direct row actions, no detail page.** Each row (table and card) offers, as text buttons that
  wrap: **Edit** and **Specialties** with `canIn(doctors.manage)` in any of the doctor's clinics,
  **Clinics** always (read-only without it), **Delete** with it in all of them (the existing dialog; 404
  "already deleted"; `error.doctor.all_clinics_required` stays in the dialog). `/doctors/:id/edit`: the
  names through the doctor PUT with `rowVersion` and the current specialties unchanged (D53 conflict
  flow), and a separate slot-duration section (current, pending, a change form from tomorrow in Cairo
  replacing the pending one); two independent requests, each with its own errors.
  `/doctors/:id/specialties`: the checkbox list (at least one) through the same PUT with the names
  unchanged, the D53 conflict flow. `/doctors/:id/clinics`: the old detail page's clinics section
  (assignments in words, activate, deactivate with confirmation, the reactivation 422 in its row, add a
  clinic, the working-hours link per clinic with `canIn`). After a save on Edit (names or slot) or
  Specialties, and after a create, the remembered list with a toast; actions on the Clinics page stay on
  it with a toast. An old `/doctors/:id` link opens `/doctors/:id/clinics`; the working-hours page links
  back to it.
**Why:** fewer clicks and less screen noise for daily work, the same accessibility guarantees, and one
account that can never lock everyone out.
**Rejected:** toasts for errors (an error belongs next to what failed); a settings screen for the
duration (one config file is enough); sorting a doctor's specialties or clinics (several values per row);
identifying the protected user by configuration (the seed variables disappear after the first deploy);
letting another administrator reset the protected password (it would be the way around the protection);
a detail page next to the row actions (two ways to do the same thing); one Save per permission editor
(owner chose save-on-change).
- **Refined by D65:** the success toast is light green with an icon; action buttons are outline
  buttons with icons.

### D65 — Action button styles and icons
`ACCEPTED` (refines D64; extends D51's agreed packages; decided by the owner on 2026-11-06)

- **Package.** `bootstrap-icons` 1.13.2 (MIT, pinned), agreed by the owner (rule 8). **Self-hosted, same
  origin (D15), no CDN, no font.** The application builder imports `.svg` as text (`angular.json`
  `"loader": { ".svg": "text" }`, declared in `src/svg.d.ts`); the build options apply to `ng test` too,
  and a test proves the markup loads under Vitest. Only the icons imported in `shared/ui/icons.ts` ship:
  `plus`, `pencil`, `trash`, `check`, `x`, `check-circle-fill`, and for the danger confirmations
  `pause-circle`, `person-slash`, `key`, `shield-slash` (ten icons, 4.8 kB of SVG text). Adding an
  icon is one import there.
- **`cb-icon`** (`shared/ui/icon.ts`): decorative only (`aria-hidden`, the SVG not focusable); the
  button's text is the accessible name; 1em, following the text. An icon marked `directional` in the
  registry is mirrored with `rtl:-scale-x-100` (D25); none of the ten icons used today is. The markup
  is written to the element directly (it comes only from the build-time registry): an `[innerHTML]`
  binding would strip SVG and add Angular's HTML sanitizer (about 7 kB) to the bundle.
- **Action buttons:** `<button cbAction="…">` / `<a cbAction="…">` (`shared/ui/action.ts`, an attribute
  component on the native element, so it keeps its semantics; the one lint exception for the `cb`
  selector prefix). The icon comes before the projected text, in tables, cards, forms and dialogs.
  Bootstrap-style outline: transparent background, coloured border and text, filled with white text on
  hover, a focus ring in the same colour, a disabled state (`opacity-50`, also `aria-disabled` on links).
  **The colours are defined once, in `ACTION_STYLES`**; a page may add layout classes, never colours.

  | Kind | Colour (text and border on white) | Icon | Used for |
  |---|---|---|---|
  | `add` | `green-700` (≈5.0:1) | plus | New …, Add a clinic, Add (doctor's clinic), Add period |
  | `edit` | `blue-700` (≈6.7:1) | pencil | Edit (rows) |
  | `save-new` | `green-700` | check | Save on a create form (incl. Create user) |
  | `save-existing` | `blue-700` | check | Save on an edit form (incl. working hours, the doctor's names, Schedule the change, specialties, change password) |
  | `delete` | `red-700` (≈6.5:1) | trash | Delete in rows, Remove period, the delete dialogs' confirm |
  | `danger` | `red-700` | its own, through `cbActionIcon` | the other dialog confirmations: deactivate (pause-circle), disable (person-slash), reset password (key), removing your own users.manage (shield-slash) |
  | `cancel` | `slate-600` (≈7.6:1) | x | Cancel everywhere, dialogs included |

  A form that both creates and edits binds `[cbAction]="isNew ? 'save-new' : 'save-existing'"`.
  `cb-confirm-dialog` takes `confirmKind` (`'delete'` or the default `'danger'`) and, for danger,
  `confirmIcon`; without an icon, `danger` shows none. Tests check that the rendered `<svg>` inside a
  button holds a `<path>`, in the component test and in real screens. **Every other button
  keeps its look** (login, row Specialties and Clinics, activate and deactivate, enable and disable, the
  reset-password opener, pager, Filter, header sort, Reload after a conflict, "Save anyway").
- **Toasts:** a success toast is `green-50` with `green-900` text (≈10:1), a `green-300` border and a
  `check-circle-fill` icon in `green-700` next to the text (never colour alone). Behaviour as D64; errors
  are still never toasts.
- **Bundle (production, initial):** 404.64 kB raw / 104.98 kB transferred before, 412.16 kB / 106.83 kB
  after (`main` 382.52 → 387.65 kB; `styles` 22.12 → 24.51 kB for the new utility classes); with the four
  danger icons 414.79 kB / 107.68 kB.
**Why:** one recognisable colour and icon per action across every screen, readable without colour, at
almost no cost to the bundle.
**Rejected:** the icon font (about 130 kB font and 95 kB CSS for six icons; subsetting needs another tool);
an SVG sprite (an extra request and a build script, no gain over inline SVG); a CDN (D15, same origin);
colour classes copied per screen (they drift); the trash icon on non-delete confirmations (it says
"delete"; each gets an icon for what it does instead).

### D66 — Appointments back end
`ACCEPTED` (implements D31, D41, D43; fills the Phase 2 seams of D61 and D63; decided by the owner on 2026-11-06; screens: D67)

- **Permissions** (clinic-scoped, D34): `appointments.read` (day list, get), `appointments.book` (book),
  `appointments.reschedule`, `appointments.cancel`, `appointments.record` (Completed or NoShow). In
  `Permissions.ClinicScoped`, `permissions.ts`, labelled in the users scope. Free slots: `book` **or**
  `reschedule` in that clinic (checked in the service; 403). Global permissions never satisfy them.
- **Appointment:** `BookingReference`, `DoctorId`, `ClinicId`, `PatientId`, `StartUtc`, `EndUtc` (start + the
  doctor's slot duration on that Cairo date, stored at booking), `Status` (`tinyint`). Audited, `RowVersion`,
  never deleted (D35), no free text. **Real foreign keys, no EF navigations**, so a soft-deleted doctor or
  patient never hides an appointment through a filtered join (no new EF 10622 case); `ClientNoAction` so EF
  leaves tracked appointments alone when their doctor or patient is soft-deleted in the same save (the database
  keeps NO ACTION). Indexes: `(ClinicId, StartUtc)`, `(PatientId, StartUtc)`.
- **Reference:** 6 characters from `23456789ABCDEFGHJKMNPQRSTUVWXYZ` (no 0/O, 1/I/L), `RandomNumberGenerator`,
  unique index `UX_Appointments_BookingReference`; checked before the insert inside the serializable
  transaction and regenerated on a collision (10 attempts). Addressed by it in the API; a typed reference is
  trimmed and upper-cased; a malformed one is 404.
- **Double booking (D31, D43):** unique filtered index `UX_Appointments_Doctor_Start (DoctorId, StartUtc) WHERE
  [Status] <> 2` with conflict key `error.appointment.slot_taken` (409). The friendly pre-check refuses any time
  overlap with the doctor's non-cancelled appointments in any clinic. Losers of a race get 409 `slot_taken` or
  `error.concurrency.conflict` (deadlock victim).
- **Endpoints:** `POST /api/clinics/{clinicId}/appointments` (201 + `Location`), `GET
  /api/clinics/{clinicId}/appointments?date=&doctorId=` (day list), `GET
  /api/clinics/{clinicId}/doctors/{doctorId}/available-slots?date=`, `GET /api/appointments/{reference}`, `POST
  /api/appointments/{reference}/reschedule|cancel|complete|no-show` (200, the appointment). Leave: `GET
  /api/doctors/{id}/leave-days?from=&to=`, `POST /api/doctors/{id}/leave-days`, `DELETE
  /api/doctors/{id}/leave-days/{date}`.
- **Booking body** `{ doctorId, patientId, startUtc, confirmPatientOverlap }`. Order of checks: input (400
  `error.appointment.doctor_required|patient_required|start_required`); unknown or deleted patient 400 on
  `patientId` `error.appointment.patient_unavailable`; then 422: the doctor active in the clinic (doctor and
  clinic live) `doctor_not_available`; start after now `in_past`; the start's Cairo date at most today +
  `Appointments:MaxDaysAhead` (90) `too_far_ahead`; not a leave day `on_leave`; exactly a grid start
  `off_grid`; then 409 `slot_taken`; then the 409 patient overlap. A booking is never asked to be confirmed and
  then refused.
- **Grid (D43):** for each working-hour period of that weekday, starts at `period start + n × duration` whose
  slot ends inside the period (wall-clock time), with the duration in effect on that Cairo date. **Daylight
  saving:** a Cairo time that does not exist (spring, 00:00–00:59) is no slot; a time that occurs twice
  (autumn, 23:00–23:59) is a slot only at its **first** occurrence, so the grid never holds two instants for one
  wall-clock time. A Cairo day is `[first instant of the date, first instant of the next date)`.
- **Patient overlap (D41, D63 mechanism):** another **booked** appointment of the patient overlapping the time
  (any doctor, any clinic): 409 `error.appointment.patient_overlap`, nothing saved; `matchCount` counts all;
  `matches` (up to 5: `startUtc`, `endUtc`, doctor id and names, clinic id and names; never the patient's
  details) only those in clinics where the caller holds `appointments.read`. Resend with
  `confirmPatientOverlap: true`. **Accepted:** two simultaneous bookings for the same patient at overlapping
  times can both pass the warning; it is a warning, not a constraint (as D63).
- **Reschedule** `{ startUtc, rowVersion, confirmPatientOverlap }`: same doctor and clinic, the same
  reference, every booking rule with the appointment itself excluded, the overlap warning. Only a booked
  appointment that has not started. Its own start again: 200, nothing changes. Changing doctor or clinic is a
  cancel plus a new booking.
- **Cancel** (booked, not started) and **record** Completed or NoShow (booked, started: `StartUtc <= now`), body
  `{ rowVersion }`; a stale one is 409 `error.concurrency.conflict` (D50). Completed, Cancelled and NoShow are
  final in Phase 2. Wrong state: 422 `error.appointment.not_booked` (already final), `already_started` (cancel
  or reschedule after the start), `not_started` (record before it). Cancelled frees the slot.
- **Day list:** one Cairo date in one clinic, optional doctor, **every status**, by start then id, no paging.
  **Get by reference:** `appointments.read` in its clinic; the D6/D57 rule (nothing held there: 404
  `error.appointment.not_found`; another clinic-scoped permission: 403; a soft-deleted clinic grants nothing).
  Response: reference, `status` (`booked|completed|cancelled|noShow`), start, end, doctor (id, names,
  **`isDeleted`**), clinic (id, names), patient (id, **name and phone only with `patients.read`**, else null;
  **`isDeleted`**), audit dates, `rowVersion`.
- **Free slots:** the grid of that date minus starts at or before now minus any slot overlapping a
  non-cancelled appointment of the doctor in any clinic; empty on a leave day, an inactive assignment, a past
  date or a date past the booking limit. Unknown doctor 404 `error.doctor.not_found`; not assigned 404
  `error.doctor.clinic_not_assigned`. Response `{ doctorId, clinicId, date, slotMinutes, slots: [{ startUtc,
  endUtc }] }`.
- **Leave days** (`DoctorLeaveDays`: `DoctorId`, `Date`, audited; unique `(DoctorId, Date)`; removing
  hard-deletes, D35): whole Cairo days per doctor, every clinic. Add `{ from, to, confirmCancelAppointments }`:
  a range of at most 60 days both included, `from` today or later (422 `error.doctor.leave_in_past`); dates
  already on leave are skipped; booked appointments not yet started on the new dates make one 409
  `error.doctor.leave_has_appointments` with the **total** `appointmentCount`; confirmed, they are cancelled
  and the days added in one transaction; returns the leave days of the range. Remove one date per request,
  today or later (422 `leave_in_past`), 404 `error.doctor.leave_day_not_found`. Add and remove need
  `doctors.manage` in **any** of the doctor's clinics (`IClinicAccess`, 404 `error.doctor.not_found`), and may
  cancel appointments in a clinic the caller does not manage (a doctor's absence is one fact). Reading: any
  signed-in user, a range of at most 366 days. Input keys `error.doctor.leave_from_required|leave_to_required|
  leave_range_invalid|leave_range_too_long`.
- **Confirm and cancel** (deactivate, delete doctor, delete patient, leave): counts booked appointments **not
  yet started** (`appointmentCount`); without the flag 409 and nothing changes; with it they are cancelled in the
  same serializable transaction. Started but unrecorded ones stay booked, to be recorded. The action's own
  permission is enough (no `appointments.cancel`). Keys: `error.doctor.has_future_appointments` (deactivate:
  that clinic only; delete: every clinic), `error.patient.has_future_appointments`. Flags: deactivate body `{
  confirmCancelAppointments }` (an empty body still accepted), `?confirmCancelAppointments=true` on the two
  `DELETE`s.
- **Slot change (D43):** `EffectiveFrom` must also be after the Cairo date of the doctor's last booked
  appointment, any clinic: 422 `error.doctor.effective_from_before_last_appointment`.
- **Working hours (D43):** a replacement that would leave a booked, not-started appointment of that (doctor,
  clinic) outside a period or off the grid (with the duration of its date) is 422
  `error.doctor.hours_strand_appointments` with `appointmentCount`.
- **Seams:** `IDoctorScheduleGuard`, `IPatientScheduleGuard` and their allow-all implementations are removed;
  the services query appointments directly (`FutureAppointments`). `ConflictException` carries numeric details
  like `BusinessRuleException`. Rules that read other rows run in serializable transactions (D57, D61).
- **Privacy (D38, D45):** no patient name or phone in a log line or exception message; the log scan covers
  booking, the overlap 409, reschedule, cancel, record, get and the day list.
**Why:** one database guard against double booking, every rule in one transaction, a schedule that never
silently loses a booked patient, and personal data only for those allowed to read it.
**Rejected:** EF navigations from Appointment (a deleted doctor or patient would hide history); an
application-only overlap check (D31); a patient-overlap constraint (D41: a warning); several leave requests for
a long absence (one range, one confirmation); returning the second occurrence of a repeated autumn hour as a
slot (two instants for one wall-clock time); `appointments.cancel` for the seam cancellations (the action's
permission already decides); undoing a final status (Later).

### D67 — Appointment screens
`ACCEPTED` (implements D66 on the client; follows D53, D62, D63, D64, D65; decided by the owner on 2026-11-06)

- **Access (UX only, the API decides).** An "Appointments" header link after Patients with
  `appointments.read` **or** `appointments.book` in any clinic (`canInAny`). Every clinic selector offers only
  clinics where the user holds the page's permission (from `/me`, `clinicsWith`). `clinicPermissionInAnyGuard`
  takes several permissions (any one passes). Routes: `/appointments` (read or book), `/appointments/new`
  (book), `/appointments/:reference` (read), `/appointments/:reference/reschedule` (reschedule).
- **Booking needs `patients.read`** (the patient search and the chosen patient's `GET` need it): without it the
  page says so and shows no form. "New patient" shows only with `patients.create`.
- **A booker without `appointments.read`:** the day view offers clinics with `read`; with none it shows a note
  and the Book button. After a booking, a user without `read` in that clinic stays on a fresh booking page
  (`?clinic=`) with the toast (as D63); everyone else goes to the day view. The appointment and reschedule pages
  load the appointment first, so they need `read` too, besides their own permission.
- **Day view** `/appointments?clinic=&date=&doctor=`: clinic (default: the first readable by UI name), Cairo date
  (default today; invalid → today), optional doctor (the clinic's **active** doctors, at most 100 with the D62
  note; changing the clinic clears it). Previous day, next day and Today work on Cairo calendar dates.
  "Find by reference": a malformed reference (not 6 characters of the reference alphabet after trim and
  upper-case) shows "not found" in place without a request; a well-formed one opens its page. Rows by start then
  id, **no header sorting and no paging (an exception to D64: one clinic's day is small)**: time (Cairo, `intl`
  'time'), doctor, patient name and phone only when the API sends them (else "Not shown"), status in words,
  reference (`dir="ltr"`, a link), "(deleted)" from the `isDeleted` flags. Table from md, cards below. Row
  actions: Reschedule and Cancel (booked, not started), Completed and No-show (booked, started), each by its
  permission in that clinic; "started" uses the browser clock. An empty day says so; "Book an appointment" (add)
  with `appointments.book` there carries clinic, date and doctor.
- **Appointment page:** reference, date and time range, doctor, clinic, patient (if sent), status, the same
  actions; 404 "not found", 403 "not allowed"; Back goes to the appointment's Cairo day in its clinic. It
  follows the route parameter (reused when only the reference changes).
- **Status dialogs** (one shared component): Cancel = `danger` with x-circle; Completed = green (`save-new`
  colours) with check-circle; No-show = `danger` with person-x. The row buttons use the same kind and icon;
  Reschedule is `edit` with calendar. `ConfirmDialog.confirmKind` takes any action kind. Each sends the
  `rowVersion`; success: a toast and a refresh; a 409 conflict or a 422 state error stays in the dialog,
  translated; closing after a refusal reloads.
- **Booking page** `/appointments/new?clinic=&doctor=&date=&patient=` (the slot is not in the URL): steps on one
  page, clinic → doctor → date (min today, Cairo) → free slots as buttons (`aria-pressed`; none: "no free times
  on this day") → patient. **Refinement of "changing an earlier step clears the later ones": clearing follows
  real dependencies only.** A new clinic clears the doctor, the date and the slot; a new doctor clears the slot
  only (the date stays, so staff can compare doctors on the same day); a new date clears the slot; **nothing
  clears the patient** (patients belong to no clinic, D44). The patient-overlap check still runs on submit.
  With exactly one bookable clinic it is chosen. Patient: a search (name or phone, D63; 300 ms debounce, Enter
  at once; first 20 with a "refine" hint), name and phone shown; "Change patient".
- **Booking errors:** `slot_taken`, `in_past`, `too_far_ahead`, `on_leave`, `off_grid` at the slot step, the slot
  cleared and the free slots read again; `doctor_not_available` at the doctor; `patient_unavailable` (400 on
  `patientId`) at the patient; the rest form-level. 409 `patient_overlap`: the D63 panel pattern (focused alert;
  date and time, doctor, clinic of each match, "and N more", or the count only) with "Book anyway"
  (`confirmPatientOverlap`) and "Cancel". Success: a toast with the reference.
- **New-patient return:** "New patient" opens `/patients/new?returnUrl=<this booking URL>`; only a
  `safeReturnUrl` whose path is `/appointments/new` is honoured (`bookingReturnUrl`). After the create the form
  returns there with `patient=<id>` added; Cancel goes back there (also without `patients.read`). Any other
  `returnUrl` is ignored.
- **Reschedule page:** the current time, a date (the appointment's Cairo date, never before today) and that day's
  free slots of the same doctor and clinic; the overlap panel; the `rowVersion` with the D53 conflict flow (Save
  disabled until Reload, which keeps the chosen date and slot); slot 422s and `slot_taken` at the slots. A final
  or started appointment shows a note and no form. Success: a toast and the day view of the new date.
- **Leave days** `/doctors/:id/leave`: a "Leave days" row action (calendar-x) on the Doctors list with
  `canIn(doctors.manage)` in any of the doctor's clinics. The page lists leave from today (Cairo) for 366 days,
  each with Remove (immediate, no dialog; a 404 "already removed" counts as removed; other errors in the row),
  and adds a range (from ≥ today, to ≥ from, at most 60 days; checked in the form and by the API). Read-only
  without `doctors.manage` in any of the doctor's clinics. 409 `leave_has_appointments`: a dialog with the count;
  confirming resends with `confirmCancelAppointments`.
- **Confirm flows on the existing screens (D66):** deleting a doctor, deactivating an assignment and deleting a
  patient: on 409 `has_future_appointments` the same dialog shows "upcoming appointments that will be cancelled:
  N" and its button becomes "Cancel the appointments and delete/deactivate", which resends with the flag. The
  stranded-hours 422 is form-level with its count; `effective_from_before_last_appointment` goes on the date.
- **Shared pieces:** `parseApiError` reads `appointmentCount` and the overlap matches (`overlaps`; phone matches
  unchanged); `core/format/cairo-date.ts` (Cairo date of an instant, calendar arithmetic, real-date check);
  icons x-circle, check-circle, person-x, calendar, calendar-x; translation scope `appointments`.
**Why:** the desk works one clinic and one day at a time; every control follows the user's clinic permissions,
and nothing the user chose is thrown away unless it no longer makes sense.
**Rejected:** header sorting and paging on the day view (a day is small and ordered by time); clearing the
patient on any step change (it depends on nothing); keeping the slot in the URL; booking without
`patients.read` (no way to choose a patient); a separate confirm page for cancellations (the dialog says how many).

---

## Open questions

O3, O4 and O5 are closed (D43, D44). O1 and O2 are deferred with the deployment
(D54) and block no feature work.

| # | Question | Status |
|---|---|---|
| O1 | Azure region — West Europe vs UAE North. Confirm Container Apps, ACR, Key Vault and Azure SQL Basic are all available there, then compare latency and price | OPEN |
| O2 | Custom domain and TLS, or the default Container Apps hostname | OPEN |
