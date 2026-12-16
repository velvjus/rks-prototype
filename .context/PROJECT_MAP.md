# RakanSales C4 — Project Map

> **Single-Read Entry Point:** Read this file first at the start of any session. It maps every module, route, store, cross-page dependency, and recent change. For full chronological history, see [.context/TASK_LOG.md](./TASK_LOG.md).

---

## 1. Recent Activity (Last 5 Tasks)

- **2026-12-16** — Delivered **Settings Batch 1** (`src/stores/workspaceSettings.ts`, `LabelsTab.vue`, `CustomAttributesTab.vue`, `CannedResponsesTab.vue`, `SettingsView.vue`): audited `staging.rakansales.com` across all 8 target Settings pages and replaced the 3 inline stubs with full Pinia-persisted modules (`rakansales_workspace_settings_v1`) featuring Category/Label CRUD + dark-mode contrast auto-lightening, 4-entity Custom Attributes (7 types, regex live tester, `[Default]` protection, locked edit fields), and rich-text Canned Responses with images, variable chips, and video preview modal.
- **2026-12-15** — Refined **Onboarding v2 Step 5** (`src/assets/index.css`, `OnboardingView.vue`, `StepPaymentMethod.vue`, `html/onboarding-wizard.html`): defaulted to **Add card later** (`mode: 'later'`) on the left (`Add card now` on the right), redesigned the Plan Summary top strip to white (`bg-card`) with a prominent 24px green **`RM 0.00 Due today`** and a dynamic solid plan-colored Sparkles badge with white icon (`--plan-basic` green, `--plan-growth` teal, `--plan-pro` blue, `--plan-enterprise` forest green), and recessed `Total after 7-day trial` in `bg-muted/35` with quiet muted typography.
- **2026-12-14** — Reverted **Settings** (`src/views/SettingsView.vue`) to match the live site's tabbed hub layout (`staging.rakansales.com/app/accounts/1/settings`): removed the inner left settings sidebar, added the 4-tab segmented pill bar with counts (`Workspace Setup`, `Integration`, `Automation & AI`, `Account & System`) + 3-column card grid, added `← Settings` breadcrumbs on sub-pages, and added the `Agent KPI` (`?tab=agent-kpi`) view & `Add-ons` card link.
- **2026-12-14** — Polished **Settings → Inboxes** UX: removed redundant `Routing Rules` sub-tab from `InboxListView.vue` (belongs in Automation); added official vector platform logos (`ChannelLogo.vue`) for WhatsApp, Facebook, Instagram, TikTok, Telegram, and LINE; placed `← Inboxes` back link on its own top row in `AddInboxWizard.vue` & `InboxDetailView.vue`; converted `AI Assistant` connection to a toggle switch and unified `Teams` & `Inbox Owners` to searchable chip comboboxes in `InboxTeamTab.vue`; upgraded `InboxGuidedFlowTab.vue` with background panning, zoom/reset controls, and high-visibility SVG Bézier connectors with arrowheads and branch labels.
- **2026-12-10** — Refactored **Settings → Inboxes** (`/settings?tab=inboxes`) into a modular Pinia-backed architecture (`src/stores/inboxes.ts`, `src/types/inboxes.ts`, `src/components/settings/inboxes/*`): replaced nested sidebar with horizontal channel filter pills, search/status/sort controls, and responsive full-width table; built 3-step 11-channel `AddInboxWizard.vue`; built channel-aware `InboxDetailView.vue` with Auth Failed reconnect banner, unified sticky Save bar, and 10 modular tabs (`rakansales_inboxes_v1`, `?tab=inboxes&inbox=<id>&section=<tabId>`).

---

## 2. Quick Commands & Architecture

- **Stack:** Vue 3 (`<script setup lang="ts">`), TypeScript, Vite 8, Vue Router 4, Pinia, Tailwind CSS v4 (`@theme inline`), Shadcn/Vue + Radix/Reka UI (52 primitives in `src/components/ui/`), ApexCharts + Unovis.
- **Deployment:** SPA on Vercel (`vercel.json` catch-all rewrite to `/`).
- **Key Scripts (`package.json`):**
  - `npm run dev` — local Vite dev server
  - `npm run build` — `vue-tsc -b && vite build` (required check after edits)
  - `npm run audit:tokens` — checks zero raw colors / `dark:` violations (`scripts/audit-tokens.cjs`)
  - `npm run map:check` — verifies all routes, views, and stores are registered here (`scripts/check-map.cjs`)

