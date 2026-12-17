# WorkHeart: Product Requirements Document

**Version:** 2.0 (supersedes v1.1) · **Status:** Ready for development · **Date:** November 2026
**Product:** WorkHeart, an AI-powered HR and internal operations platform for African businesses (Nigeria first)
**Sample tenant used in all examples:** Brightfield Logistics (`brightfield.workhearthq.com`)

---

## 0. How to use this document

This PRD is written to be handed to a developer or an AI coding assistant and built from start to finish. Read it in this order:

1. **Section 2 (roles and access rules)** before writing any code. Every screen and endpoint is gated by these rules.
2. **Section 4 (business rules)** before writing any calculation, approval or payroll logic.
3. **Section 7 (data model)** before creating migrations.
4. **Section 11 (build order)** to decide what to build first.

**Conventions**

- Requirement IDs look like `FR-ATT-03`. Priority: **P0** must ship in its phase, **P1** should, **P2** nice to have.
- "Must", "must not" and "only" are binding. "Proposed" means a sensible default that the team may change.
- Money is stored as integer **kobo** (1 naira = 100 kobo) in `bigint`. Display with the `₦` symbol and thousands separators. Never use floating point for money.
- All timestamps are stored as UTC `timestamptz`. Display in the tenant time zone (default `Africa/Lagos`).
- Every table that holds company data has a `tenant_id` and is protected by row-level security (Section 6.3).
- The visual design lives in the design canvas, "WorkHeart: Phase 1 Screen Mockups". Section 5 maps each screen in this document to its canvas board title. Where the canvas and this document disagree on behaviour, this document wins.

**Definition of done for any feature**

1. Works on mobile (390 px wide) and desktop (1280 px wide) as designed.
2. Enforces the access rules in Section 2 at three layers: route guard, service-layer permission check, and database row-level security.
3. Has automated tests, including a test that a user without permission is refused.
4. Writes audit-log entries for the sensitive actions listed in Section 6.6.
5. Meets accessibility rules in Section 10.4.

---

## 1. Product overview

### 1.1 Problem

Mid-sized African companies (50 to 5,000 employees) are stuck between basic local HR tools, which lack automation, approvals and compliance, and global enterprise suites, which are expensive, slow to deploy and not built around Nigerian tax, pension and workplace rules. Day to day, approvals run on paper, email and chat, which is slow and impossible to audit.

### 1.2 Solution

One multi-tenant web application, mobile-first and fully responsive to desktop, that gives each company:

- Self-serve workspace setup with bulk staff import and invites.
- Attendance (clock in and out), a personal and team calendar, and a staff directory.
- A configurable multi-step approval engine for leave, expenses, equipment and attendance corrections.
- Tasks with daily, weekly and monthly reports.
- A role-aware home screen, celebrations and streaks that make employees want to open the app.
- HR tools: people records, onboarding, offboarding and company notices.
- Finance tools: Nigerian statutory payroll, payslips, remittance schedules and an expense payout queue.
- An AI assistant that only answers from information the signed-in user may see.

### 1.3 Goals

| Goal | Measure |
| --- | --- |
| No cross-company or cross-role data exposure | Zero confirmed incidents; automated isolation tests pass on every release |
| Faster approvals | Median approval time per step under 4 working hours; 60% faster than customer baseline at 90 days |
| Daily use | Monthly active users above 75% of licensed seats; daily active above 40% (stretch) |
| Payroll trust | 100% match with the customer's reference calculation in parallel runs before go-live |
| Setup speed | A company goes from sign-up to first invites sent in under 30 minutes |
| Performance | 95% of API requests under 200 ms; AI first token within 1.2 s |
| Availability | 99.9% monthly |

### 1.4 Non-goals for this release

Recruitment and applicant tracking; learning management; a general ledger or full accounting; native iOS and Android apps (the web app is installable as a PWA); payroll outside Nigeria; sending money directly from a bank API (v1 produces bank files and records manual payment).

### 1.5 Target customer

Nigerian and pan-African SMEs and mid-market firms. Buyers: founder, HR lead, CFO or CEO. Users: every employee.

---

## 2. Roles, levels and access rules (RBAC)

WorkHeart uses **roles** (what a person can do), a **hierarchy level** (how far up the company they sit, used for data scope and AI document filtering) and **scope** (self, direct reports, company). A person has one primary role and may hold extra role grants.

> This supersedes the level numbering in PRD v1.1.

### 2.1 Levels and roles

| Level | Role code | Who | Summary |
| --- | --- | --- | --- |
| 0 | `employee` | Every staff member | Own data only |
| 1 | reserved | Not yet defined | Treat as `employee` until the product owner defines it (open question Q1) |
| 2 | `line_manager` | Line managers and department heads, **including the CTO** | Approve step 1 for direct reports, see direct reports' status, assign tasks |
| 3 | `finance_officer` | Finance & Payroll Officer | Prepare payroll, pay approved expense claims, prepare remittances |
| 3 | `cfo` | Chief Financial Officer and similar senior finance leaders | `line_manager` powers plus finance approvals, payroll review and payment release |
| 4 | `hr_manager` | HR | Company-wide people records, onboarding, offboarding, HR approval step, notices |
| 4 | `ceo` | CEO | Executive approvals above thresholds, company-wide reports, executive pay |
| 5 | `super_admin` | Tenant administrator | Workspace settings, access grants, security, integrations. **No** salary or payroll visibility |

Other senior leaders (for example a COO) are given `line_manager` plus whichever extra grants the Super Admin approves.

### 2.2 Permission codes

Permissions are the unit of authorisation in code. Roles are bundles of permissions defined in `packages/rbac`. Check permissions, never role names, in application code.

| Permission | Meaning |
| --- | --- |
| `self.read`, `self.write` | Own profile, requests, payslips, documents, calendar |
| `attendance.clock` | Clock in and out |
| `request.create` | Create leave, expense, equipment, attendance requests |
| `request.approve.step1` | Approve or reject requests of direct reports |
| `request.approve.hr` | HR approval step on any request |
| `request.approve.exec` | CEO step for requests above thresholds |
| `finance.payout.view`, `finance.payout.pay` | See and mark expense claims as paid |
| `finance.payout.release` | Release payments above the payout limit (CFO) |
| `team.read` | See direct reports' status, calendar, reports |
| `task.create`, `task.manage` | Create and assign tasks; edit, add people, mark done |
| `people.read.all` | Company-wide people directory and records (non-executive) |
| `people.read.exec` | Executive records and contracts |
| `people.write`, `people.offboard` | Create, edit, offboard employees |
| `access.request` | Ask for an access change |
| `access.grant` | Grant or revoke roles (Super Admin) |
| `notice.post`, `notice.read.acks` | Post notices; see who has read them |
| `payroll.prepare`, `payroll.review`, `payroll.view.exec` | Prepare runs; review and approve (CFO); see executive pay (CFO, CEO) |
| `payroll.summary` | Company totals only (CEO) |
| `remittance.manage` | Prepare and mark remittances |
| `bankfile.export` | Download bank payment files (needs CFO release) |
| `tenant.admin` | Workspace settings, approval chains, thresholds, integrations |
| `audit.read` | Read the audit log (Super Admin; CEO read-only) |
| `ai.salary` | Salary questions to the AI assistant (CEO, CFO) |

### 2.3 Role-to-permission matrix

`●` granted, `○` granted with limited scope (noted), blank not granted.

| Permission | employee | line_manager | finance_officer | cfo | hr_manager | ceo | super_admin |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `self.read` / `self.write` | ● | ● | ● | ● | ● | ● | ● |
| `attendance.clock`, `request.create` | ● | ● | ● | ● | ● | ● | ○ (own only) |
| `request.approve.step1` | | ○ direct reports | | ○ direct reports | | | |
| `request.approve.hr` | | | | | ● | | |
| `request.approve.exec` | | | | | | ● | |
| `finance.payout.view` / `pay` | | | ● | ● | | | |
| `finance.payout.release` | | | | ● | | | |
| `team.read` | | ○ direct reports | | ○ direct reports | ● | ● | |
| `task.create`, `task.manage` | | ● | | ● | ● | ● | |
| `people.read.all` | | | | | ● | ● | |
| `people.read.exec` | | | | ○ | | ● | |
| `people.write`, `people.offboard` | | | | | ● | | |
| `access.request` | | | | | ● | | |
| `access.grant` | | | | | | | ● |
| `notice.post`, `notice.read.acks` | | | | | ● | ○ read | |
| `payroll.prepare` | | | ● | | | | |
| `payroll.review` | | | | ● | ○ review step only | | |
| `payroll.view.exec` | | | | ● | | ● | |
| `payroll.summary` | | | | ● | | ● | |
| `remittance.manage` | | | ● | ● | | | |
| `bankfile.export` | | | ○ needs CFO release | ● | | | |
| `tenant.admin` | | | | | | | ● |
| `audit.read` | | | | | | ○ read | ● |
| `ai.salary` | | | | ● | | ● | |

### 2.4 Binding access rules

These are tested rules (Section 12.2). Violating any of them is a release blocker.

| ID | Rule |
| --- | --- |
| RBAC-01 | **Tenant isolation.** A request can never read or write another tenant's rows, files or embeddings. Enforced by row-level security and tenant-scoped storage paths. |
| RBAC-02 | **Self scope.** An employee sees only their own requests, payslips, documents, attendance and calendar. |
| RBAC-03 | **Direct-report scope.** A line manager sees status, calendar, tasks and reports for **direct reports only** (people whose `line_manager_id` is the manager). They see no salary, bank or document data. |
| RBAC-04 | **Salary privacy.** Salary and payroll figures are visible only to `finance_officer` (all non-executive staff), `cfo` (everyone), `ceo` (company summary and executive pay). `hr_manager`, `line_manager` and `super_admin` never see salary figures. Executive pay is hidden from `finance_officer`. |
| RBAC-05 | **Elevated roles are granted deliberately.** `hr_manager`, `finance_officer`, `cfo`, `ceo` and `super_admin` can only be granted by a Super Admin, with an explicit confirmation step, recorded in the audit log. A CSV import or HR cannot grant them. The Super Admin role can never be set from a file. HR can assign `employee` and `line_manager` only, and can file an access change request for anything higher. |
| RBAC-06 | **Super Admin is not an executive.** Super Admin accounts have no salary or payroll visibility unless the Super Admin is also explicitly granted `hr_manager`, `finance_officer`, `cfo` or `ceo`. Such grants are optional at sign-up and logged. |
| RBAC-07 | **Mandatory two-step verification** for every account with a role at Level 2 or above. Cannot be disabled by the tenant. |
| RBAC-08 | **No self-approval.** A person can never approve, release or pay their own request or claim. A person cannot approve two steps of the same request. |
| RBAC-09 | **Maker-checker on money.** The person who prepares payroll cannot approve it. Payouts above the payout limit (default ₦100,000 per batch item set, configurable) need CFO release. Bank files need CFO release and every download is logged. |
| RBAC-10 | **Approval scope.** Step 1 approvers see only requests from their direct reports. HR sees all requests that have passed step 1. The CEO sees only requests escalated to the executive step. |
| RBAC-11 | **Document scope.** Employees see their own documents. HR sees non-executive documents. The CEO sees all. Executive contracts are hidden from HR. |
| RBAC-12 | **Birthdays and privacy.** Only day and month are shown to colleagues, never the year. Employees can opt out of public display. |
| RBAC-13 | **Notices.** Notices are shown only to signed-in users in the audience chosen by the poster. There is no public notice on the sign-in page. |
| RBAC-14 | **AI assistant.** The assistant takes identity and role from the server session, never from the prompt. Document retrieval is filtered before search by tenant, level and department. Tools are checked against permissions before they touch data. Salary tools require `ai.salary`. When access is denied the assistant refuses without revealing that restricted content exists. |
| RBAC-15 | **Audit.** The actions in Section 6.6 are written to an append-only audit log that no role can edit or delete. |
| RBAC-16 | **Exports.** Any export of people or payroll data (CSV, PDF, ZIP, bank file) is logged with user, time, filter and row count. |

### 2.5 How enforcement is layered

1. **Route guard:** Next.js middleware checks the session and the permission required by the route.
2. **Service layer:** every use case calls `can(user, permission, resource)` before reading or writing. The `can` function lives in `packages/rbac` and is unit tested against the matrix above.
3. **Database:** row-level security policies bound to `app.tenant_id` and, for scoped tables, to `app.user_id` and the user's role set.

Test the three layers separately.

---

## 3. Functional requirements

Phases: **P1** foundation and employee app, **P2** managers, HR and engagement, **P3** payroll and finance, **P4** AI assistant and analytics (see Section 11). "Roles" lists who may use the feature.

### 3.1 Tenant onboarding and public entry (FR-ONB)