---

## 3. Module Registry (32 Views)

### Core CRM Workspace
| Module | Status | Route(s) | View & Key Components | Store / Data | Spec / Notes |
|---|---|---|---|---|---|
| **Dashboard** | Live | `/dashboard` (default `/`) | `src/views/DashboardView.vue`, `src/components/dashboard/CrmSetupStatusBar.vue`, `src/components/dashboard/DashboardInteractiveTour.vue` | `mockData.ts`, `useChartTheme.ts` | 4 tabs: Sale, Pipeline, Marketing, Support; date presets; CSV export; sample-data toggle; on-demand interactive walkthrough |
| **Omnichannel** | Live | `/omnichannel` (`fullWidth`) | `src/views/OmnichannelView.vue`, `src/components/omnichannel/*` (8 components) | `mockData.ts` | 3-pane inbox, WhatsApp reply vs. private note, `ContactDrawer.vue`, deal creation |
| **Deals Pipeline** | Live | `/deals` (`fullWidth`) | `src/views/DealsView.vue` | `mockData.ts` | Drag-and-drop Kanban (8 `--stage-*` tokens), detail modal |
| **Contacts** | Live | `/contacts` | `src/views/ContactsView.vue` | `src/data/contactsData.ts` (2,500 seeded) | KPIs, search/filter, bulk actions, slide-out drawer, Zod modals |
| **Scan Name Card** | Live | `/contacts/scan-namecard` | `src/views/ScanNameCardView.vue` | Local state | 7-step interactive name-card scan simulation |
| **Companies** | Live | `/companies` | `src/views/CompaniesView.vue` | `mockData.ts` | B2B accounts directory table |

### Lead Capture, Marketing & Scheduling
| Module | Status | Route(s) | View & Key Components | Store / Data | Spec / Notes |
|---|---|---|---|---|---|
| **Events** | Live | `/events` (`fullWidth`) | `src/views/EventsView.vue` | Local / mock | Roadshow lead capture + AI Name Card Scanner, AI Auto Message, Event Analytics modals |
| **Campaigns** | Live | `/campaigns` | `src/views/CampaignsView.vue` | `src/data/campaignsData.ts` | Unified WhatsApp & Email broadcasts; 3-step wizard + results view |
| **Web Forms** | Live | `/web-forms`, `/web-forms/builder/:id?` (`fullWidth`), `/web-forms/templates`, `/web-forms/submissions`, `/web-forms/detail/:id` | `src/views/webforms/WebFormsDashboardView.vue`, `FormBuilderView.vue`, `ManageTemplatesView.vue`, `SubmissionsView.vue`, `FormDetailView.vue` | `src/stores/webforms.ts`, `src/types/webforms.ts` | Specs in `docs/webform_specs/` (13 docs) |
| **Appointments — Calendar** | Live | `/appointments/calendar` (`fullWidth`) | `src/views/CalendarView.vue`, `src/components/appointments/calendar/*` (3 components) | `src/stores/appointments.ts` | Month/Week/Day/Agenda, collapsible team calendars rail, visible-calendar status filters, holidays overlay, smart sync modal, 1-click status drawer, `⌘K` search |
| **Appointments — Settings** | Live | `/appointments/settings` (`fullWidth`), `/settings/appointments` (redirect) | `src/views/AppointmentSettingsView.vue`, `src/components/appointments/settings/*` (4 components) | `src/stores/appointments.ts` | Redesigned General/Individual/Team Appointment Type cards + 3-tab drawer, General (booking window, Email/WhatsApp reminders, MY/SG/ID/PH & CSV holidays), Integrations (Google/Outlook/iCloud + Meet/Teams/Zoom) |
| **Appointments — Booking Pages** | Live | `/appointments/booking-pages` (`fullWidth`) | `src/views/BookingPagesView.vue` | `src/stores/appointments.ts` | Interactive 3-step public booking flow (`?type=<slug>`): week strip + live slots, guest details, mascot confirmation (`public/appointments/mascot-booking-confirmed.png`), `.ics` & Google Calendar export, live Calendar sync |
| **Appointments — AI Booking Sim** | Live | `/appointments/booking-simulation` | `src/views/BookingSimulationView.vue` | `src/stores/appointments.ts` | Modernized split-screen AI WhatsApp/Web Chat booking configurator + interactive simulator |
| **Add-ons Marketplace** | Live | `/addons` | `src/views/AddonsView.vue` | Local state | Usage add-ons, volume multiplier, multi-step checkout/deactivation, logs |