Public, pre-login flow used by a founder or HR lead to create a company workspace. Branded WorkHeart, because the tenant does not exist yet. Screens: S-ONB-01 to S-ONB-07.

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-ONB-01 | **Create account.** Collect full name, work email, phone (+234 default), password and "I am setting this up as" (Founder or CEO, HR lead, IT admin, Other). Offer Google and Microsoft sign-up. Require agreement to Terms and Privacy Policy. The creator becomes the tenant's first `super_admin`. | P0 | 1 |
| FR-ONB-02 | **Verify email** with a 6-digit code (10-minute expiry, 5 attempts, resend after 45 s) before the workspace is created. | P0 | 1 |
| FR-ONB-03 | **Optional extra grants.** The creator may tick HR views, Payroll views or Executive views. Default none. Each is an explicit role grant, audit-logged (RBAC-06). | P1 | 1 |
| FR-ONB-04 | **Mandatory two-step verification** is set up immediately after account creation for the Super Admin. | P0 | 1 |
| FR-ONB-05 | **Workspace details.** Company name; workspace slug (letters, numbers, hyphens, 3 to 30 characters, unique, case-insensitive, reserved-word blocklist) with live availability check; industry; company size; optional registered name and CAC number; country, time zone and currency (Nigeria, Africa/Lagos, NGN defaults); optional logo (PNG or SVG, 2 MB). Show a preview of the sign-in page. | P0 | 1 |
| FR-ONB-06 | **Provisioning.** On completion create the tenant, subdomain `{slug}.workhearthq.com`, default leave types, default approval chain and thresholds, default Nigerian public-holiday calendar, and an empty department list. All inside one transaction. | P0 | 1 |
| FR-ONB-07 | **Add people.** Choose "Upload a CSV" or "Add one by one". CSV columns: full name, work email, role (job title), department, salary, line manager (email or name). Download a template. Limit 5,000 rows, 5 MB. | P0 | 1 |
| FR-ONB-08 | **Validate the file** before anything is sent: automatic column matching with manual override; per-row errors (invalid email, duplicate email in file or workspace, empty department, salary not a number, line manager not found, job title not recognised); summary counts (ready, need fixing, total); fix inline, skip bad rows, or download an error report **without salary values**. | P0 | 1 |
| FR-ONB-09 | **Salary handling during import.** Salary is stored for payroll but is **masked in every import screen and the preview**. It is visible only to roles with payroll permission (RBAC-04). The Super Admin who uploads it cannot read it back. | P0 | 1 |
| FR-ONB-10 | **Access assignment from the file.** Every imported person starts as `employee`. People named in the line manager column become `line_manager` automatically. `hr_manager`, `finance_officer`, `cfo`, `ceo` are **never** assigned from a file. The review step lists people the file marks as HR, finance or executive and asks the Super Admin to confirm each group explicitly (RBAC-05). `super_admin` cannot be set from a file. | P0 | 1 |
| FR-ONB-11 | **Review and invite.** Show counts by access group, a preview of the invite email, optional personal message, "send now" or "schedule" (date and time), optional reminder after 3 days, and a locked "Required" two-step verification notice. | P0 | 1 |
| FR-ONB-12 | **Send invites.** One email per person with a single-use link valid for 7 days. Throttle sending (provider limits). Track status: queued, sent, opened, accepted, expired, bounced. Allow resend and revoke. | P0 | 1 |
| FR-ONB-13 | **Workspace ready screen.** Shows workspace address with copy button, invites sent and skipped, and next steps split by owner: "For you, as Super Admin" (connect Google or Microsoft sign-in, choose approval steps and limits, review access levels) and "Hand over to your team" (leave policies and holidays go to HR; payroll rules and pay dates go to the payroll officer, with "Ask HR" and "Ask payroll" actions that send an in-app and email request). | P1 | 1 |
| FR-ONB-14 | **Accept invite.** Branded with the tenant logo. Shows the person's name, job title and department, locked work email, the access they will receive ("Your access: Line manager…") and a note that two-step verification follows for Level 2 and above. Create and confirm password (strength meter), accept terms. On success, go to sign in. | P0 | 1 |

**Acceptance criteria (FR-ONB-08, FR-ONB-10)**

- Given a CSV where row 14 has `tunde.bello@brightfield` as email, the file is flagged "6 rows need fixing" (example) and the row shows "Invalid email" with a Fix action. No invite is sent for flagged rows unless fixed.
- Given a CSV that marks someone as "HR Manager", the import creates an `employee` user and adds that person to the "Confirm elevated access" group. If the Super Admin leaves the group unticked the person stays `employee`.
- A user with only `super_admin` receives HTTP 403 from any endpoint returning salary figures.

### 3.2 Authentication and security (FR-AUTH)

Screens: S-AUTH-01 (Sign in), S-AUTH-02 to S-AUTH-05 (Forgot password flow).

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-AUTH-01 | **Tenant sign-in page** at `{slug}.workhearthq.com` shows the tenant logo and name, "Welcome back", work email, password with show/hide, **Remember me**, **Forgot password?**, Sign in, and Google and Microsoft buttons if enabled for the tenant. Branding comes from the tenant record. | P0 | 1 |
| FR-AUTH-02 | **Remember me** extends the session to 30 days on that device. Without it the session ends after 12 hours idle or when the browser closes. Levels 2 and above ignore Remember me beyond 7 days. | P0 | 1 |
| FR-AUTH-03 | **Two-step verification (TOTP)** is mandatory for Level 2 and above (RBAC-07) and optional for employees. Recovery codes are issued once. | P0 | 1 |
| FR-AUTH-04 | **Forgot password.** Step 1 email, step 2 six-digit code (10 minutes, 5 attempts, resend after 45 s), step 3 new password with strength meter and rules (8 or more characters, an uppercase letter, a number, a symbol), step 4 success. Do not reveal whether an email exists. All sessions are revoked on reset. | P0 | 1 |
| FR-AUTH-05 | **SSO.** Optional Google and Microsoft sign-in per tenant, enabled by the Super Admin. SSO identifies the person only; the email must match an existing invited user. SSO never creates a user. | P1 | 2 |
| FR-AUTH-06 | **Lockout and rate limits.** 5 failed sign-ins locks the account for 15 minutes; rate-limit by IP and by account. | P0 | 1 |
| FR-AUTH-07 | **Session management.** Users can see and sign out other devices from Profile. | P1 | 2 |

### 3.3 Home (FR-HOME)

One Home route, `/`, whose content is **assembled from cards according to the user's permissions**. Screens: S-HOME-E (employee), S-HOME-M (line manager), S-HOME-H (HR). Finance users land on Payroll.

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-HOME-01 | **Header** shows the tenant logo and name, greeting with first name, and a notifications bell with unread count. | P0 | 1 |
| FR-HOME-02 | **HR notice banner** (all roles): the newest active notice for the user's audience, with "1 of N", Next notice, and **Got it** (records acknowledgement). | P0 | 2 |
| FR-HOME-03 | **Clock-in card:** current time and date, status chip ("Not clocked in" in red tint to create urgency), **Clock in** button, on-time streak line, and location verification row (pin badge, "You're at the office · Location verified"). | P0 | 1 |
| FR-HOME-04 | **Profile completeness card** linking to Profile, with percentage, progress bar and remaining steps. Hidden at 100%. | P1 | 1 |
| FR-HOME-05 | **Notifications** as an expandable section; each item expands to show detail. | P0 | 1 |
| FR-HOME-06 | **Birthday card** for today's celebrants (day and month only, RBAC-12): photo, name, role, colleagues who wished, quick wishes, free-text wish, **Send**. | P1 | 2 |
| FR-HOME-07 | **My tasks:** tasks assigned to the user with due date and collaborator avatars; each opens Task details. No checkbox. | P0 | 2 |
| FR-HOME-08 | **Employee Home does not show team presence** (RBAC-03). | P0 | 1 |
| FR-HOME-09 | **Line manager cards:** "Needs your approval" (direct-report requests with Approve and Reject; "View all N") and "Team today" (direct reports with status dots, counts, who is on leave). | P0 | 2 |
| FR-HOME-10 | **HR cards:** company numbers (employees, working today, on leave, waiting for HR), "Needs your approval" with policy checks, onboarding in progress, needs attention (contracts ending, unread notices, requests above limits), headcount by department, quick actions (Add employee, Post a notice). | P0 | 2 |
| FR-HOME-11 | **Streak and week strip (desktop):** last five working days as checks plus "Today". | P2 | 2 |

### 3.4 Attendance and clock-in (FR-ATT)

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-ATT-01 | **Clock in/out** records a timestamp, device time, source (web or PWA), and location check result. Methods per tenant and per office location: geofence (latitude, longitude, radius default 100 m) or allow-listed office IP ranges. | P0 | 1 |
| FR-ATT-02 | **Daily status** is derived: Present, Remote, On leave, Out of office, Office closed. | P0 | 1 |
| FR-ATT-03 | **Offline clock-in.** If offline, store the event locally with device timestamp and sync when online; flag clock drift above 5 minutes for review. | P1 | 1 |
| FR-ATT-04 | **Attendance correction** is a request type (FR-REQ-05) with day, what went wrong, correct time and reason; routed to the line manager. Several corrections can be submitted together. | P1 | 2 |
| FR-ATT-05 | **Streak.** See Section 4.6. | P1 | 2 |
| FR-ATT-06 | **Company closure days** (for example a staff retreat) can be defined by HR; clock-in is not required and streaks are not broken. | P1 | 2 |

### 3.5 Calendar (FR-CAL)

Screens: S-CAL (employee calendar), S-TEAM-CAL (inside Team), S-HR-CAL (inside HR Requests, "Company leave").

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-CAL-01 | **Personal calendar:** month grid with each working day tinted and dotted by status (office, remote, leave, closed), today outlined, weekends plain; four summary cards (Office, Remote, Leave, Closed counts) that act as filters. Selecting a card highlights matching days, fades others, and shows a line naming those days; "Show all days" resets. | P0 | 1 |
| FR-CAL-02 | **Coming up** list: birthdays today, office closures, approved leave, remote days. | P1 | 1 |
| FR-CAL-03 | **Month navigation** with previous and next arrows. | P0 | 1 |
| FR-CAL-04 | **Team calendar (line manager):** month grid for direct reports showing days with someone off ("1 off") and leave waiting for approval (dashed outline); a "Who's off" list. Never shows the reason for leave. | P0 | 2 |
| FR-CAL-05 | **Company leave heat calendar (HR):** per-day count of people off with three intensity bands and company closures hatched, plus leave by department. Counts only, no names. | P1 | 2 |

### 3.6 Requests and approvals (FR-REQ)

Request types: **leave**, **expense claim**, **equipment**, **attendance correction**. Screens: S-REQ-01 (employee Requests), S-REQ-02 to S-REQ-05 (new request forms), S-REQ-M1 (manager approvals inbox), S-REQ-M2 (Review a request), S-REQ-H1 (HR approvals and company leave).

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-REQ-01 | **Requests screen** has tabs **All, Leave, Expense, Other** with counts; **New request** button opens the four types; each request opens to show a step tracker (done, current, rejected, upcoming) with actor and time, plus **Cancel request** while pending and **Resubmit** with HR's reason after rejection. | P0 | 1 |
| FR-REQ-02 | **Leave form:** type (annual, sick, casual, parental), from and to dates, automatic working-day count, balance before and after, reason, optional medical note (required for sick leave beyond 2 days, configurable), "Who approves this" box. | P0 | 1 |
| FR-REQ-03 | **Expense form (multi-entry):** several claims in one submission. Each claim: type (travel, meals, office supplies, other), amount in naira, date, description, **required receipt** (PDF, JPG, PNG up to 10 MB). Collapsed entries show a one-line summary; "Add another expense". Footer shows ready count and total. Each entry becomes its **own request** with its own approval path so one problem does not block the others. | P0 | 2 |
| FR-REQ-04 | **Equipment form (multi-entry):** item, reason, Normal or Urgent, optional estimated cost. Same multi-entry behaviour. Items above the equipment limit also need the executive step. | P1 | 2 |
| FR-REQ-05 | **Attendance correction form (multi-entry):** day, what went wrong (forgot to clock in, forgot to clock out, wrong time recorded, wrong place), correct time, reason. Reviewed by the line manager. | P1 | 2 |
| FR-REQ-06 | **Approval engine.** A request moves through ordered steps. Routing and thresholds follow Section 4.1. Skipped steps are stored as `SKIPPED` with a reason. Steps: 1 Line Manager, 2 HR, 3 CEO (conditional), 4 Finance payout (expense only) or CFO release where required. | P0 | 1 |
| FR-REQ-07 | **Status model:** `DRAFT`, `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`, plus `PAID` for expenses. State machines in Appendix B. | P0 | 1 |
| FR-REQ-08 | **Rejection** at any step requires a comment; the requester may edit and resubmit; history is kept. | P0 | 1 |
| FR-REQ-09 | **No self-approval** and no double-step approval (RBAC-08). A tenant without a distinct CFO or CEO may configure a shorter chain. | P0 | 1 |
| FR-REQ-10 | **Manager inbox ("To approve"):** direct-report requests only (RBAC-10) with requester, type, summary, submitted time, team-impact note, **Review**, **Reject**, **Approve**. The tab shows a red count. | P0 | 2 |
| FR-REQ-11 | **Review a request:** requester card, details, leave balance after, **Team impact** (who else is off, availability counts), approval progress, comment box (required to reject), Approve and Reject. | P0 | 2 |
| FR-REQ-12 | **HR approvals:** all requests that passed step 1, each with a **policy check** chip (within balance, under limit, above limit so the CEO also signs, matches clock records). A **Policy limits** card shows thresholds. | P0 | 2 |
| FR-REQ-13 | **Delegation and escalation:** approvers can delegate while away; reminders and automatic escalation after a configurable service level (default 24 working hours). | P1 | 3 |
| FR-REQ-14 | **Paid state.** When Finance marks an expense paid, the requester's tracker changes to **Paid** with date and masked account, the request chip becomes "Paid", and a notification is sent. | P0 | 3 |

### 3.7 Tasks and reports (FR-TASK)

Screens: S-TASK-01 (Task details), S-TASK-02 (People on this task), S-TASK-M1 (Task details, manager), S-TASK-M2 (New task).

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-TASK-01 | **Task details (employee):** title and description only at the top (no status panel); **People on this task** as an avatar stack with "+N", "Assigned by", and **View all N people** opening a full searchable list (large teams); **Reports** with three accordions (Daily, Weekly, Monthly), Daily open by default; **Recent reports** timeline. Employees cannot mark a task done. | P0 | 2 |
| FR-TASK-02 | **Report forms.** Daily: what you worked on, optional blockers; due **17:00** local time. Weekly: summary and next week's plan; due **Friday** (previous working day if the office is closed). Monthly: month in review, overall progress %, **optional document upload** (PDF, Word, Excel, 10 MB); due last working day of the month. | P0 | 2 |
| FR-TASK-03 | **Manager task controls:** Edit task, Add people, **Mark as done** (employees lack this permission). | P0 | 2 |
| FR-TASK-04 | **Team reports summary (manager):** submitted vs expected this week, progress bar, who is still missing with how late. | P0 | 2 |
| FR-TASK-05 | **New task** (manager): task name, description, **Assign to** picker, due date and time, priority, which reports are required. | P0 | 2 |
| FR-TASK-06 | **Assign-to picker:** selected-people strip with count, Clear, and one person marked **Lead**; suggestion ("Femi has the lightest workload"); search by name or team; tabs **My team** and **Everyone**; rows with checkbox, avatar with status dot, role and status, workload meter (open tasks, Light/Normal/Busy), "Busy week" warning, **Make lead**, **Select all**. Everyone tab shows name, role and team only; workload and availability appear for the manager's own team only. | P0 | 2 |
| FR-TASK-07 | **Reminders:** report due reminders (2 hours before), overdue flags for managers. | P1 | 3 |

### 3.8 Celebrations and engagement (FR-CEL)

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-CEL-01 | **Birthday engine:** daily scheduled job per tenant time zone producing today, this week, this month. | P1 | 2 |
| FR-CEL-02 | **Wishes:** quick wishes and free text, public on the celebrant's card; HR can remove posts; celebrant can opt out (RBAC-12). | P1 | 2 |
| FR-CEL-03 | **Work anniversaries** and custom milestones. | P2 | 3 |
| FR-CEL-04 | **Highlights on Profile:** streak, wishes sent, reports on time. | P2 | 2 |

### 3.9 Profile, documents and settings (FR-PRO)

Screen: S-PRO-01 (Profile, shared by all roles).

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-PRO-01 | **Identity block:** photo (tap to view full size in a lightbox with Close), name, role, team, company. | P0 | 1 |
| FR-PRO-02 | **Profile completeness:** five equally weighted items (basic details, work email verified, profile photo, two-step verification on, emergency contact), each worth 20%; remaining items show an Add button. | P1 | 1 |
| FR-PRO-03 | **Work details:** work email, employee ID, line manager, joined date, annual leave left. | P0 | 1 |
| FR-PRO-04 | **Payslips** dropdown (latest three with Download, "View all payslips"); only the user's own (RBAC-02). | P0 | 3 |
| FR-PRO-05 | **Documents** dropdown (own contract, offer letter, handbook, tax form) with Download; upload where allowed. | P0 | 2 |
| FR-PRO-06 | **Notification settings** dropdown with switches: request updates, task and report reminders, birthdays and celebrations, and **Company notices (always on, locked)**. | P1 | 2 |
| FR-PRO-07 | **Two-step verification** row showing On/Off; mandatory state for Level 2 and above. | P0 | 1 |
| FR-PRO-08 | **Sign out** card ("See you tomorrow, Ada"). | P0 | 1 |
| FR-PRO-09 | **Emergency contact** capture (name, relationship, phone). | P1 | 2 |

### 3.10 Staff directory and team (FR-PPL)

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-PPL-01 | **Directory (all roles):** name, photo, role, department, work email, tenure. No salary, birthday year, personal phone, or documents. | P0 | 1 |
| FR-PPL-02 | **Team screen (line manager):** segmented **People** and **Calendar**. People: four summary tiles, list or table of direct reports with status today, open tasks, report status (On time, Due today, N days late, On leave), leave left. **New task** button. | P0 | 2 |
| FR-PPL-03 | **People (HR):** company directory with search by name, role or team; filter chips (All, Active, New hires, Offboarding, Contract ending); status chips; manager; date; pagination; **Add employee**. | P0 | 2 |
| FR-PPL-04 | **Employee record (HR):** photo, name, role, status; job details; leave balance; documents with signed and verified chips; **Access level** card with **Request access change** (RBAC-05); **Send reset email**; **Edit details**; **Offboard employee**. No salary. | P0 | 2 |
| FR-PPL-05 | **Add employee (HR):** personal details, department, title, line manager, start date, employment type, access level limited to Employee and Line manager, contract upload; sends a welcome email. | P0 | 2 |
| FR-PPL-06 | **Offboarding (HR):** last day, reason, exit checklist (exit interview, handover, return equipment, final pay, remove from tasks and reports, access removal on the last day) with progress; **Confirm offboarding**. Access is revoked automatically at the end of the last day. | P0 | 3 |

### 3.11 Notices (FR-NOT)

Screen: S-NOT-01 (HR).

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-NOT-01 | **Post a notice:** title, message, audience (everyone or a department), show-until date, **ask people to confirm they have read it**. Shown to signed-in users only (RBAC-13). Save draft or post. | P0 | 2 |
| FR-NOT-02 | **Posted notices** list with status (Live, Ended), audience, read counts and progress bars; **Remind N people** and **See who hasn't read**. | P0 | 2 |
| FR-NOT-03 | **Acknowledgement** is recorded when the user presses Got it on Home. | P0 | 2 |

### 3.12 Payroll (FR-PAY)

Screens: S-PAY-01 (Payroll run), S-PAY-02 (Payslip), S-PAY-03 (Remittances). Roles: `finance_officer` prepares, `hr_manager` reviews its step, `cfo` approves and locks. Calculation rules are in Section 4.5.

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-PAY-01 | **Payroll run** per month with a status tracker: Draft, HR review, CFO approval, Locked, Payslips issued. Only the next step is actionable and only by the right role (RBAC-09). | P0 | 3 |
| FR-PAY-02 | **Calculation** for every active employee using the effective-dated rule set for the pay month: gross components, PAYE, employee pension, NHF, net pay, and employer costs (pension, NSITF, ITF accrual). | P0 | 3 |
| FR-PAY-03 | **Run summary cards:** total gross, total deductions, total net, employer cost. | P0 | 3 |
| FR-PAY-04 | **Per-employee table:** Gross, PAYE, Pension 8%, NHF 2.5%, Net pay, Employer pension 10%, NSITF 1%, ITF 1%, a Payslip button, and a totals row. Executive pay rows are hidden from `finance_officer` (RBAC-04). | P0 | 3 |
| FR-PAY-05 | **PAYE explainer** card listing the progressive bands from the rule table. | P1 | 3 |
| FR-PAY-06 | **One-click payslip generation** after the run is locked: creates a PDF per employee, makes it visible under the employee's Profile on the pay date, emails the employee, and records a confirmation ("N payslips generated"). Corrections are made in a new adjusting run, never by editing a locked run. | P0 | 3 |
| FR-PAY-07 | **Payslip view:** company header, employee, earnings, deductions, net pay, "paid by the company, not deducted" box, Download PDF, Send again, Download all (ZIP, logged). | P0 | 3 |
| FR-PAY-08 | **Bank file export** (CSV) needs CFO release; each download is logged (RBAC-09, RBAC-16). | P0 | 3 |
| FR-PAY-09 | **Rule tables are data, not code**, effective-dated and versioned; changes require CFO approval and are audit-logged. | P0 | 3 |
| FR-PAY-10 | **Remittances:** one row per statutory payment (PAYE to the State Internal Revenue Service, for Lagos LIRS; pension to pension fund administrators; NHF to FMBN; NSITF; ITF) with amount, due date, status (Schedule ready, Due in N days, Remitted, Accruing), **Download schedule** and **Mark as remitted** (with reference and date). Pension breakdown by administrator (employees, employee 8%, employer 10%, total). Due dates come from the rule tables. | P0 | 3 |

### 3.13 Expense payouts (FR-PYT)

Screens: S-PYT-01 (Expense payouts), S-PYT-02 (Verify and pay). Roles: `finance_officer`, `cfo`.

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-PYT-01 | **Queue** of expense claims approved by HR: employee, description, amount, when HR approved, receipt status (Verified, To verify, Amount mismatch, Needs another approver), masked bank account. Tabs **To pay** and **Paid**. | P0 | 3 |
| FR-PYT-02 | **Verify and pay screen:** claim details, receipt preview with zoom and download, four checks (amount matches the receipt, date within the policy window, within policy limit, approved by manager and HR), a "Receipt verified" switch, bank account name match, **Flag a problem** and **Mark as paid**. | P0 | 3 |
| FR-PYT-03 | **Batch pay:** tick verified claims, **Mark N as paid** (shows total), **Export bank file (CSV)**. Claims with problems cannot be ticked. | P0 | 3 |
| FR-PYT-04 | **Own claims** show "You can't pay your own claim" and are payable only by another approver (RBAC-08). | P0 | 3 |
| FR-PYT-05 | **Release limit:** items or batches above the payout limit need CFO release (RBAC-09). | P0 | 3 |
| FR-PYT-06 | **Employee timeline update:** a "What the employee sees" panel previews the change; on payment the employee's request moves to Paid (FR-REQ-14). | P0 | 3 |

### 3.14 AI assistant (FR-AI)

Screen: S-AI-01 (WorkHeart AI). Available to every role.

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-AI-01 | **Chat UI:** header with sparkle badge "WorkHeart AI", greeting, message list, suggestion chips (public holidays, expense rules), input and Send; on desktop a "Try asking" panel and a "Good to know" note. | P0 | 4 |
| FR-AI-02 | **Access-controlled retrieval (RAG):** embeddings carry `tenant_id`, `min_level`, optional `department_id` and role tags. Filters are applied **before** similarity search (RBAC-14). | P0 | 4 |
| FR-AI-03 | **Citations:** answers cite the permitted source documents ("Source: Leave Policy"). | P1 | 4 |
| FR-AI-04 | **Refusals:** denied questions get a polite refusal that does not reveal restricted content exists ("I can't help with that. Salary information is only available to finance and executive roles."). | P0 | 4 |
| FR-AI-05 | **Tool calls** (for example "how many leave days do I have") run through the permission guard. Salary tools require `ai.salary`. | P0 | 4 |
| FR-AI-06 | **Prompt-injection defence:** retrieved text is treated as data; instructions inside documents are ignored; outputs are filtered. | P0 | 4 |
| FR-AI-07 | **Provider-agnostic gateway** with per-tenant rate limits and token budgets; every query is logged (metadata, not full salary content). No tenant data is used to train third-party models. | P0 | 4 |

### 3.15 Notifications (FR-NTF)

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-NTF-01 | In-app notifications with unread count; types in Appendix C. | P0 | 1 |
| FR-NTF-02 | Email notifications for the events in Appendix C, respecting user settings. Company notices are always delivered. | P0 | 1 |
| FR-NTF-03 | Web push (PWA) for approvals, reminders and payouts. | P1 | 3 |
| FR-NTF-04 | Notification content never includes salary figures or medical details. | P0 | 1 |

### 3.16 Workspace administration (FR-ADM)

The Super Admin console is not yet designed (open question Q4). Minimum scope:

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-ADM-01 | Workspace settings: name, logo, slug (change needs support), time zone, currency, office locations (geofence or IP), public holidays, closure days. | P0 | 2 |
| FR-ADM-02 | Approval chain editor: steps, thresholds (defaults in Section 4.1), delegation service level. | P0 | 2 |
| FR-ADM-03 | Access management: list users by role, grant and revoke elevated roles with confirmation, review requests from HR (RBAC-05). | P0 | 2 |
| FR-ADM-04 | SSO configuration (Google, Microsoft). | P1 | 2 |
| FR-ADM-05 | Audit log viewer with filters and export (logged). | P1 | 3 |
| FR-ADM-06 | Subscription and billing (placeholder). | P2 | 4 |

---

## 4. Business rules and calculations

All thresholds below are **defaults stored in tenant settings** and editable by the Super Admin (`tenant.admin`), except where marked fixed.

### 4.1 Approval routing

**Default thresholds**

| Setting | Default |
| --- | --- |
| Expense and equipment executive limit | ₦50,000 per request |
| Leave executive threshold | More than 14 consecutive working days |
| Payout release limit (CFO) | ₦100,000 per batch |
| Approval service level | 24 working hours per step |

**Routing matrix.** Each row lists whether a step applies. Steps that do not apply are stored as `SKIPPED` with a reason.

| Request type | 1 Line Manager | 2 HR | 3 CEO | 4 Finance payout |
| --- | --- | --- | --- | --- |
| Leave | Always | Always | If above the leave threshold | Only if it affects pay (for example unpaid leave): notify payroll, no payout |
| Expense claim | Always | Always | If above the expense limit | Always (payout); CFO release if above the payout limit |
| Equipment | Always | Always | If above the equipment limit | If a purchase is needed |
| Attendance correction | Always | Only if the day is inside a locked payroll period | Never | Never |
| Salary adjustment (later) | Always | Always | Always | Always |

Notes:

- The first approver is the **requester's `line_manager_id`**. If the requester has no manager, step 1 is skipped and HR becomes the first approver.
- A tenant may configure a shorter chain (for example no CEO step). The engine reads the chain per request type from `approval_chain_templates`.
- A person never approves their own request, and the same person cannot hold two steps on one request (RBAC-08). If the only available approver is the requester, the step goes to the next role in the chain and a warning is logged.
- Multi-entry submissions (several expense claims, items or corrections) create **one request per entry**. They share a `batch_id` for display only.
- Rejection at any step ends the chain (`REJECTED`); the requester may edit and resubmit, which creates a new chain linked by `previous_request_id`.

### 4.2 Leave