### Settings & AI Assistants
| Module | Status | Route(s) | View & Key Components | Store / Data | Spec / Notes |
|---|---|---|---|---|---|
| **Settings & AI Studio** | Live | `/settings` (`fullWidth`), `/settings/ai-assistants` (redirect) | `src/views/SettingsView.vue`, `InboxesTab.vue` (`src/components/settings/inboxes/*`), `LabelsTab.vue`, `CustomAttributesTab.vue`, `CannedResponsesTab.vue`, `AIAssistantsTab.vue`, `AgentsTab.vue`, `TeamsTab.vue`, `RolesTab.vue`, `AutomationTab.vue` (`src/components/settings/`) | `src/stores/inboxes.ts`, `src/stores/workspaceSettings.ts`, Local / mock | Tabbed 4-category card-grid hub matching live site + `← Settings` breadcrumbs; modular Inboxes, Labels, Custom Attributes, Canned Responses & `Agent KPI` |

### Auth, Onboarding & Setup
| Module | Status | Route(s) | View & Key Components | Store / Data | Spec / Notes |
|---|---|---|---|---|---|
| **Auth Portal** | Live | `/auth` (`fullWidth`) | `src/views/AuthView.vue` | Local state | Switcher for Sign Up, OTP Verification, Login → links to `/onboarding` |
| **Onboarding v2** | Live | `/onboarding`, `/onboarding-v2` (`fullWidth`) | `src/views/OnboardingView.vue`, `src/components/onboarding/v2/*` | Local state | 5-step company/use case, currency, team/industry, plan, optional payment method + confetti |
| **Onboarding v1** | Legacy | `/onboarding-v1` (`fullWidth`) | `src/views/OnboardingV1View.vue`, `src/components/onboarding/Step*.vue` | Local state | Earlier onboarding iteration kept for reference |
| **Setup Wizard** | Live | `/setup-wizard` (`fullWidth`) | `src/views/SetupWizardView.vue`, `src/components/onboarding/v2/StepWizard*.vue` | `localStorage` | Post-signup checklist: Sales Team, WhatsApp Channel, Website LiveChat |

### Partner Program & Portal
| Module | Status | Route(s) | View & Key Components | Store / Data | Spec / Notes |
|---|---|---|---|---|---|
| **Partner Registration** | Live | `/partner/register` (`standalone`) | `src/views/PartnerRegisterView.vue` | Local state | Split-screen wizard: New Partner vs. Existing Customer CRM link |
| **Partner Portal** | Live | `/partner/overview`, `/partner/program`, `/partner/referrals`, `/partner/commissions`, `/partner/earnings` (redirect), `/partner/withdrawal`, `/partner/kit` (all `fullWidth`) | `src/views/partner/`: `PartnerOverviewView.vue`, `PartnerProgramView.vue`, `PartnerReferralsView.vue`, `PartnerCommissionsView.vue`, `PartnerWithdrawalView.vue`, `PartnerKitView.vue`; `src/components/partner/PartnerTrackSwitcher.vue` | `src/stores/partner.ts` | Dual-track switcher (`referral` vs. `sales`) alters nav labels, metrics, pipeline & rev-share views |

### Design System & Guidelines
| Module | Status | Route(s) | View & Key Components | Store / Data | Spec / Notes |
|---|---|---|---|---|---|
| **Design System** | Live | `/design-system` (`fullWidth`) | `src/views/DesignSystemView.vue` | `src/data/componentsList.ts` | Live Nova v4.0 component & pattern showcase |
| **Guidelines** | Live | `/guidelines` (`fullWidth`) | `src/views/GuidelinesView.vue` | `src/data/colorTokensData.ts`, `src/data/designSystemGuidelines.ts` | Token catalog, badge hierarchy, typography, contrast guide |

---

## 4. Cross-Module Connections & Shared State (Wiring Table)

Keep these links intact whenever editing related files:

### Pinia Stores (`src/stores/` & Feature Stores)
- `src/stores/ui.ts` — controls `isSidebarCollapsed`, `activeParentItem`, `isSecondaryPanelOpen`, and `isDashboardTourOpen` across `AppShell.vue`, `TopNav.vue`, `Sidebar.vue`, `SecondaryPanel.vue`, and `DashboardView.vue`.
- `src/stores/partner.ts` — shared across all 6 Partner views + `PartnerTrackSwitcher.vue` (mounted globally inside `AppShell.vue` for `/partner/*` routes except `/partner/register`) + `SecondaryPanel.vue` (dynamically swaps Partner submenu labels/badges between Referral vs. Sales track).
- `src/stores/webforms.ts` — shared across all 5 views in `src/views/webforms/`.
- `src/stores/appointments.ts` — shared across `CalendarView.vue`, `AppointmentSettingsView.vue`, `BookingPagesView.vue`, `BookingSimulationView.vue`, and `src/components/appointments/*` (staff, teams, appointment types, appointments, reminders, holidays, calendar/meeting integrations, tracked team calendars).
- `src/stores/inboxes.ts` — manages all 11 channel inbox configurations, routing rules, widget builder, pre-chat fields, CSAT, business hours, guided flows, email sync, voice call settings, and security tokens for `src/components/settings/inboxes/*` inside `SettingsView.vue`.
- `src/stores/workspaceSettings.ts` — manages Labels & Categories, Custom Attributes (Conversation/Contact/Company/Deal), and rich-text Canned Responses for `LabelsTab.vue`, `CustomAttributesTab.vue`, and `CannedResponsesTab.vue` inside `SettingsView.vue`.
- `src/features/rakanai/store.ts` — self-contained RakanAI Help assistant store (panel open/resize, chat messages, mock streaming provider, daily wave, tucked launcher, page guide modal) mounted via `TopNav.vue` + `AppShell.vue`.

### Shared `localStorage` Keys
| Key | Writers | Readers | Purpose |
|---|---|---|---|
| `rks-theme` / `rks-dark` | `src/composables/useTheme.ts` | `useTheme.ts`, `useChartTheme.ts` | Persists `light` / `dark` / `system` theme mode & reactive chart theming |
| `rks.rakanai.*` (`waveShownOn`, `openedOn`, `panelWidth`, `panelMode`, `floatingPos`, `launcherY`, `launcherHidden`) + `sessionStorage[rks.rakanai.session]` | `src/features/rakanai/store.ts` | `src/features/rakanai/*` | Persists daily wave date, panel width/mode (`slideout` \| `floating`), floating `(x,y)` position, tucked launcher state, and cross-route chat session |
| `rakansales_crm_setup_checklist_v5` | `SetupWizardView.vue`, `CrmSetupStatusBar.vue` | `SetupWizardView.vue`, `CrmSetupStatusBar.vue` | Syncs setup checklist progress between Setup Wizard and Dashboard top bar |
| `rakansales_has_sample_data` | `OnboardingView.vue`, `DashboardView.vue` | `DashboardView.vue` | Toggles prepopulated sample analytics data & kebab dot indicator |
| `rks_partner_track` | `src/stores/partner.ts` | `src/stores/partner.ts` | Persists active Partner Portal track (`referral` vs. `sales`) |
| `rakansales_appointments_v3` | `src/stores/appointments.ts` | `CalendarView.vue`, `AppointmentSettingsView.vue` | Persists appointment types, appointments, general rules, holidays, integrations & team calendars |
| `rakansales_inboxes_v1` | `src/stores/inboxes.ts` | `src/components/settings/inboxes/*` | Persists connected inboxes (Website, Email, Voice, WhatsApp, Social/SMS/API), widget/flow/voice/CSAT configs & routing rules |
| `rakansales_workspace_settings_v1` | `src/stores/workspaceSettings.ts` | `LabelsTab.vue`, `CustomAttributesTab.vue`, `CannedResponsesTab.vue` | Persists label categories, labels, custom attributes & canned responses |
| `rakansales_created_deals` | *(cleared on mount)* | `DealsView.vue` | Cleared on `DealsView` init to prevent stale duplicate deal cards |