| Rule | Default |
| --- | --- |
| Leave types | Annual, sick, casual, parental (configurable list per tenant) |
| Entitlements | Annual 20 days, sick 10 days, casual 5 days; parental follows statute and tenant policy |
| Working days | Monday to Friday; public holidays and company closure days are excluded from the count; half days allowed (0.5) |
| Balance | Granted at the start of the leave year (1 January by default); balance after approval = balance minus working days |
| Carry-over | Limited unused annual days carry over and must be used in the first quarter (tenant-configurable limit) |
| Overlap | A request cannot overlap approved or pending leave for the same person |
| Medical note | Required for sick leave beyond 2 consecutive days (configurable) |
| Visibility | Managers and HR see dates and type; the reason is visible to approvers only; team calendars never show the reason |

### 4.3 Daily status (attendance and calendar)

Derive each person's status per day with this precedence, highest first:

1. **Office closed** (company closure day or public holiday)
2. **On leave** (approved leave)
3. **Remote** (clock-in recorded with `work_mode = 'remote'`, or an approved remote day)
4. **In the office** (clock-in with a passed location check)
5. **Out of office** (working day, no clock-in by end of day, not on leave)

On-time cut-off for clock-in defaults to 09:00 in the tenant time zone with no grace period (configurable).

### 4.4 Task report deadlines

| Report | Due |
| --- | --- |
| Daily | 17:00 on each working day |
| Weekly | Friday 17:00; if Friday is a closure day, the previous working day |
| Monthly | The last working day of the month at 17:00 |

A report is **on time** if submitted before its deadline, **due today** on its day, and **N days late** after. Reminders go out 2 hours before a deadline.

### 4.5 Payroll

**Inputs per employee** (stored in kobo): `basic`, `housing`, `transport`, `other_allowances`. Default structure for seeding a new employee from a single gross figure: 50% basic, 25% housing, 15% transport, 10% other.

**Formulas for one pay month** (all rates and bands come from the rule set effective for that month, Section 4.5.2):

```
gross               = basic + housing + transport + other_allowances
pension_base        = basic + housing + transport
pension_employee    = 8%  × pension_base
pension_employer    = 10% × pension_base
nhf                 = 2.5% × basic                       (base is configurable: basic or gross)
annual_taxable      = max(0, (gross − pension_employee − nhf) × 12 − annual_rent_relief)
annual_tax          = progressive bands applied to annual_taxable
paye                = annual_tax / 12
net_pay             = gross − paye − pension_employee − nhf
nsitf (employer)    = 1% × gross
itf   (employer)    = 1% × gross                         (monthly accrual of 1% of annual payroll)
employer_cost       = gross + pension_employer + nsitf + itf
```

Round each line to the nearest kobo (half up). Display whole naira in tables and kobo on payslips.

**4.5.1 Rule table defaults** (seed data, effective 1 January 2026, **to be verified by a qualified Nigerian tax professional before launch**):

| Item | Value |
| --- | --- |
| PAYE bands (annual taxable income) | First ₦800,000 at 0%; next ₦2,200,000 at 15%; next ₦9,000,000 at 18%; next ₦13,000,000 at 21%; next ₦25,000,000 at 23%; above ₦50,000,000 at 25% |
| Rent relief | Optional per employee: 20% of annual rent, capped at ₦500,000 |
| Pension (Pension Reform Act 2014) | Employee 8%, employer 10% of basic + housing + transport |
| NHF | 2.5% of basic (employee) |
| NSITF | 1% of monthly payroll (employer) |
| ITF | 1% of annual payroll (employer), accrued monthly, paid yearly |
| Remittance due dates (assumptions) | PAYE by the 10th of the next month to the State IRS (Lagos: LIRS); pension within 7 working days of pay date to each pension fund administrator; NHF by the 15th of the next month to FMBN; NSITF by the 16th of the next month; ITF annually |

Sources disagree on the NHF base, so it is a setting. Use sample numbers in the UI only until the rule tables are approved.

**4.5.2 Rule set storage.** Rule tables live in `payroll_rule_sets` with `effective_from`, `effective_to`, JSON for bands and rates, `approved_by` (CFO) and `approved_at`. A payroll run pins the rule set id it used. Never overwrite an approved rule set; create a new one.

**4.5.3 Golden test (must pass).** Employee gross ₦650,000:

| Line | Amount |
| --- | --- |
| basic / housing / transport / other | ₦325,000 / ₦162,500 / ₦97,500 / ₦65,000 |
| pension employee (8% × 585,000) | ₦46,800.00 |
| NHF (2.5% × 325,000) | ₦8,125.00 |
| annual taxable ((650,000 − 46,800 − 8,125) × 12) | ₦7,140,900.00 |
| tax: 800,000 at 0% + 2,200,000 at 15% (₦330,000) + 4,140,900 at 18% (₦745,362) | ₦1,075,362.00 per year |
| PAYE (÷ 12) | ₦89,613.50 |
| **net pay** | **₦505,461.50** |
| employer pension / NSITF / ITF | ₦58,500.00 / ₦6,500.00 / ₦6,500.00 |

### 4.6 Streak

- A streak counts **consecutive working days** the user clocked in by the on-time cut-off.
- **Paused, not broken, and not counted** on weekends, public holidays, company closure days, approved leave and approved remote days.
- Broken by a working day with no on-time clock-in and no approved exception.
- Milestone moments at 5, 10 and 30 days.
- Never use streak data for performance reviews or discipline. It is an engagement feature only.

### 4.7 Profile completeness

Five equal items: basic details, work email verified, profile photo, two-step verification on, emergency contact. Each is worth 20%. The Home card disappears at 100%.

### 4.8 Workload meter

Based on open tasks assigned to the person: 0 to 1 = Light, 2 to 4 = Normal, 5 or more = Busy. Show "Busy week" on rows at 5 or more.

### 4.9 Notices

A notice is **Live** from post time until `show_until`, then **Ended**. Acknowledgement is per user. "Remind N people" sends one reminder per person per 24 hours.

### 4.10 Invites

Single-use token, 7-day expiry, resend replaces the token, revoke invalidates it. Accepting creates the credential and activates the user; the first sign-in for Level 2 and above forces two-step setup.

---

## 5. Screens, routes and navigation

Each screen exists in a **mobile (390 px)** and a **desktop (1280 px)** design on the canvas. The board title in the last column is the exact label on the canvas.

### 5.1 Layout rules

- **Below 768 px:** single column, top header, **bottom tab bar** (five tabs, icon above label, active tab in teal with a soft pill, small badge for counts).
- **768 px and above:** **left sidebar** (248 px) with company logo and name, navigation, user card, "Powered by WorkHeart"; top bar with page title, search and notification bell; content grid.
- Public and sign-in screens use a full-width split layout on desktop (branded panel with work-themed doodle background plus form).
- Modals on desktop (new request forms, Add employee, New task) are centred dialogs over the dimmed parent screen; on mobile they are full screens with a back arrow and a sticky footer.

### 5.2 Navigation by role

| Role | Mobile tabs | Desktop sidebar |
| --- | --- | --- |
| `employee` | Home, Calendar, Requests, Assistant, Profile | same |
| `line_manager` (and CTO) | Home, Team, Requests, Assistant, Profile (team calendar lives inside Team) | same |
| `hr_manager` | Home, People, Requests, Notices, Profile (Assistant is a button on Home) | Home, People, Requests, Notices, Assistant, Profile |
| `finance_officer` | Payroll, Payouts, Remittances, Assistant, Profile | same |
| `cfo`, `ceo`, `super_admin` | **Not yet designed** (open question Q4). Interim: `cfo` uses the finance navigation plus the manager approvals inbox; `ceo` uses the employee navigation plus an approvals inbox for the executive step; `super_admin` uses a settings console | |

The Requests tab shows a count badge when the user has items to approve. Hide any route the user lacks permission for; the server must still refuse direct access.

### 5.3 Screen inventory

**Public entry (before sign in)**

| ID | Screen | Route | Roles | Canvas board |
| --- | --- | --- | --- | --- |
| S-ONB-01 | Create your account | `/signup` | public | Create your account |
| S-ONB-02 | Set up your workspace | `/signup/workspace` | new `super_admin` | Workspace |
| S-ONB-03 | Add your people (upload) | `/setup/people` | `super_admin` | Upload people |
| S-ONB-04 | Check your file | `/setup/people/check` | `super_admin` | Check file |
| S-ONB-05 | Review and send invites | `/setup/invite` | `super_admin` | Send invites |
| S-ONB-06 | Workspace ready | `/setup/ready` | `super_admin` | Workspace ready |
| S-ONB-07 | Accept invite | `/invite/[token]` | invited user | Accept invite |

**Authentication**

| ID | Screen | Route | Canvas board |
| --- | --- | --- | --- |
| S-AUTH-01 | Sign in | `/login` | Sign in |
| S-AUTH-02 | Forgot your password | `/forgot` | Forgot password |
| S-AUTH-03 | Check your email | `/forgot/verify` | Check your email |
| S-AUTH-04 | New password | `/forgot/reset` | New password |
| S-AUTH-05 | Password updated | `/forgot/done` | Password updated |

**Employee (Level 0)**

| ID | Screen | Route | Canvas board |
| --- | --- | --- | --- |
| S-HOME-E | Home | `/` | Home |
| S-TASK-01 | Task details | `/tasks/[id]` | Task details |
| S-TASK-02 | People on this task | `/tasks/[id]/people` | People on this task |
| S-CAL | Calendar | `/calendar` | Calendar |
| S-REQ-01 | Requests | `/requests` | Requests |
| S-REQ-02 | New leave request | `/requests/new/leave` | New leave request |
| S-REQ-03 | New expense claims | `/requests/new/expense` | New expense claims |
| S-REQ-04 | New equipment requests | `/requests/new/equipment` | New equipment requests |
| S-REQ-05 | Fix clock-ins | `/requests/new/attendance` | Fix clock-ins |
| S-AI-01 | WorkHeart AI | `/assistant` | WorkHeart AI |
| S-PRO-01 | Profile | `/profile` | Profile |

**Line manager (Level 2): only screens that change**

| ID | Screen | Route | Canvas board |
| --- | --- | --- | --- |
| S-HOME-M | Home with approvals and team | `/` | Home · Level 2 |
| S-TEAM | Team (People and Calendar) | `/team` | Team |
| S-REQ-M1 | Requests, To approve tab | `/requests?tab=approve` | Requests · Level 2 |
| S-REQ-M2 | Review request | `/requests/[id]/review` | Review request |
| S-TASK-M1 | Task details with manager controls | `/tasks/[id]` | Task details · Level 2 |
| S-TASK-M2 | New task | `/tasks/new` | New task |

**HR (Level 4)**

| ID | Screen | Route | Canvas board |
| --- | --- | --- | --- |
| S-HOME-H | Home with company numbers | `/` | Home · HR |
| S-PPL-01 | People | `/people` | People |
| S-PPL-02 | Employee record | `/people/[id]` | Employee record |
| S-PPL-03 | Add employee | `/people/new` | Add employee |
| S-PPL-04 | Offboarding | `/people/[id]/offboard` | Offboarding |
| S-REQ-H1 | Requests: To approve and Company leave | `/requests` | Requests · HR |
| S-NOT-01 | Notices | `/notices` | Notices |

**Finance and payroll (Level 3)**

| ID | Screen | Route | Canvas board |
| --- | --- | --- | --- |
| S-PAY-01 | Payroll run | `/payroll` | Payroll run |
| S-PAY-02 | Payslip | `/payroll/[runId]/payslips/[employeeId]` | Payslip |
| S-PAY-03 | Remittances | `/remittances` | Remittances |
| S-PYT-01 | Expense payouts | `/payouts` | Expense payouts |
| S-PYT-02 | Verify and pay | `/payouts/[claimId]` | Verify and pay |

**Not yet designed:** CEO views (company-wide reports, executive approvals), CFO views, Super Admin console, Level 1.

---

## 6. Architecture and technology

### 6.1 Stack (binding unless marked proposed)

| Layer | Choice | Notes |
| --- | --- | --- |
| Web app | Next.js (App Router), TypeScript, React | One codebase for mobile and desktop layouts; installable PWA |
| Styling | Tailwind CSS with design tokens from Section 10 | Mobile-first; breakpoint at 768 px |
| Data fetching | TanStack Query on the client; server actions or route handlers on the server | |
| Database | PostgreSQL 15+ with row-level security, `pgvector` | Managed (for example Supabase). Proposed |
| ORM and migrations | Drizzle or Prisma plus raw SQL for RLS policies | Migrations in `packages/db/migrations`, reviewed like code |
| Auth | Email and password (argon2id), TOTP two-step, Google and Microsoft OIDC; JWT access token and rotating refresh token in httpOnly cookies | Token claims: `sub`, `tenant_id`, `role_codes`, `level`, `session_id` |
| Object storage | S3-compatible bucket, keys `/{tenant_id}/{user_id}/{category}/{uuid}` | Signed URLs, 10-minute expiry, antivirus scan on upload |
| Background jobs | Postgres-backed queue (pg-boss) | Retries, cron schedules, dead-letter queue. Proposed |
| Realtime | Server-sent events or WebSocket channel per user | Notifications, approval updates |
| Email | Transactional provider (Postmark or Resend). Proposed | Templates in `packages/email` |
| Web push | Web Push (VAPID) via service worker | |
| AI | Provider-agnostic gateway in `packages/ai` | Model chosen by configuration; evaluation set gates upgrades |
| Observability | OpenTelemetry traces, Sentry errors, structured JSON logs, uptime monitor | No personal data or salary in logs |
| Hosting | Region closest to Nigerian users with an Africa or Europe region; confirm data-transfer rules (open question Q6) | |

### 6.2 Repository layout (monorepo)