### Deep Links, Query Params & Redirects
- `/` → redirects to `/dashboard`
- `?rakanai=wave` / `?rakanai=reset` / `?rakanai=floating` / `?rakanai=slideout` — forces daily wave, resets local/session state, or swaps panel mode (`RakanAIRoot.vue`)
- `/settings/ai-assistants` → redirects to `/settings?tab=ai-assistants` (`SettingsView.vue` watches `route.query.tab`)
- `/settings?tab=inboxes&inbox=<id>&section=<tabId>` — deep-links directly into a specific inbox detail workspace and section tab (or `inbox=new` for the Add Inbox wizard) in `InboxesTab.vue`
- `/settings/appointments` → redirects to `/appointments/settings` (`AppointmentSettingsView.vue` watches `?tab=types|general|integrations`)
- `/appointments/booking-pages?type=<bookingSlug>` — deep-links public booking preview to a specific Appointment Type (`BookingPagesView.vue`)
- `/campaigns?channel=whatsapp|email` & `/campaigns?create=whatsapp|email` — read by `CampaignsView.vue` from `SecondaryPanel.vue` links
- `/partner/earnings` → redirects to `/partner/commissions`
- `/onboarding#step1`..`#step6` (and `#success`) — direct step deep-linking & URL sync in `OnboardingView.vue` (mirrored in `html/onboarding-wizard.html`)

### Shell & Hidden Navigation Coupling
- **`src/components/layout/AppShell.vue`** wraps all non-`standalone` routes with `TopNav.vue` + `Sidebar.vue` + `SecondaryPanel.vue` + `RakanAIPanel` + `RakanAIRoot`.
- **`Sidebar.vue`** has **two stealth hover-only items** below Settings (`opacity-0 hover:opacity-100`):
  - **Hidden** → opens secondary menu for AI Assistants, Setup Wizard, Partner Registration, Onboarding v2/v1, Auth Flow, Design System, Guidelines.
  - **Partners** → opens Partner Portal submenu.

### Standalone HTML Mirrors (`html/`)
Zero-dependency HTML prototypes that mirror Vue views (update together if flows change):
- `html/onboarding-wizard.html` ↔ `src/views/OnboardingView.vue`
- `html/setup-wizard.html` ↔ `src/views/SetupWizardView.vue`
- `html/partner-register.html` ↔ `src/views/PartnerRegisterView.vue`

---

## 5. Source-of-Truth Docs & Tooling

- **Agent Rules:** `AGENTS.md` (auto-loaded every session)
- **Design System Spec:** `DESIGN.md` + `src/assets/index.css` (56 semantic tokens)
- **Product Spec:** `PRODUCT.md`
- **Module PRDs:** `docs/omnichannel_specs/` (4 PRDs), `docs/webform_specs/` (13 specs), `docs/Roadshow Script/RakanSales_Roadshow_Video_Script.md`
- **Quality Scripts:** `scripts/audit-tokens.cjs`, `scripts/codemod-tokens.cjs`, `scripts/verify-contrast.cjs`, `scripts/check-map.cjs`
- **Per-Module Deep Briefs (Optional):** Place under `.context/modules/<module>.md` if a single module grows complex enough to need its own architecture note, and link it from Section 3 above.

---

## 6. Unwired Navigation Placeholders (Backlog)

Present in `Sidebar.vue` / `SecondaryPanel.vue` without dedicated views yet:
- **Tickets** (sidebar item)
- **Reports** (12 submenu items: Overview, Sales, Conversations, Tickets, Campaigns, Agents, Teams, Inboxes, Labels, SLA, CSAT, Bots)
- **Help Center** (Articles, Categories, Locales, Help Center Settings)
- **Appointments** → Availability
- **Campaigns** → Live Chat, SMS, Email Templates, Email Providers, AI Campaigns
- **Conversations** → Channel filter sub-views (Support Email, WhatsApp Business, Instagram Direct, Website Chat)