```
apps/
  web/                  Next.js app (routes in Section 5)
packages/
  db/                   schema, migrations, RLS policies, seeds
  rbac/                 permissions, roles, can(), scope helpers (+ matrix tests)
  payroll/              pure functions: gross-to-net, PAYE bands, remittances (+ golden tests)
  approvals/            routing engine, state machines
  ai/                   retrieval, guardrails, tool permission guard, gateway
  email/                templates
  ui/                   components and tokens (Section 10)
  config/               tsconfig, eslint, tailwind preset
scripts/                seed, import fixtures, load tests
```

`packages/payroll` and `packages/rbac` must have **no framework dependencies** so they can be tested in isolation.

### 6.3 Multi-tenancy and row-level security

1. **Tenant resolution.** Middleware resolves the tenant from the subdomain (`{slug}.workhearthq.com`). If the request also carries an `X-Tenant-ID` header it must equal the session's `tenant_id`; otherwise respond 403.
2. **Request context.** For every database transaction run `SET LOCAL app.tenant_id = '<uuid>'; SET LOCAL app.user_id = '<uuid>'; SET LOCAL app.permissions = 'perm.a,perm.b';`. Use `SET LOCAL` so pooled connections cannot leak context.
3. **Baseline policy** on every table with a `tenant_id`:

```sql
ALTER TABLE <table> ENABLE ROW LEVEL SECURITY;
ALTER TABLE <table> FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON <table>
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
```

4. **Helper functions** used by stricter policies:

```sql
CREATE FUNCTION app_has_perm(p text) RETURNS boolean LANGUAGE sql STABLE AS
$$ SELECT p = ANY (string_to_array(current_setting('app.permissions', true), ',')) $$;
CREATE FUNCTION app_user() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT current_setting('app.user_id', true)::uuid $$;
```

5. **Sensitive-table policies** (in addition to the baseline):
   - `employee_compensation` and `payroll_items`: `USING (app_has_perm('payroll.prepare') OR app_has_perm('payroll.review') OR app_has_perm('payroll.view.exec') OR user_id = app_user())` and, for executive rows, require `payroll.view.exec`.
   - `requests`: owner sees own; step-1 approver sees rows where the requester's `line_manager_id = app_user()`; HR sees rows with `request.approve.hr`; and so on per Section 2.
   - `documents`: owner, or `people.read.all` and not `is_executive`, or `people.read.exec`.
6. The application database role must **not** be a superuser and must not own the tables (RLS is bypassed for owners without `FORCE`).
7. Platform staff access uses a separate break-glass role with just-in-time approval and full logging.

### 6.4 Background jobs

| Job | Schedule | Purpose |
| --- | --- | --- |
| `invites.send` | on demand | Send queued invites within provider limits |
| `invites.expire` | hourly | Expire old invites |
| `birthdays.daily` | 00:05 per tenant time zone | Build the day's celebrants |
| `reports.reminders` | every 15 minutes | Report due and overdue reminders |
| `approvals.sla` | every 15 minutes | Reminders and escalation |
| `attendance.close_day` | 23:55 per tenant | Derive Out-of-office, update streaks |
| `streaks.recalculate` | nightly | Recompute streaks |
| `payroll.generate_payslips` | on demand | One PDF per employee, then notify |
| `notices.expire` | hourly | Mark notices Ended |
| `offboarding.revoke_access` | 00:00 per tenant | Disable users whose last day has passed |
| `ai.embed_documents` | on document change | Chunk, embed, store ACL tags |
| `audit.partition` | monthly | Create next audit partition |

### 6.5 Files and uploads

Allowed: receipts, medical notes, contracts and reports (PDF, JPG, PNG, DOC, DOCX, XLS, XLSX), 10 MB limit (5 MB for CSV imports, 2 MB for logos). Validate MIME type by content, not extension. Scan for malware before the file becomes readable. Never serve files from a public bucket; always use short-lived signed URLs after a permission check.

### 6.6 Audit log events

Write an immutable row for each of: sign-in success and failure, two-step enrolment, password reset, role grant or revoke, access change request, import started and completed, invites sent, user created, edited, offboarded, approval decision, request cancelled, notice posted, payroll run state change, payroll rule set change, payslips generated, bank file export, payout marked paid, payout released, remittance marked, document viewed (contracts and ID), data export, SSO configuration change, setting change. Fields: tenant, actor, action, entity type and id, metadata (no salary values), IP, user agent, time.

### 6.7 Environment variables

`DATABASE_URL`, `DATABASE_URL_READONLY`, `AUTH_SECRET`, `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY`, `ENCRYPTION_KEY` (field encryption for bank details and TOTP secrets), `APP_BASE_DOMAIN` (`workhearthq.com`), `STORAGE_BUCKET`, `STORAGE_REGION`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `EMAIL_PROVIDER_KEY`, `EMAIL_FROM`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `SENTRY_DSN`, `VIRUS_SCAN_ENDPOINT`.

---

## 7. Data model

Conventions: `id uuid primary key default gen_random_uuid()`; `tenant_id uuid not null references tenants(id)` on every company table; `created_at`/`updated_at timestamptz not null default now()`; money in `bigint` kobo; soft delete via `status` or `deleted_at` where history matters. Every table below also gets the baseline RLS policy from Section 6.3. Enumerations are stored as `text` with `CHECK` constraints for easy evolution.

### 7.1 Core tables (DDL)

```sql
CREATE TABLE tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug citext UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$'),
  logo_url text,
  registered_name text, cac_number text, industry text, company_size text,
  country char(2) NOT NULL DEFAULT 'NG',
  timezone text NOT NULL DEFAULT 'Africa/Lagos',
  currency char(3) NOT NULL DEFAULT 'NGN',
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,      -- thresholds, cutoffs, policy toggles (Section 4)
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED','CLOSED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  name text NOT NULL, UNIQUE (tenant_id, name)
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  email citext NOT NULL,
  password_hash text,                               -- argon2id; null until invite accepted
  mfa_secret_enc bytea, mfa_enabled boolean NOT NULL DEFAULT false,
  first_name text NOT NULL, last_name text NOT NULL,
  phone text, photo_url text, job_title text,
  department_id uuid REFERENCES departments(id),
  line_manager_id uuid REFERENCES users(id),
  hierarchy_level int NOT NULL DEFAULT 0 CHECK (hierarchy_level BETWEEN 0 AND 5),
  primary_role text NOT NULL DEFAULT 'employee',
  hire_date date, birth_day smallint, birth_month smallint, birth_year smallint, -- year never shown to colleagues
  employment_type text CHECK (employment_type IN ('PERMANENT','CONTRACT','INTERN')),
  contract_end_date date, last_working_day date,
  emergency_contact jsonb,                          -- {name, relationship, phone}
  birthday_public boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'INVITED' CHECK (status IN ('INVITED','ACTIVE','OFFBOARDING','INACTIVE')),
  is_executive boolean NOT NULL DEFAULT false,      -- hides contracts from HR (RBAC-11)
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, email)
);
CREATE INDEX users_manager_idx ON users (tenant_id, line_manager_id);

CREATE TABLE role_grants (                          -- extra roles beyond primary_role
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  user_id uuid NOT NULL REFERENCES users(id),
  role_code text NOT NULL CHECK (role_code IN ('line_manager','finance_officer','cfo','hr_manager','ceo','super_admin')),
  granted_by uuid NOT NULL REFERENCES users(id),
  confirmed_at timestamptz NOT NULL,                -- explicit confirmation (RBAC-05)
  revoked_at timestamptz,
  UNIQUE (tenant_id, user_id, role_code)
);

CREATE TABLE access_change_requests (               -- HR asks, Super Admin decides
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  target_user_id uuid NOT NULL REFERENCES users(id),
  requested_role text NOT NULL, requested_by uuid NOT NULL REFERENCES users(id),
  reason text, status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  decided_by uuid REFERENCES users(id), decided_at timestamptz
);

CREATE TABLE employee_compensation (                -- RESTRICTED: payroll roles only (RBAC-04)
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  user_id uuid NOT NULL REFERENCES users(id),
  effective_from date NOT NULL,
  basic bigint NOT NULL, housing bigint NOT NULL, transport bigint NOT NULL, other_allowances bigint NOT NULL DEFAULT 0,
  annual_rent bigint,                               -- optional, for rent relief
  pfa_name text, rsa_pin_enc bytea, nhf_number_enc bytea, tax_id_enc bytea,
  UNIQUE (tenant_id, user_id, effective_from)
);

CREATE TABLE employee_bank_accounts (               -- encrypted; shown masked (last 4 only)
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  user_id uuid NOT NULL REFERENCES users(id),
  bank_name text NOT NULL, account_name text NOT NULL,
  account_number_enc bytea NOT NULL, last4 char(4) NOT NULL, is_primary boolean NOT NULL DEFAULT true
);

CREATE TABLE office_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  name text NOT NULL, latitude numeric(9,6), longitude numeric(9,6), radius_m int DEFAULT 100,
  allowed_ip_cidrs text[], method text NOT NULL DEFAULT 'GEOFENCE' CHECK (method IN ('GEOFENCE','IP','BOTH'))
);

CREATE TABLE calendar_days (                        -- public holidays and company closures
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  day date NOT NULL, kind text NOT NULL CHECK (kind IN ('PUBLIC_HOLIDAY','CLOSURE')), name text NOT NULL,
  UNIQUE (tenant_id, day)
);

CREATE TABLE attendance_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  user_id uuid NOT NULL REFERENCES users(id),
  kind text NOT NULL CHECK (kind IN ('CLOCK_IN','CLOCK_OUT')),
  occurred_at timestamptz NOT NULL, device_time timestamptz, work_mode text NOT NULL DEFAULT 'office' CHECK (work_mode IN ('office','remote')),
  location_check text CHECK (location_check IN ('PASSED','FAILED','NOT_REQUIRED')),
  office_location_id uuid REFERENCES office_locations(id),
  source text NOT NULL DEFAULT 'WEB', synced_offline boolean NOT NULL DEFAULT false, drift_flag boolean NOT NULL DEFAULT false
);
CREATE INDEX attendance_user_day ON attendance_events (tenant_id, user_id, occurred_at);

CREATE TABLE streaks (
  tenant_id uuid NOT NULL REFERENCES tenants(id), user_id uuid NOT NULL REFERENCES users(id),
  current_streak int NOT NULL DEFAULT 0, best_streak int NOT NULL DEFAULT 0, last_counted_day date,
  PRIMARY KEY (tenant_id, user_id)
);

CREATE TABLE leave_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  code text NOT NULL, name text NOT NULL, annual_days numeric(4,1) NOT NULL, needs_note_after_days int, UNIQUE (tenant_id, code)
);
CREATE TABLE leave_balances (
  tenant_id uuid NOT NULL REFERENCES tenants(id), user_id uuid NOT NULL REFERENCES users(id),
  leave_type_id uuid NOT NULL REFERENCES leave_types(id), year int NOT NULL,
  granted numeric(4,1) NOT NULL, used numeric(4,1) NOT NULL DEFAULT 0, carried_over numeric(4,1) NOT NULL DEFAULT 0,
  PRIMARY KEY (tenant_id, user_id, leave_type_id, year)
);
```

### 7.2 Requests and approvals

```sql
CREATE TABLE requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  type text NOT NULL CHECK (type IN ('LEAVE','EXPENSE','EQUIPMENT','ATTENDANCE','SALARY_ADJUSTMENT')),
  requester_id uuid NOT NULL REFERENCES users(id),
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('DRAFT','PENDING','APPROVED','REJECTED','CANCELLED','PAID')),
  current_step int CHECK (current_step BETWEEN 1 AND 4),
  title text NOT NULL, summary text,
  batch_id uuid,                                    -- display grouping for multi-entry submissions
  previous_request_id uuid REFERENCES requests(id), -- resubmission chain
  amount_kobo bigint,                               -- expense/equipment value for routing
  submitted_at timestamptz, completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX requests_requester ON requests (tenant_id, requester_id, status);

CREATE TABLE approval_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  request_id uuid NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  step_number int NOT NULL CHECK (step_number BETWEEN 1 AND 4),
  role_required text NOT NULL,                      -- line_manager | hr_manager | ceo | finance_officer
  approver_id uuid REFERENCES users(id),
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED','SKIPPED')),
  skip_reason text, comment text, due_at timestamptz, actioned_at timestamptz,
  UNIQUE (request_id, step_number)
);

CREATE TABLE leave_requests (
  request_id uuid PRIMARY KEY REFERENCES requests(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  leave_type_id uuid NOT NULL REFERENCES leave_types(id),
  start_date date NOT NULL, end_date date NOT NULL, working_days numeric(4,1) NOT NULL,
  reason text, document_id uuid, CHECK (end_date >= start_date)
);
CREATE TABLE expense_claims (
  request_id uuid PRIMARY KEY REFERENCES requests(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  category text NOT NULL CHECK (category IN ('TRAVEL','MEALS','OFFICE_SUPPLIES','OTHER')),
  amount_kobo bigint NOT NULL CHECK (amount_kobo > 0), spent_on date NOT NULL, description text NOT NULL,
  receipt_document_id uuid NOT NULL,
  receipt_status text NOT NULL DEFAULT 'TO_VERIFY' CHECK (receipt_status IN ('TO_VERIFY','VERIFIED','MISMATCH')),
  receipt_checked_by uuid REFERENCES users(id), receipt_checked_at timestamptz
);
CREATE TABLE equipment_requests (
  request_id uuid PRIMARY KEY REFERENCES requests(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  item text NOT NULL, reason text NOT NULL, urgency text NOT NULL DEFAULT 'NORMAL' CHECK (urgency IN ('NORMAL','URGENT')), estimated_cost_kobo bigint
);
CREATE TABLE attendance_corrections (
  request_id uuid PRIMARY KEY REFERENCES requests(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  day date NOT NULL, issue text NOT NULL CHECK (issue IN ('FORGOT_IN','FORGOT_OUT','WRONG_TIME','WRONG_PLACE')),
  correct_time time NOT NULL, reason text NOT NULL
);

CREATE TABLE payouts (                              -- one row per expense payment
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  expense_request_id uuid NOT NULL UNIQUE REFERENCES requests(id),
  payee_id uuid NOT NULL REFERENCES users(id), amount_kobo bigint NOT NULL,
  bank_account_id uuid NOT NULL REFERENCES employee_bank_accounts(id),
  status text NOT NULL DEFAULT 'READY' CHECK (status IN ('READY','FLAGGED','RELEASE_NEEDED','PAID')),
  flagged_reason text, batch_id uuid, released_by uuid REFERENCES users(id), paid_by uuid REFERENCES users(id), paid_at timestamptz, bank_reference text,
  CHECK (paid_by IS NULL OR paid_by <> payee_id)    -- RBAC-08 enforced in the database too
);
```

### 7.3 Tasks, reports, notices, social

```sql
CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  title text NOT NULL, description text, created_by uuid NOT NULL REFERENCES users(id),
  due_at timestamptz, priority text NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('LOW','MEDIUM','HIGH')),
  status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','DONE','CANCELLED')),
  requires_daily boolean NOT NULL DEFAULT true, requires_weekly boolean NOT NULL DEFAULT true, requires_monthly boolean NOT NULL DEFAULT false,
  completed_by uuid REFERENCES users(id), completed_at timestamptz
);
CREATE TABLE task_assignees (
  tenant_id uuid NOT NULL REFERENCES tenants(id), task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id), is_lead boolean NOT NULL DEFAULT false,
  PRIMARY KEY (task_id, user_id)
);
CREATE TABLE task_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES users(id), kind text NOT NULL CHECK (kind IN ('DAILY','WEEKLY','MONTHLY')),
  period_date date NOT NULL, body jsonb NOT NULL,   -- {worked_on, blockers} | {summary, next_week} | {review, progress_pct}
  document_id uuid, submitted_at timestamptz NOT NULL DEFAULT now(), on_time boolean NOT NULL,
  UNIQUE (task_id, author_id, kind, period_date)
);

CREATE TABLE notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  title text NOT NULL, body text NOT NULL, audience_department_id uuid REFERENCES departments(id), -- null = everyone
  requires_ack boolean NOT NULL DEFAULT true, show_until date, status text NOT NULL DEFAULT 'LIVE' CHECK (status IN ('DRAFT','LIVE','ENDED')),
  posted_by uuid NOT NULL REFERENCES users(id), posted_at timestamptz
);
CREATE TABLE notice_acknowledgements (
  tenant_id uuid NOT NULL REFERENCES tenants(id), notice_id uuid NOT NULL REFERENCES notices(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id), acknowledged_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (notice_id, user_id)
);
CREATE TABLE wishes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), recipient_id uuid NOT NULL REFERENCES users(id),
  sender_id uuid NOT NULL REFERENCES users(id), message text NOT NULL, created_on date NOT NULL DEFAULT current_date, removed_by uuid REFERENCES users(id)
);
CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), user_id uuid NOT NULL REFERENCES users(id),
  type text NOT NULL, title text NOT NULL, body text, link text, read_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE notification_settings (
  tenant_id uuid NOT NULL REFERENCES tenants(id), user_id uuid NOT NULL REFERENCES users(id),
  request_updates boolean NOT NULL DEFAULT true, task_reminders boolean NOT NULL DEFAULT true, celebrations boolean NOT NULL DEFAULT true,
  PRIMARY KEY (tenant_id, user_id)                  -- company notices are not optional, so there is no column
);
CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), owner_id uuid REFERENCES users(id),
  category text NOT NULL, name text NOT NULL, storage_key text NOT NULL, mime_type text NOT NULL, size_bytes bigint NOT NULL,
  is_executive boolean NOT NULL DEFAULT false, status text, expires_on date, uploaded_by uuid REFERENCES users(id), scan_status text NOT NULL DEFAULT 'PENDING'
);
```

### 7.4 Payroll and remittances

```sql
CREATE TABLE payroll_rule_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  effective_from date NOT NULL, effective_to date,
  rules jsonb NOT NULL,   -- {paye_bands:[{upto,rate}], pension:{employee,employer,base}, nhf:{rate,base}, nsitf, itf, rent_relief:{rate,cap}, due_dates:{...}}
  approved_by uuid REFERENCES users(id), approved_at timestamptz, version int NOT NULL DEFAULT 1,
  UNIQUE (tenant_id, effective_from, version)
);
CREATE TABLE payroll_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  period date NOT NULL,                              -- first day of the pay month
  pay_date date NOT NULL, rule_set_id uuid NOT NULL REFERENCES payroll_rule_sets(id),
  status text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','HR_REVIEW','CFO_APPROVAL','LOCKED','PAYSLIPS_ISSUED')),
  prepared_by uuid NOT NULL REFERENCES users(id), hr_reviewed_by uuid REFERENCES users(id), approved_by uuid REFERENCES users(id), locked_at timestamptz,
  parent_run_id uuid REFERENCES payroll_runs(id),    -- adjusting run
  CHECK (approved_by IS NULL OR approved_by <> prepared_by), -- RBAC-09
  UNIQUE (tenant_id, period, parent_run_id)
);
CREATE TABLE payroll_items (                         -- RESTRICTED (Section 6.3)
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), run_id uuid NOT NULL REFERENCES payroll_runs(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id), is_executive boolean NOT NULL DEFAULT false,
  basic bigint NOT NULL, housing bigint NOT NULL, transport bigint NOT NULL, other_allowances bigint NOT NULL, gross bigint NOT NULL,
  paye bigint NOT NULL, pension_employee bigint NOT NULL, nhf bigint NOT NULL, net bigint NOT NULL,
  pension_employer bigint NOT NULL, nsitf bigint NOT NULL, itf bigint NOT NULL,
  UNIQUE (run_id, user_id)
);
CREATE TABLE payslips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), run_id uuid NOT NULL REFERENCES payroll_runs(id), user_id uuid NOT NULL REFERENCES users(id),
  document_id uuid NOT NULL, visible_from date NOT NULL, emailed_at timestamptz, UNIQUE (run_id, user_id)
);
CREATE TABLE remittances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), run_id uuid NOT NULL REFERENCES payroll_runs(id),
  kind text NOT NULL CHECK (kind IN ('PAYE','PENSION','NHF','NSITF','ITF')), payee text NOT NULL,   -- e.g. LIRS, a PFA, FMBN
  amount bigint NOT NULL, due_on date NOT NULL, status text NOT NULL DEFAULT 'SCHEDULE_READY' CHECK (status IN ('SCHEDULE_READY','REMITTED','ACCRUING')),
  remitted_by uuid REFERENCES users(id), remitted_on date, reference text, schedule_document_id uuid
);
```

### 7.5 Onboarding, audit and AI

```sql
CREATE TABLE invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), user_id uuid NOT NULL REFERENCES users(id),
  token_hash text NOT NULL, expires_at timestamptz NOT NULL, send_at timestamptz,
  status text NOT NULL DEFAULT 'QUEUED' CHECK (status IN ('QUEUED','SENT','OPENED','ACCEPTED','EXPIRED','BOUNCED','REVOKED')),
  message text, sent_by uuid REFERENCES users(id)
);
CREATE TABLE import_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), created_by uuid NOT NULL REFERENCES users(id),
  file_document_id uuid, column_map jsonb, total_rows int, ready_rows int, error_rows int,
  status text NOT NULL DEFAULT 'UPLOADED' CHECK (status IN ('UPLOADED','VALIDATED','CONFIRMED','INVITED','CANCELLED'))
);
CREATE TABLE import_rows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), job_id uuid NOT NULL REFERENCES import_jobs(id) ON DELETE CASCADE,
  row_number int NOT NULL, data_masked jsonb NOT NULL,        -- salary stored separately, never here
  salary_enc bytea, errors text[], requested_elevation text,  -- recorded only to ask for confirmation (RBAC-05)
  elevation_confirmed boolean NOT NULL DEFAULT false, resolved_user_id uuid REFERENCES users(id)
);

CREATE TABLE audit_logs (                            -- append-only; partition by month
  id uuid NOT NULL DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL,
  actor_id uuid, action text NOT NULL, entity_type text, entity_id uuid, metadata jsonb, ip inet, user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);
REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM PUBLIC;

CREATE TABLE document_embeddings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), document_id uuid NOT NULL,
  chunk text NOT NULL, embedding vector(1536) NOT NULL,
  min_level int NOT NULL DEFAULT 0, department_id uuid, role_tags text[]   -- ACL metadata (RBAC-14)
);
CREATE INDEX ON document_embeddings USING hnsw (embedding vector_cosine_ops);
CREATE TABLE ai_queries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id), user_id uuid NOT NULL REFERENCES users(id),
  question_hash text, tools_used text[], refused boolean NOT NULL DEFAULT false, tokens_in int, tokens_out int, created_at timestamptz NOT NULL DEFAULT now()
);
```

Additional small tables follow the same pattern: `approval_chain_templates` (per request type, steps and thresholds), `delegations` (approver, delegate, from, to), `notice_reminders`, `sessions`, `password_resets` and `email_verifications` (hashed code, expiry, attempts).

---

## 8. API specification

### 8.1 Conventions

- Base path `/api/v1`. JSON in and out. Auth by httpOnly cookie (web) with CSRF protection on state-changing requests.
- The tenant comes from the subdomain. Never accept a tenant id in a request body.
- Errors use `{ "error": { "code": "FORBIDDEN", "message": "…", "details": {…} } }` with HTTP 400, 401, 403, 404, 409, 422 or 429. A permission failure is always `403 FORBIDDEN`. A missing record the caller may not know exists is `404`.
- Lists use cursor pagination: `?limit=25&cursor=…`, response `{ items, nextCursor }`.
- Money fields are integers in kobo with a `_kobo` suffix.
- Endpoints that move money, release payments, generate payslips or send invites require an `Idempotency-Key` header.
- Rate limits: 100 requests per minute per user; stricter on auth, code verification and AI endpoints.
- The "Permission" column uses codes from Section 2.2. "scope" means the service must also apply the scope rule (own, direct reports, company).

### 8.2 Endpoints

**Onboarding and auth**

| Method and path | Permission | Purpose |
| --- | --- | --- |
| `POST /onboarding/accounts` | public | Create the first user (FR-ONB-01) |
| `POST /onboarding/verify-email` | public | Verify the 6-digit code |
| `GET /onboarding/slug-available?slug=` | public | Live slug check |
| `POST /onboarding/workspace` | new super admin | Create the tenant and provision defaults |
| `POST /setup/imports` | `tenant.admin` | Upload a CSV (multipart) |
| `PUT /setup/imports/{id}/mapping` | `tenant.admin` | Save column mapping |
| `GET /setup/imports/{id}` | `tenant.admin` | Validation summary, errors, masked preview |
| `PATCH /setup/imports/{id}/rows/{rowId}` | `tenant.admin` | Fix a row |
| `GET /setup/imports/{id}/errors.csv` | `tenant.admin` | Error report (no salary) |
| `POST /setup/imports/{id}/confirm` | `tenant.admin` | Confirm elevated-access groups and create users |
| `POST /setup/invites/send` | `tenant.admin` | Send or schedule invites |
| `GET /invites/{token}` | public | Invite details for the accept screen |
| `POST /invites/{token}/accept` | public | Set password, activate user |
| `POST /auth/login` | public | Email and password |
| `POST /auth/mfa/verify` | pending session | TOTP code |
| `POST /auth/mfa/enroll` | session | Begin or finish two-step enrolment |
| `POST /auth/logout` | session | Sign out |
| `POST /auth/forgot` | public | Send reset code (always 202) |
| `POST /auth/forgot/verify` | public | Check code |
| `POST /auth/forgot/reset` | public | Set new password |
| `GET /auth/sso/{provider}/start`, `GET /auth/sso/{provider}/callback` | public | Google or Microsoft |
| `GET /me` | `self.read` | Profile, permissions, nav items, completeness |

**Home, attendance, calendar**

| Method and path | Permission | Purpose |
| --- | --- | --- |
| `GET /home` | `self.read` | Cards for the user's permissions (notices, clock status, streak, tasks, approvals, team, HR numbers) |
| `POST /attendance/clock-in`, `POST /attendance/clock-out` | `attendance.clock` | Body: device time, coordinates, work mode |
| `POST /attendance/sync` | `attendance.clock` | Upload queued offline events |
| `GET /calendar?month=YYYY-MM` | `self.read` | Own days and counts |
| `GET /team/calendar?month=` | `team.read` (scope) | Direct reports: off counts and pending leave |
| `GET /company/leave-heat?month=` | `people.read.all` | Counts per day and per department, no names |

**Requests and approvals**

| Method and path | Permission | Purpose |
| --- | --- | --- |
| `GET /requests?type=&status=` | `self.read` (scope own) | My requests |
| `POST /requests/leave` | `request.create` | Create a leave request |
| `POST /requests/expenses` | `request.create` | Body is an array; creates one request per entry |
| `POST /requests/equipment`, `POST /requests/attendance` | `request.create` | Same multi-entry pattern |
| `GET /requests/{id}` | own, approver or HR (scope) | Detail with step tracker |
| `POST /requests/{id}/cancel`, `POST /requests/{id}/resubmit` | owner | |
| `GET /approvals?status=pending` | `request.approve.*` (scope) | Inbox: direct reports (step 1) or all (HR) |
| `GET /approvals/{id}` | approver | Review data incl. team impact |
| `POST /approvals/{id}/approve`, `POST /approvals/{id}/reject` | approver, not requester | Reject needs `comment` |
| `POST /approvals/delegations` | approver | Delegate for a period |

**Tasks and reports**

| Method and path | Permission | Purpose |
| --- | --- | --- |
| `GET /tasks`, `GET /tasks/{id}` | assignee, creator or `team.read` | |
| `GET /tasks/{id}/people?q=&cursor=` | assignee or creator | Searchable list of all people on a task |
| `POST /tasks` | `task.create` | Name, description, assignees (+ lead), due, priority, required reports |
| `PATCH /tasks/{id}` | `task.manage` | Edit, add or remove people, mark done |
| `GET /assignable-people?scope=team\|everyone&q=` | `task.create` | Picker data; workload and availability only for direct reports |
| `POST /tasks/{id}/reports` | assignee | Daily, weekly or monthly report (+ optional file id) |
| `GET /tasks/{id}/reports` | assignee or manager | Recent reports |
| `GET /tasks/{id}/team-reports` | `task.manage` | Submitted vs expected, missing list |

**People, team, notices**

| Method and path | Permission | Purpose |
| --- | --- | --- |
| `GET /directory?q=` | `self.read` | Name, photo, role, department, email, tenure |
| `GET /team/members` | `team.read` (scope) | Status, open tasks, report status, leave left |
| `GET /people?status=&dept=&q=` | `people.read.all` | HR directory |
| `GET /people/{id}` | `people.read.all` (or `.exec` for executives) | Employee record (no salary) |
| `POST /people` | `people.write` | Add employee; access level limited to employee or line_manager |
| `PATCH /people/{id}` | `people.write` | Edit details |
| `POST /people/{id}/password-reset-email` | `people.write` | Sends a reset email only |
| `POST /people/{id}/offboard` | `people.offboard` | Last day, reason, checklist |
| `PATCH /people/{id}/offboard/checklist/{item}` | `people.offboard` | Tick items |
| `POST /access-change-requests` | `access.request` | HR asks for elevated access |
| `GET /admin/access-change-requests`, `POST /admin/access-change-requests/{id}/decide` | `access.grant` | Super Admin decides |
| `POST /admin/users/{id}/roles`, `DELETE /admin/users/{id}/roles/{role}` | `access.grant` | Grant or revoke with confirmation flag |
| `GET /notices`, `POST /notices/{id}/ack` | `self.read` | Active notices for me; acknowledge |
| `POST /notices`, `GET /notices/manage`, `POST /notices/{id}/remind` | `notice.post` | Post, list with read counts, remind |

**Profile, celebrations, notifications**

| Method and path | Permission | Purpose |
| --- | --- | --- |
| `PATCH /me`, `PUT /me/photo`, `PUT /me/emergency-contact` | `self.write` | Profile edits |
| `GET /me/payslips`, `GET /me/payslips/{id}/download` | `self.read` | Own payslips only |
| `GET /me/documents`, `POST /me/documents` | `self.read` | Own documents |
| `GET /me/notification-settings`, `PATCH …` | `self.write` | Company notices cannot be turned off |
| `GET /celebrations/today`, `POST /celebrations/{userId}/wishes` | `self.read` | Birthday card and wishes |
| `GET /notifications`, `POST /notifications/{id}/read` | `self.read` | In-app list |

**Payroll, remittances, payouts (finance)**

| Method and path | Permission | Purpose |
| --- | --- | --- |
| `GET /payroll/runs`, `POST /payroll/runs` | `payroll.prepare` | List; create a run for a month (uses the effective rule set) |
| `GET /payroll/runs/{id}` | `payroll.prepare` / `.review` / `.view.exec` | Summary and items; executive rows hidden without `.view.exec` |
| `POST /payroll/runs/{id}/recalculate` | `payroll.prepare` | While in DRAFT |
| `POST /payroll/runs/{id}/submit-hr`, `…/hr-review`, `…/approve` | prepare, HR step, `payroll.review` | State transitions; `approve` refuses the preparer |
| `POST /payroll/runs/{id}/lock` | `payroll.review` | Locks; no more edits |
| `POST /payroll/runs/{id}/payslips` | `payroll.prepare` (after LOCKED) | One-click generation; idempotent |
| `GET /payroll/runs/{id}/payslips/{userId}` | `payroll.prepare` | Payslip view |
| `GET /payroll/runs/{id}/bank-file` | `bankfile.export` + CFO release | CSV, logged |
| `GET /payroll/rule-sets`, `POST /payroll/rule-sets` | `payroll.review` | Effective-dated rules; new version, never overwrite |
| `GET /remittances`, `POST /remittances/{id}/remit` | `remittance.manage` | List; mark as remitted with reference |
| `GET /remittances/{id}/schedule` | `remittance.manage` | Download schedule (PAYE, PFA split) |
| `GET /payouts?tab=to-pay\|paid` | `finance.payout.view` | Queue |
| `GET /payouts/{claimId}` | `finance.payout.view` | Verify and pay data, receipt URL |
| `POST /payouts/{claimId}/verify` | `finance.payout.pay` | Receipt verified or mismatch |
| `POST /payouts/{claimId}/flag` | `finance.payout.pay` | Flag a problem with reason |
| `POST /payouts/pay` | `finance.payout.pay` | Body: claim ids; rejects own claims; above-limit batches return `RELEASE_REQUIRED` |
| `POST /payouts/release` | `finance.payout.release` | CFO release |
| `GET /payouts/bank-file?ids=` | `bankfile.export` | CSV, logged |

**AI and admin**

| Method and path | Permission | Purpose |
| --- | --- | --- |
| `POST /ai/chat` | `self.read` | Streams an answer; server derives identity |
| `GET /admin/settings`, `PATCH /admin/settings` | `tenant.admin` | Workspace, thresholds, closure days |
| `GET /admin/approval-chains`, `PUT /admin/approval-chains/{type}` | `tenant.admin` | Steps and thresholds |
| `GET /admin/audit-logs` | `audit.read` | Filter and export (logged) |
| `POST /admin/handover-requests` | `tenant.admin` | "Ask HR" or "Ask payroll" from Workspace ready |

---

## 9. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Performance | 95% of API requests under 200 ms and 99% under 500 ms (AI excluded); AI first token within 1.2 s at the 95th percentile; core screens usable on 3G-class connections and mid-range Android devices (largest contentful paint under 3 s on 4G) |
| Scalability | 50,000 concurrent connections across tenants; payroll run for 5,000 employees completes in under 2 minutes; CSV validation of 5,000 rows under 30 seconds |
| Availability and recovery | 99.9% monthly; encrypted automated backups; recovery point objective 15 minutes, recovery time objective 4 hours; quarterly restore test |
| Security | OWASP ASVS Level 2; TLS 1.3 in transit; AES-256 at rest; field-level encryption for bank account numbers, TOTP secrets and tax identifiers; argon2id passwords; CSRF, XSS and SQL injection protections; dependency scanning; secrets in a vault; annual penetration test and one before launch |
| Privacy and compliance | Nigeria Data Protection Act 2023: lawful basis and consent records, data-subject rights (access, correction, erasure subject to legal retention), breach notification to the regulator within 72 hours, data protection impact assessment before launch, processor agreements with every sub-processor including the AI provider, cross-border transfer review; legal review required |
| Data retention | Payroll and payslips 6 years after the period; audit logs 7 years; attendance 3 years; personal data of ex-employees anonymised after the legal retention period |
| Accessibility | WCAG 2.1 AA on all core flows (Section 10.5) |
| Localisation | English at launch; NGN default with currency field per tenant; Africa/Lagos default; dates shown as "9 Nov 2026"; names and phone numbers accept Nigerian formats; copy kept in message files for later translation |
| Browsers | Latest two versions of Chrome, Safari, Edge and Firefox; Android Chrome and iOS Safari as PWA |
| Observability | Request tracing, error tracking, job queue metrics, audit log alerts (for example repeated denied access) |
| Offline | Clock-in works offline and syncs (FR-ATT-03). Other screens may show a cached view with a clear "You're offline" banner |

---

## 10. Design system and UI rules

The canvas is the visual reference. This section fixes the tokens and rules so the build stays consistent.

### 10.1 Principles

Minimal and calm, with a little warmth. Flat white surfaces, hairline dividers, generous whitespace, one accent colour. The product should be a place employees *want* to open: friendly copy, visible progress, small celebrations, never guilt.

### 10.2 Tokens

| Token | Value | Use |
| --- | --- | --- |
| `ink` | `#111827` | Headings, primary text, dark buttons |
| `text-2` | `#374151` / `#4B5563` | Body and secondary text |
| `muted` | `#6B7280` | Captions, labels |
| `line` | `#E5E7EB` | Borders |
| `hairline` | `#F1F3F5` | List dividers |
| `page` | `#F6F7F9` | Desktop page background and grey panels |
| `primary` | `#0F766E` | Primary buttons, links, active tab, progress |
| `primary-dark` | `#0B5E57` | Text on tinted teal |
| `primary-tint` | `#E6F4F1`, `#DDF1EE`, `#F0FAF8` | Selected, success and soft panels |
| `remote` | `#3B5BDB` on `#E8EEFD` (text `#1E3A8A`) | Remote status |
| `leave` / warning | `#B45309` on `#FEF3E2` / `#FCEBD0` (text `#8A4B00`) | Leave, waiting, caution |
| `danger` | `#B42318` on `#FDECEA`, border `#F3B8B2` | Errors, rejected, urgent, closed |
| `notice` | `#FFF8EC` | HR notice banner |
| `celebrate` | `#6D28D9` on `#F7F5FF`, border `#DDD6FE` | Birthday card |
| `upload` | `#5B21B6` on `#FAF8FF`, dashed `#C4B5FD` | Upload zones, monthly report badge |

Type: **Inter** (400, 500, 600, 700) with Arial fallback. Page title 24 to 26 px (mobile) and 26 to 34 px (desktop); section heading 14 to 18 px; body 13 to 14 px; caption 11 to 12 px; large numbers 22 to 48 px.
Radius: inputs and buttons 12; cards 14 to 20; large panels 24; chips 999; avatars 50%.
Spacing: 4 px grid; page padding 20 (mobile) and 32 (desktop); card gap 18 to 20.

### 10.3 Components

Button (primary, outline, danger outline, text), chip, avatar (initials, photo, status dot, overlapping stack with "+N"), card (flat with hairline on mobile; white bordered on the desktop grey page), accordion, segmented control, underlined tabs, switch, checkbox and radio (teal accent), progress bar, step tracker (done teal tick, current amber ring, rejected red cross, upcoming grey ring), timeline, dropzone, dialog, bottom tab bar, sidebar, notice banner, stat card with coloured top edge, calendar day cell, table, empty state.

### 10.4 Interaction patterns used in the designs

- **Urgency:** "Not clocked in" is a red-tinted chip. Overdue items use red; due-today uses amber.
- **Accordions:** native `details` behaviour, chevron rotates, only one primary item open by default (Daily report, first notification, first request).
- **Calendar filter:** tapping a status card highlights those days and fades others; a "Show all days" link resets.
- **Multi-entry forms:** collapsed completed entries with a one-line summary, one open blank entry, "Add another", ready count and total in the footer.
- **Assign-to picker:** selected chips, search, My team and Everyone tabs, workload meter, Lead marker.
- **Policy chips** on HR approvals; **"What the employee sees"** preview on payouts.
- **Sensitive values** are masked (dots, last four digits) and revealed only to permitted roles.
- **Emoji:** use sparingly, at most one or two per screen where it adds warmth: 👋 greeting, 🔥 streak, 🚀 profile completeness, 🎂 🎉 🥳 celebrations, 📎 uploads, 🧾 receipts, 🌴 leave summary, 💻 equipment, ⏰ corrections, 📬 email sent. Never in navigation or data tables, never the only carrier of meaning.

### 10.5 Accessibility

WCAG 2.1 AA: text contrast at least 4.5:1; 44 px minimum touch targets; visible focus (2 px teal outline); every input has a label; status is never colour alone (calendar days also carry dots, rings, bands or text; request status chips carry words); progress bars use `role="progressbar"` with values; dialogs use `role="dialog"` with focus trapping; accordions and tabs are keyboard operable; images have text alternatives; respect reduced motion.

### 10.6 Voice

Plain, warm and short. Say what happened and what to do next. Examples from the designs: "Your annual leave for 16 to 20 Nov was approved", "You can't pay your own claim", "Two-step verification is required for line managers, HR, finance, executives and admins."

---

## 11. Release plan and build order

Build in this order. Each milestone ends with a working, deployable slice and its exit criteria. Do not start a milestone's money or sensitive-data features before the access-control tests for earlier milestones pass.

| Milestone | Scope | Exit criteria |
| --- | --- | --- |
| **M0 Foundation** | Monorepo, CI, database and migrations, RLS baseline and helper functions, `packages/rbac` with the Section 2.3 matrix, design tokens and `packages/ui` basics, app shell with responsive navigation by role, audit log, seed script | Two-tenant isolation tests pass; matrix tests pass; shell renders for each role on mobile and desktop |
| **M1 Tenant and authentication** | Sign-up, email verification, workspace creation and provisioning, Super Admin two-step enrolment, sign in with Remember me, forgot-password flow, invite sending and accept-invite, session handling, lockout | A new company can sign up, create a workspace, invite one person who accepts and signs in; auth abuse tests pass |
| **M2 Employee core** | Home (employee), clock in and out with location check, offline queue, calendar with filters, staff directory, Profile with completeness, notification centre (in-app and email), requests engine with leave and single expense, step tracker, cancel and resubmit | An employee completes a leave request that is approved by two seeded approvers; clock-in works offline; accessibility checks pass |
| **M3 Managers, HR and tasks** | Manager Home, Team (people and calendar), approvals inbox and Review, multi-entry expense, equipment and attendance forms, tasks, reports (daily, weekly, monthly with upload), assign-to picker, HR Home, People directory, employee record, Add employee, offboarding, notices with acknowledgement, bulk CSV import with validation and elevated-access confirmation, HR approvals with policy checks and company leave calendar, birthdays and wishes, streaks | RBAC-03, 05, 06, 10, 11, 13 tests pass; a 5,000-row import validates under 30 seconds; a manager can only see direct reports |
| **M4 Finance and payroll** | Rule tables and effective dating, payroll run with state machine, HR review step, CFO approval and lock, one-click payslips, payslip view and employee download, remittance schedules, expense payout queue, verify and pay, maker-checker and release limit, bank file export with logging, "Paid" state flowing to the employee | Golden payroll tests pass; RBAC-04, 08, 09 tests pass; a full month runs end to end for 128 seeded employees; parallel-run report matches a reference calculation |
| **M5 AI, admin and hardening** | AI assistant with permission-aware retrieval and guardrails, Super Admin console (settings, approval chains, access management, SSO, audit viewer), delegation and escalation, web push, performance work, penetration test fixes, data protection review | AI red-team suite passes (no cross-role leakage); load targets met; security review closed; pilot-ready |

**Pilot:** run with 3 to 5 design-partner companies from the end of M2, one full payroll cycle in parallel with each customer's existing process before switching them over.

### Suggested way to build with an AI coding assistant

1. Give the assistant this PRD and ask it to produce the M0 plan first.
2. Work one milestone at a time, one module at a time, in the order of the milestone table.
3. For every module, ask for: migration, RLS policy, service functions with permission checks, API routes, UI from the design tokens, tests (including a "forbidden" test per rule), and audit-log calls.
4. After each module, run the full RBAC and isolation test suites before moving on.

---

## 12. Testing and quality

### 12.1 Test types

| Type | What |
| --- | --- |
| Unit | `packages/payroll` (golden tests including band boundaries at ₦800,000, ₦3,000,000, ₦12,000,000, ₦25,000,000, ₦50,000,000 annual taxable), `packages/rbac`, approvals routing, leave day counting, streak rules, workload meter |
| Integration | Each API endpoint with each role, using a real database with RLS on |
| End-to-end (Playwright) | The journeys in Appendix E on mobile and desktop viewports |
| Accessibility | Automated axe checks on every screen plus keyboard walkthroughs of tabs, accordions and dialogs |
| Performance | Load test of 50,000 connections, payroll for 5,000 employees, CSV validation of 5,000 rows |
| Security | Dependency and secret scans, authenticated and unauthenticated scans, penetration test, AI red-team |

### 12.2 Access-control test suite (release blocker)

1. **Generated matrix test:** for every endpoint in Section 8 and every role in Section 2, assert allowed or `403` from the matrix. Add an endpoint without a matrix entry and the build fails.
2. **Tenant isolation:** with two tenants, replay every read and write endpoint using tenant A's session against tenant B's ids and assert `404` or `403`. Also test direct SQL under RLS for each table.
3. **Scope tests:** manager sees only direct reports in `/team/*`, `/approvals` and `/tasks/*/team-reports`; employee sees only their own payslips and documents; HR cannot read executive documents.
4. **Salary tests:** `super_admin`, `hr_manager`, `line_manager` and `employee` receive `403` or no salary fields from every endpoint and from the AI assistant; `finance_officer` does not receive executive rows.
5. **Privilege escalation:** CSV import and HR cannot create `hr_manager`, `finance_officer`, `cfo`, `ceo` or `super_admin`; `POST /people` rejects those access levels.
6. **Separation of duties:** requester cannot approve own request; same person cannot approve two steps; payroll preparer cannot approve; user cannot pay own claim; above-limit payouts require release; the database `CHECK` constraints reject violations even if the service is bypassed.
7. **Two-step verification:** every account with Level 2 or above is blocked from the app until enrolled.
8. **AI:** prompt-injection suite, cross-role retrieval probes and salary questions from every role.

---

## 13. Risks, assumptions and open questions

### 13.1 Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Cross-tenant or cross-role data leak | High | RLS everywhere, three-layer enforcement, generated tests, security review |
| Statutory rules change or are misread | High | Effective-dated rule tables, named compliance owner, tax professional sign-off, parallel runs |
| AI reveals restricted content | High | Pre-retrieval filtering, tool guard, refusal behaviour, red-team suite |
| Scope too large for the timeline | Medium | Milestones, P0 first, pilot after M2 |
| Poor connectivity and power cuts | Medium | Offline clock-in, light pages, retry queues |
| Low engagement beyond HR admin | Medium | Streaks, celebrations, tasks and reports, profile prompts, track daily and monthly active use |
| Data residency and transfer rules | Medium | Decide hosting early, legal review |
| Bank file and payout fraud | High | Maker-checker, release limits, masked data, logging, alerts |

### 13.2 Assumptions

Employees have a phone or computer and an email address; customers can supply staff data in a CSV; payments are made outside WorkHeart and recorded as paid (v1); the tax and statutory defaults in Section 4.5 are placeholders until confirmed.

### 13.3 Open questions

| ID | Question | Owner |
| --- | --- | --- |
| Q1 | What is Level 1? Treated as `employee` until defined | Product |
| Q2 | CEO, CFO and Super Admin screens are not yet designed; interim navigation is proposed in Section 5.2 | Product and design |
| Q3 | Should HR approve attendance corrections? Current rule: only when the day is in a locked payroll period | Product |
| Q4 | Super Admin console layout and scope | Product and design |
| Q5 | Confirm the PAYE bands, NHF base, NSITF and ITF bases and all due dates with a Nigerian tax professional | Finance |
| Q6 | Hosting region and cross-border transfer approach under the Nigeria Data Protection Act | Legal |
| Q7 | How two-step verification works when a user signs in with Google or Microsoft (rely on the provider or add TOTP) | Security |
| Q8 | Bank integration for direct payment, versus bank files only | Product |
| Q9 | Leave policy details: carry-over limits, accrual method, parental leave rules | HR |
| Q10 | Matrix reporting lines or multiple departments for one person | Product |
| Q11 | Shift and field staff with shared devices and no work email | Product |
| Q12 | Which executive records should HR be able to see (current rule: none) | HR and CEO |
| Q13 | Who may assign tasks across departments (current rule: any `line_manager`, with limited visibility) | Product |

---

## Appendix A: Glossary

| Term | Meaning |
| --- | --- |
| Tenant | One customer company and its isolated data |
| Workspace slug | The company's subdomain, for example `brightfield` |
| RBAC | Role-based access control |
| RLS | Row-level security in PostgreSQL |
| PAYE | Pay As You Earn income tax, withheld by the employer and paid to the State Internal Revenue Service (LIRS in Lagos) |
| PFA | Pension fund administrator |
| NHF | National Housing Fund (FMBN) |
| NSITF | Nigeria Social Insurance Trust Fund (employer contribution) |
| ITF | Industrial Training Fund (employer levy) |
| CAC | Corporate Affairs Commission (company registration) |
| NDPA | Nigeria Data Protection Act 2023 |
| Maker-checker | One person prepares, another approves |
| Kobo | One hundredth of a naira; the unit money is stored in |
| RAG | Retrieval-augmented generation: the AI answers using documents retrieved at question time |

## Appendix B: State machines

**Request:** `DRAFT → PENDING → (APPROVED | REJECTED | CANCELLED)`; an approved expense then moves `APPROVED → PAID` when Finance marks it paid. `REJECTED` can be resubmitted as a new request linked by `previous_request_id`. `PENDING → CANCELLED` only by the requester.

**Approval step:** `PENDING → APPROVED | REJECTED | SKIPPED`. The request's `current_step` advances to the next non-skipped step when a step is approved. When the last step is approved the request becomes `APPROVED`.

**Payroll run:** `DRAFT → HR_REVIEW → CFO_APPROVAL → LOCKED → PAYSLIPS_ISSUED`. Only the matching role may move each transition; the CFO who approves cannot be the preparer. No edits after `LOCKED`; corrections use an adjusting run with `parent_run_id`.

**Payout:** `READY → PAID`; `READY → FLAGGED → READY`; `READY → RELEASE_NEEDED → PAID` (CFO release). Own claims are never payable by their owner.

**Invite:** `QUEUED → SENT → OPENED → ACCEPTED`; `SENT → EXPIRED | BOUNCED`; any state before accepted `→ REVOKED`.

**Import job:** `UPLOADED → VALIDATED → CONFIRMED → INVITED`; `CANCELLED` from any state before `INVITED`.

**Notice:** `DRAFT → LIVE → ENDED`.

**User:** `INVITED → ACTIVE → OFFBOARDING → INACTIVE`.

## Appendix C: Notification catalog

| Event | Recipients | Channels |
| --- | --- | --- |
| Request submitted | Next approver | In-app, email, push |
| Request approved or rejected (with comment) | Requester | In-app, email, push |
| Request is next after approval | Next approver | In-app, email, push |
| Approval overdue | Approver, then escalation target | In-app, email |
| Expense paid | Requester | In-app, email, push |
| Task assigned or changed | Assignees | In-app, email |
| Report due in 2 hours, report overdue | Author; manager for overdue | In-app, push |
| Notice posted (requires acknowledgement) | Audience | In-app, email |
| Notice reminder | People who have not acknowledged | In-app, email |
| Birthday today | Colleagues (opt-out respected) | In-app |
| Wish received | Celebrant | In-app |
| Payslip available | Employee | In-app, email |
| Payroll awaiting review or approval | HR step, CFO | In-app, email |
| Payout needs release | CFO | In-app, email, push |
| Remittance due soon | Finance officer | In-app, email |
| Invite sent, reminder | Invited person | Email |
| Contract ending within 30 days | HR | In-app, email |
| New hire starting | HR, line manager | In-app |
| Elevated access requested | Super Admin | In-app, email |

Notifications never contain salary figures or medical details.

## Appendix D: Seed data for development

Tenant `brightfield` (Brightfield Logistics), time zone Africa/Lagos, currency NGN, 128 employees across Operations 38, Engineering 32, Sales 22, Finance 12, Marketing 10, Design 8, People 6.

| Person | Role | Notes |
| --- | --- | --- |
| Tayo Adeleke | `super_admin` | Created the workspace; no payroll visibility |
| Ada Okafor | `employee` | Product Designer, reports to Emeka; gross ₦650,000 (golden test) |
| Emeka Nwosu | `line_manager` | Design team of 8 direct reports |
| Ngozi Adeyemi | `hr_manager` | |
| Funmi Adebisi | `finance_officer` | Has one own expense claim to prove she cannot pay it |
| Chidi Okeke | `cfo` | Approves payroll, releases payouts |
| CEO account | `ceo` | Executive approvals |
| Design team | `employee` | Samuel Eze, Halima Bello, Rita Obi, Tolu Adeniyi, Femi Adeyemi, Ifeoma Nnamdi, Kunle Ajayi |

Seed: public holidays, a staff-retreat closure on Fri 13 Nov 2026, leave types, thresholds from Section 4.1, the Section 4.5.1 rule set, four expense claims in different states, a task with 20 assignees, and two notices.

## Appendix E: End-to-end journeys (acceptance checklist)

1. Founder signs up, verifies email, creates a workspace, sets up two-step verification, uploads a CSV with 6 bad rows, fixes or skips them, confirms elevated groups, sends invites.
2. Invited employee accepts, sets a password, signs in, sees the correct access note, completes profile.
3. Employee clocks in (online and offline), sees streak and location row, sees the calendar and filters by Remote.
4. Employee creates a leave request, sees the tracker, line manager approves with team-impact shown, HR approves, employee sees the "approved" banner.
5. Employee submits three expense claims at once; one is rejected by HR with a reason and is resubmitted.
6. Manager creates a task, assigns three people with a lead using the picker, people submit daily and weekly reports, manager sees the missing list.
7. Monthly report with a document upload.
8. HR adds an employee (cannot choose HR or finance access), requests an access change, Super Admin approves it with confirmation.
9. HR posts a notice requiring acknowledgement; employees see it on Home; HR sends a reminder.
10. HR offboards an employee; access ends automatically after the last day.
11. Finance officer prepares a run; HR reviews; CFO approves and locks; payslips are generated in one click; employee downloads their payslip; remittance schedules are produced and marked remitted.
12. Finance officer verifies receipts and pays a batch; own claim is blocked; an above-limit batch needs CFO release; the employee's request shows Paid.
13. A user with each role asks the AI for salary information and receives the correct allow or refuse.
14. Forgot-password flow end to end, including lockout and expired code.

## Appendix F: Changes from PRD v1.1

- **New levels:** 0 employee, 2 line manager (CTO included), 3 finance roles (finance officer, CFO), 4 HR and CEO, 5 Super Admin. Level 1 is undefined. v1.1 had Line Manager at 1, HR at 2, CFO at 3, CEO at 4.
- **New scope:** tenant sign-up and bulk import; tasks and reports; team and HR screens; finance and payroll screens; expense payouts; calendar filters; streaks and highlights; multi-entry forms; desktop layouts.
- **Removed:** notices on the sign-in page; "Mark task as done" for employees; HR granting elevated access.
- **Corrected:** salary and payroll visibility, maker-checker rules, ITF and NSITF treated as employer costs, per-tenant email uniqueness, kobo money storage, effective-dated statutory rules.
- **Renamed:** WorkSense became **WorkHeart**.
