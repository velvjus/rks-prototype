# RakanSales C4 — Task Log

> Chronological record of completed tasks, decisions, and open follow-ups. **Always prepend new entries at the top** and refresh the "Recent Activity (Last 5 Tasks)" list in [.context/PROJECT_MAP.md](./PROJECT_MAP.md).

### Entry Template
```markdown
## [YYYY-MM-DD] <Short Task Title>
- **Scope:** <Module(s)>
- **Summary:** <1–3 concise bullets on what changed>
- **Files:** `<path1>`, `<path2>`
- **Connections Updated:** <Routes / Nav / Stores / localStorage / HTML mirror, or None>
- **Decisions & Gotchas:** <Choices future sessions should preserve>
- **Open Follow-ups:** <Deferred items, or None>
```

---

## [2026-12-16] Settings Batch 1 — Labels, Custom Attributes & Canned Responses (Staging Parity + UX Polish)
- **Scope:** Settings (`src/stores/workspaceSettings.ts`, `src/components/settings/LabelsTab.vue`, `src/components/settings/CustomAttributesTab.vue`, `src/components/settings/CannedResponsesTab.vue`, `src/views/SettingsView.vue`)
- **Summary:**
  - Audited `staging.rakansales.com/app/accounts/1/settings` across all 8 target Settings pages and extracted the 3 Batch-1 inline stubs out of `SettingsView.vue` into modular components backed by a `localStorage`-persisted Pinia store (`rakansales_workspace_settings_v1`).
  - Built `LabelsTab.vue`: `All Labels` / category rail + `No Category`, category CRUD (deleted categories reassign labels to `No Category`), searchable table with 1-click `Sidebar` visibility toggle, `Add/Edit Label` modal with live pill preview, 12 color presets + native/hex picker, dark-mode contrast auto-lightening (`getLabelPillStyle`), and searchable category combobox with inline category creation.
  - Built `CustomAttributesTab.vue`: all 4 entities (`Conversation`, `Contact`, `Company`, `Deal`) with `[Default]` delete protection, search & type filters, copyable keys, and `Add/Edit` modal with auto-slugified keys, all 7 staging types (`Text` with regex + live tester, `Number`, `Link`, `Date`, `List`, `Toggle`, `Multi Select`), locked entity/type on edit, and live record sidebar preview.
  - Built `CannedResponsesTab.vue`: searchable Table (default) + Cards view, 1-click copy/duplicate/delete, compact video card + `Expand video` preview modal, and `Add/Edit` modal with 10-tool rich-text editor (`sanitizeCannedHtml`), inline link popover, variable chips, image upload strip, optional video link toggle, and live `/` composer trigger preview.
- **Files:** `src/stores/workspaceSettings.ts`, `src/components/settings/LabelsTab.vue`, `src/components/settings/CustomAttributesTab.vue`, `src/components/settings/CannedResponsesTab.vue`, `src/views/SettingsView.vue`
- **Connections Updated:** Added `src/stores/workspaceSettings.ts` and `localStorage` key `rakansales_workspace_settings_v1`; removed 460 lines of dead inline Batch-1 stubs/modals from `SettingsView.vue`.
- **Decisions & Gotchas:** Dynamic label hex colors live in `src/stores/workspaceSettings.ts` (`getLabelPillStyle` auto-lightens low-luminance hexes when `isDark` is true) so `.vue` templates have zero raw hex violations; `CustomAttributesTab` & `CannedResponsesTab` modals pin their action footers outside scrollable bodies so `Cancel`/`Create` never scroll offscreen.
- **Open Follow-ups:** Batch 2 (`Users` & `Roles`), Batch 3 (`Automation` & `Inboxes` delta), Batch 4 (`Web Forms` unification).

---

## [2026-12-15] Onboarding Step 5 — Default to Add Card Later & White Hero Summary Strip
- **Scope:** Onboarding v2 (`src/views/OnboardingView.vue`, `src/components/onboarding/v2/StepPaymentMethod.vue`, `html/onboarding-wizard.html`)
- **Summary:**
  - Changed the Step 5 default selection from `Add card now` to `Add card later` (`mode: 'later'`, `skipped: true`) so users land on the friction-free trial view with the payment form collapsed until they opt in.
  - Replaced the dark `bg-rail` top summary strip with a white `bg-card` hero strip (`bg-primary/10` tinted Sparkles badge, 24px extrabold `text-primary` **`RM 0.00`** + `Due today`) and moved the future-billing breakdown (`Growth plan`, `Estimated taxes`, `Total after 7-day trial`) into a recessed `bg-muted/35` section with quiet `12px` `text-muted-foreground` styling so `RM 0.00 Due today` is unmistakably the primary figure.
  - Added semantic `--plan-basic`, `--plan-growth`, `--plan-pro`, `--plan-enterprise`, and `--plan-foreground` tokens in `src/assets/index.css` (Light & Dark) so the Step 5 summary strip's Sparkles icon displays a medium solid background matching the selected Step 4 plan color (`Basic` green, `Growth` teal, `Pro` blue, `Enterprise` deep forest green) with a crisp white icon (`text-plan-foreground`), keeping the green active accent on the option selector cards (`Add card later` left, `Add card now` right).
  - Synced the identical default mode, left/right card order, dynamic solid plan-colored icon badge, white summary strip, and pricing hierarchy in the standalone HTML mirror (`html/onboarding-wizard.html`).
- **Files:** `src/assets/index.css`, `src/views/OnboardingView.vue`, `src/components/onboarding/v2/StepPaymentMethod.vue`, `html/onboarding-wizard.html`
- **Connections Updated:** Standalone HTML mirror (`html/onboarding-wizard.html`) updated in parity with `OnboardingView.vue` / `StepPaymentMethod.vue`.
- **Decisions & Gotchas:** Placed `Add card later` (default) on the left and `Add card now` on the right, keeping pixel-identical toggle behavior (`deltaY = 0` on Plan Summary Card). Used 100% semantic tokens (`bg-card`, `bg-muted/35`, `text-primary`, `text-muted-foreground`) verified in both Light and Dark mode with 0 audit violations.
- **Open Follow-ups:** None.

---

## [2026-12-14] Settings Hub Tabbed Card-Grid Layout (Live Site Parity)
- **Scope:** Settings (`src/views/SettingsView.vue`)
- **Summary:**
  - Inspected the live RakanSales staging Settings page (`staging.rakansales.com/app/accounts/1/settings`) and temporarily reverted `SettingsView.vue` from the inner left Settings sidebar + Search Directory back to the live site's tabbed hub design.
  - Replaced the inner sidebar with a full-width Settings hub featuring a top header banner (`Settings` + subtitle), a 4-tab segmented pill bar with live item counts (`Workspace Setup`, `Integration`, `Automation & AI`, `Account & System`), and a 3-column clickable card grid with tinted semantic icon tiles and hover arrows.
  - Added a `← Settings / <Category> / <Section>` breadcrumb bar at the top of sub-pages (automatically hidden when nested inside Inbox detail/wizard so `← Inboxes` isn't duplicated) and added a lightweight `Agent KPI` (`?tab=agent-kpi`) settings view + `Add-ons` card linking to `/addons`.
- **Files:** `src/views/SettingsView.vue`
- **Connections Updated:** `?tab=search` now maps to the tabbed `hub` view; `Add-ons` card routes to `/addons`; `Appointments` card routes to `/appointments/settings`; `data-help-id="settings-sidebar"` preserved on the category tab bar for RakanAI.
- **Decisions & Gotchas:** Kept all existing prototype settings tabs reachable inside their matching live-site category tabs (`Workspace Setup`, `Integration`, `Automation & AI`, `Account & System`) using 100% semantic design tokens (`0` audit violations, verified in both light and dark mode).
- **Open Follow-ups:** None.

---

## [2026-12-14] Settings → Inboxes UX Refinements (Platform Logos, Comboboxes, Guided Flow Panning & Connectors)
- **Scope:** Settings → Inboxes (`src/components/settings/inboxes/*`)
- **Summary:**
  - Removed the redundant `Routing Rules` sub-tab from `InboxListView.vue` (matching the live system where routing rules live in Automation).
  - Created `ChannelLogo.vue` with official vector platform logos for WhatsApp, Facebook, Instagram, TikTok, Telegram, and LINE (keeping Lucide icons for Website, Email, Voice, SMS, API) and wired it into `AddInboxWizard.vue`, `InboxListView.vue`, and `InboxDetailView.vue`.
  - Placed the `← Inboxes` back link on its own dedicated breadcrumb row above the header in both `InboxDetailView.vue` and `AddInboxWizard.vue`.
  - Refactored `InboxTeamTab.vue`: converted `AI Assistant` connection into a clear toggle switch (`role="switch"`) and unified `Teams` and `Inbox Owners` to use the same searchable chip-combobox dropdown design as `Members`.
  - Upgraded `InboxGuidedFlowTab.vue` canvas with background click-and-drag panning, zoom/reset controls, dotted pan-synced grid, node input/output port handles, and high-visibility SVG Bézier connecting lines with arrowheads and menu option branch labels.
- **Files:** `src/components/settings/inboxes/ChannelLogo.vue`, `src/components/settings/inboxes/InboxListView.vue`, `src/components/settings/inboxes/AddInboxWizard.vue`, `src/components/settings/inboxes/InboxDetailView.vue`, `src/components/settings/inboxes/tabs/InboxTeamTab.vue`, `src/components/settings/inboxes/tabs/InboxGuidedFlowTab.vue`
- **Connections Updated:** None.
- **Decisions & Gotchas:** Official platform logos use `fill="currentColor"` inside semantic channel badge containers so they render crisply in both light and dark mode with zero token audit violations.
- **Open Follow-ups:** None.

---

## [2026-12-10] Settings → Inboxes Module Refactor (Full Staging Parity + UX Overhaul)
- **Scope:** Settings → Inboxes (`src/types/inboxes.ts`, `src/stores/inboxes.ts`, `src/components/settings/inboxes/*`, `src/views/SettingsView.vue`)
- **Summary:**
  - Extracted the inline Inboxes section from `SettingsView.vue` into a Pinia store (`src/stores/inboxes.ts`, persisted to `rakansales_inboxes_v1`) seeded with 5 realistic multi-channel inboxes (Website ×2, Email with `Auth Failed`, Voice, WhatsApp) and routing rules.
  - Built `InboxListView.vue` (horizontal channel filter pills with counts, search, status filter, Escape-dismissible sort menu, responsive full-width table with zero horizontal overflow, plus Routing Rules sub-tab) and a 3-step 11-channel `AddInboxWizard.vue` with tailored setup per channel.
  - Built `InboxDetailView.vue` (channel-aware tab bar, Auth Failed reconnect alert banner, unified sticky unsaved-changes Save bar) and all 10 modular settings tabs (`General`, `Team & Routing`, `Business Hours`, `CSAT Survey`, `Pre-Chat Form`, `Widget Builder`, `Guided Flow`, `Install & Security`, `Email Sync`, `Call Settings`) featuring sticky interactive live previews and a 5-node visual Guided Flow canvas with accurate dirty-state tracking.
- **Files:** `src/types/inboxes.ts`, `src/stores/inboxes.ts`, `src/components/settings/inboxes/channelMeta.ts`, `src/components/settings/inboxes/InboxesTab.vue`, `src/components/settings/inboxes/InboxListView.vue`, `src/components/settings/inboxes/AddInboxWizard.vue`, `src/components/settings/inboxes/InboxDetailView.vue`, `src/components/settings/inboxes/tabs/InboxGeneralTab.vue`, `src/components/settings/inboxes/tabs/InboxTeamTab.vue`, `src/components/settings/inboxes/tabs/InboxBusinessHoursTab.vue`, `src/components/settings/inboxes/tabs/InboxCsatTab.vue`, `src/components/settings/inboxes/tabs/InboxPreChatTab.vue`, `src/components/settings/inboxes/tabs/InboxWidgetBuilderTab.vue`, `src/components/settings/inboxes/tabs/InboxGuidedFlowTab.vue`, `src/components/settings/inboxes/tabs/InboxInstallSecurityTab.vue`, `src/components/settings/inboxes/tabs/InboxEmailSyncTab.vue`, `src/components/settings/inboxes/tabs/InboxCallSettingsTab.vue`, `src/views/SettingsView.vue`
- **Connections Updated:** Registered `src/stores/inboxes.ts`, `rakansales_inboxes_v1` `localStorage` key, and `/settings?tab=inboxes&inbox=<id>&section=<tabId>` deep-linking; expanded `SettingsView.vue` main container to `max-w-6xl` when `activeTab === 'inboxes'`.
- **Decisions & Gotchas:** Maintained a single source of truth in `useInboxesStore` so `Widget Builder` and `Install & Security` share one dynamically generated embed `<script>`; bound user-chosen widget brand colors dynamically without raw hex in template/style blocks to guarantee 0 token audit violations.
- **Open Follow-ups:** None.

---

## [2026-12-10] Appointments Polish, Public Booking Flow with Mascot & Modernized AI Booking Simulator
- **Scope:** Appointments (`src/stores/appointments.ts`, `src/views/CalendarView.vue`, `src/views/AppointmentSettingsView.vue`, `src/views/BookingPagesView.vue`, `src/views/BookingSimulationView.vue`, `src/components/appointments/*`, `src/router/index.ts`, `src/components/layout/SecondaryPanel.vue`, `public/appointments/mascot-booking-confirmed.png`)
- **Summary:**
  - Scrubbed all seed data in `src/stores/appointments.ts` (`rakansales_appointments_v3`) and quick-add contacts to 100% fictional, video-recording-safe personas (`Alex Morgan`, `Aina Sofea`, `@*.example`, `demo.rakansales.com/book/...`).
  - Compacted Calendar left sidebar (`w-56`), locked top Calendar header to one single row (`flex-nowrap` with kebab `⋯` menu for filters/settings/holidays), and redesigned `AppointmentModal.vue` with progressive disclosure (5 core essentials + collapsible `Notes & Agenda` and `Location & Attachments` accordions).
  - Decluttered Appointment Type cards (`AppointmentTypesTab.vue`) with a duration badge, header warning icon + hover tooltip (clicking opens Integrations), subtle hover drop shadow, and `?type=<slug>` preview links; converted `GeneralSettingsTab.vue` into 3 collapsible read-first summary cards with inline `Edit` / `Save`.
  - Built the interactive 3-step Public Booking Flow in `BookingPagesView.vue` (week strip + dynamic availability/holiday slots → guest details → enhanced Booking Confirmed screen featuring the 3D RakanSales mascot, real `.ics` download, Google Calendar link, and live Calendar sync), and split/modernized the AI Chat Booking Simulator into `/appointments/booking-simulation` (`BookingSimulationView.vue`).
- **Files:** `src/stores/appointments.ts`, `src/views/CalendarView.vue`, `src/components/appointments/calendar/AppointmentModal.vue`, `src/components/appointments/settings/AppointmentTypesTab.vue`, `src/components/appointments/settings/AppointmentTypeDrawer.vue`, `src/components/appointments/settings/GeneralSettingsTab.vue`, `src/views/BookingPagesView.vue`, `src/views/BookingSimulationView.vue`, `src/router/index.ts`, `src/components/layout/SecondaryPanel.vue`, `public/appointments/mascot-booking-confirmed.png`
- **Connections Updated:** Added `/appointments/booking-simulation` route & `AI Booking Sim` submenu item in `SecondaryPanel.vue`; upgraded `/appointments/booking-pages` to `fullWidth` with `?type=<bookingSlug>` deep-linking; bumped `localStorage` key to `rakansales_appointments_v3`.
- **Decisions & Gotchas:** Verified all 4 Appointments views (`/appointments/calendar`, `/appointments/settings`, `/appointments/booking-pages`, `/appointments/booking-simulation`) in Light and Dark Mode at `1440×900` with 0 console errors and 0 token violations.
- **Open Follow-ups:** Build dedicated `Availability` view if needed separately from per-type availability.

---

## [2026-12-10] Appointments Module Redesign (Calendar + Appointments Settings)
- **Scope:** Appointments (`src/stores/appointments.ts`, `src/views/AppointmentSettingsView.vue`, `src/views/CalendarView.vue`, `src/components/appointments/*`, `src/router/index.ts`, `src/components/layout/SecondaryPanel.vue`, `src/views/SettingsView.vue`)
- **Summary:**
  - Audited live staging Appointments module (`staging.rakansales.com`) and imported all features into a shared `useAppointmentsStore` (`rakansales_appointments_v2` in `localStorage`) with semantic token colors only.
  - Built `/appointments/settings` (`AppointmentSettingsView.vue`) with showcase-grade **Appointment Types** cards across `All` / `General` / `Individual` / `Team` (live active switch, duplicate/delete, structured duration/video/visibility/availability/buffer/booking metadata, contextual meeting-integration warnings, 1-click Copy Link), a 3-tab slide-over `AppointmentTypeDrawer.vue` (`Basics`, `Assignment & Booking`, `Availability`), **General** tab (booking window, notice, Email/WhatsApp reminders, system/CSV public holidays), and **Integrations** tab (Google/Outlook/iCloud + Google Meet/Microsoft Teams/Zoom).
  - Rebuilt `/appointments/calendar` (`CalendarView.vue`) with full-width zero-clipping layout, collapsible left rail, accurate visible-calendar status filters, team calendar manager (`ManageCalendarsModal.vue`), holidays overlay, `Month`/`Week`/`Day`/`Agenda` views, smart-syncing `AppointmentModal.vue`, and 1-click status `AppointmentDetailDrawer.vue`.
- **Files:** `src/stores/appointments.ts`, `src/views/AppointmentSettingsView.vue`, `src/views/CalendarView.vue`, `src/components/appointments/settings/AppointmentTypesTab.vue`, `src/components/appointments/settings/AppointmentTypeDrawer.vue`, `src/components/appointments/settings/GeneralSettingsTab.vue`, `src/components/appointments/settings/IntegrationsTab.vue`, `src/components/appointments/calendar/AppointmentModal.vue`, `src/components/appointments/calendar/AppointmentDetailDrawer.vue`, `src/components/appointments/calendar/ManageCalendarsModal.vue`, `src/router/index.ts`, `src/components/layout/SecondaryPanel.vue`, `src/views/SettingsView.vue`
- **Connections Updated:** Added `/appointments/settings` (`fullWidth`), `/settings/appointments` redirect → `/appointments/settings`, `fullWidth` on `/appointments/calendar`; wired `Settings` in `SecondaryPanel.vue` and `Appointments` directory item in `SettingsView.vue`; added `useAppointmentsStore` + `rakansales_appointments_v2` `localStorage` key.
- **Decisions & Gotchas:** Used `JSON.parse(JSON.stringify(...))` instead of `structuredClone` when cloning reactive Pinia objects; used `<Teleport to="body">` with `z-[90]` and `Escape` listeners on slide-over drawers so they render cleanly above `TopNav`. Verified in light and dark mode with 0 console errors and 0 token violations.
- **Open Follow-ups:** Wire `BookingPagesView.vue` to dynamically list/preview types from `useAppointmentsStore`; build dedicated `Availability` view if needed separately from per-type availability.

---

## [2026-12-02] RakanAI UX Polish & Swappable Floating Draggable Chatbox vs. Slideout Panel
- **Scope:** `src/features/rakanai/*` (`config.ts`, `storage.ts`, `store.ts`, `RakanAIChatContent.vue`, `RakanAIPanel.vue`, `RakanAILauncher.vue`, `RakanAIRoot.vue`, `index.ts`)
- **Summary:**
  - Exposed `54px` (`z-[65]`) on the tucked right-edge launcher (`RakanAILauncher.vue`) so the full `28px` RakanAI mascot icon clears the right scrollbar cleanly at rest.
  - Updated chat message rendering so follow-up suggestion chips only display on the latest message (automatically hiding previous options once the user clicks or sends a new message) and transient deflection chips (`Rephrase`, `Contact support`) clear once acted on/superseded.
  - Added **"Refresh / Clear chat"** and **"Switch to Slideout panel / Floating chatbox"** under the header `⋯` overflow menu.
  - Extracted shared `RakanAIChatContent.vue` so **both** the docked `slideout` panel and the new overlapping 2D-draggable `floating` chatbox share 100% of chat UI/logic, swappable via `DEFAULT_PANEL_MODE` in `src/features/rakanai/config.ts`, the `⋯` menu, or `?rakanai=floating` / `?rakanai=slideout`.
- **Files:** `src/features/rakanai/config.ts`, `src/features/rakanai/storage.ts`, `src/features/rakanai/store.ts`, `src/features/rakanai/index.ts`, `src/features/rakanai/components/RakanAIChatContent.vue`, `src/features/rakanai/components/RakanAIPanel.vue`, `src/features/rakanai/components/RakanAILauncher.vue`, `src/features/rakanai/components/RakanAIRoot.vue`
- **Connections Updated:** Added `localStorage` keys `rks.rakanai.panelMode` and `rks.rakanai.floatingPos`; added query params `?rakanai=floating` and `?rakanai=slideout`.
- **Decisions & Gotchas:** All chat content lives exclusively in `RakanAIChatContent.vue`; `RakanAIPanel.vue` only switches the outer shell (`slideout` vs `floating`), guaranteeing every future change applies to both versions simultaneously.
- **Open Follow-ups:** None

---

## [2026-12-02] RakanAI Help Assistant: Top-Bar Help Pill, Daily Mascot Wave, Docked Chat Panel & Tucked Launcher
- **Scope:** App Shell (`TopNav.vue`, `AppShell.vue`), Self-Contained Feature (`src/features/rakanai/*`), Semantic Animations (`src/assets/index.css`), Page Control Hooks (`DashboardView.vue`, `OmnichannelView.vue`, `ContactsView.vue`, `DealsView.vue`, `CampaignsView.vue`, `SettingsView.vue`)
- **Summary:**
  - Replaced the top-bar `Tour` pill and `Page Assistance` popover in `TopNav.vue` with a single-click green-accented **Help** pill featuring a circular 20px mascot avatar, hover mascot peek + `"Ask RakanAI"` tooltip (`Press ? anytime`), and a once-per-day waving mascot + speech bubble (`?rakanai=wave` / `?rakanai=reset` overrides, reduced-motion safe).
  - Built self-contained `src/features/rakanai/` (Pinia store, swappable `RakanAIProvider` + `MockRakanAIProvider`, route-aware `knowledge.ts`, `highlight.ts`, `analytics.ts`, `storage.ts`) powering a responsive assistant panel: desktop `>=1280px` pushes `<main>` content cleanly (400px default, resizable 340–560px), tablet `768–1279px` overlays without backdrop, mobile `<768px` opens as a full-screen sheet.
  - Added streaming mock answers with bold labels, numbered steps, `"Show me"` highlight chips (wired via `data-help-id` on 6 core views), `"Start tour"` integration (keeps `DashboardInteractiveTour.vue` intact), route-change dividers, thumbs up/down deflection rules, inline support ticket card (`TKT-1xxxx`), and a right-edge tucked vertical-drag floating launcher with `✕` hide + Sonner `"Undo"` toast.
  - Added placeholder transparent mascot PNGs at `public/rakanai/mascot-avatar.png` and `public/rakanai/mascot-wave.png` (swappable via `RakanMascot.vue`).
- **Files:** `src/features/rakanai/*` (13 files), `public/rakanai/mascot-avatar.png`, `public/rakanai/mascot-wave.png`, `src/components/layout/TopNav.vue`, `src/components/layout/AppShell.vue`, `src/assets/index.css`, `src/views/DashboardView.vue`, `src/views/OmnichannelView.vue`, `src/views/ContactsView.vue`, `src/views/DealsView.vue`, `src/views/CampaignsView.vue`, `src/views/SettingsView.vue`
- **Connections Updated:** `AppShell.vue` mounts `RakanAIPanel` + `RakanAIRoot`; `TopNav.vue` mounts `TopBarHelpButton`; `localStorage` keys `rks.rakanai.*` and `sessionStorage` key `rks.rakanai.session`; query params `?rakanai=wave` and `?rakanai=reset`; `?` global keyboard shortcut.
- **Decisions & Gotchas:** Used `:focus-visible` check in `TopBarHelpButton.vue` so returning focus to the Help button on minimize never triggers the hover/focus tooltip unexpectedly. Kept `src/features/rakanai/` self-contained for easy porting to production; `rks.rakanai.waveShownOn` should move to per-user server storage in production. Note: this repo is Vue 3 + Pinia + vue-sonner (brief referenced React in context).
- **Open Follow-ups:** Swap placeholder `public/rakanai/mascot-avatar.png` & `public/rakanai/mascot-wave.png` with final brand artwork / animated WebP / Lottie; deploy to Vercel (`git push` / Vercel CLI) when user is ready.

---

## [2026-11-27] Onboarding v2: Clickable Progress Bar Skip & Hash Deep-Linking (`#step1`–`#step6`)
- **Scope:** Onboarding v2 (`OnboardingTopStepper.vue`, `OnboardingView.vue`) & Standalone HTML Mirror (`html/onboarding-wizard.html`)
- **Summary:**
  - Enabled clicking any segment on the top progress bar in `OnboardingTopStepper.vue` (with expanded vertical hit area and hover tint on future segments) so prototype reviewers can freely jump to or skip any step 1–5.
  - Added two-way URL hash deep-linking in `OnboardingView.vue` supporting `#step1`–`#step6` (plus `#step-N` and `#success`): direct links like `/onboarding#step5` load directly on that step, changing steps updates the URL hash, and live `hashchange` / `route.hash` changes switch steps immediately.
  - Aligned the fallback plan summary to `Growth` (`RM 350/mo`, `RM 4,200.00` subtotal) so jumping straight to `#step5` renders consistent plan copy and pricing.
  - Mirrored clickable progress bar and `#step1`–`#step6` hash navigation in `html/onboarding-wizard.html`.
- **Files:** `src/components/onboarding/v2/OnboardingTopStepper.vue`, `src/views/OnboardingView.vue`, `html/onboarding-wizard.html`
- **Connections Updated:** Deep link hash params `/onboarding#step1`..`#step6` (and `/onboarding-v2#step1`..`#step6`), `html/onboarding-wizard.html` ↔ `src/views/OnboardingView.vue`
- **Decisions & Gotchas:** Used `router.replace({ hash })` (and `history.replaceState` in HTML) so stepping doesn't pollute browser history while keeping shareable step URLs in the address bar.
- **Open Follow-ups:** None

---

## [2026-11-27] Onboarding v2 Step 5 Redesign: Unified 7-Day Free Trial & Payment Flow
- **Scope:** Onboarding v2 Step 5 (`StepPaymentMethod.vue`, `OnboardingView.vue`) & Standalone HTML Mirror (`html/onboarding-wizard.html`)
- **Summary:**
  - Unified Step 5 so both **"Add card now"** (default) and **"Add card later"** render the exact same page structure (top stepper, `"Start your 7-day free trial"` heading without `"Optional"` pill, two equal option cards, single dark-header Plan Summary card, and single-CTA footer `"Start free trial"` always enabled), differing only in the summary status line and whether the payment/billing form expands between the summary and footer.
  - Stored trial length in a single `TRIAL_DAYS = 7` constant powering every trial mention and computed `{trial end date}` (eliminating all `"14"` references).
  - Built one continuous 3-section card form (shown only under **"Add card now"**): **Card details** (encrypted provider-field slots for card number, expiry, CVC, name on card + Visa/Mastercard/Amex logos), **Billing details** (defaulting Country to `Malaysia`), and **E-invoice (MyInvois) details** (defaulting phone code to `MY +60` with LHDN helper text). Removed inner `Save details`/`Cancel` buttons, `Incomplete` badge, required counter, red asterisks (marking only optional fields with `(optional)`), and the single-option Card radio row.
  - Added inline per-field validation on blur and on submit (scrolling to and focusing the first invalid field when submitting **"Add card now"**), while preserving typed values across mode switches and stacking option cards & all form fields single-column on mobile.
  - Mirrored all Step 5 & Step 6 updates in `html/onboarding-wizard.html`.
- **Files:** `src/components/onboarding/v2/StepPaymentMethod.vue`, `src/views/OnboardingView.vue`, `html/onboarding-wizard.html`
- **Connections Updated:** `html/onboarding-wizard.html` ↔ `src/views/OnboardingView.vue`
- **Decisions & Gotchas:** Step 5 stage is top-aligned (no `my-auto` vertical re-centering) so toggling between **"Add card now"** and **"Add card later"** keeps Items 1–4 pixel-locked with zero vertical jump. `country` (`'Malaysia'`) and `contactDialCode` (`'+60'`) default to Malaysia regardless of Step 2 selection. All Vue styling uses semantic tokens only (0 violations).
- **Open Follow-ups:** None

---

## [2026-11-21] Onboarding v2 Step 1: Primary Use Case & Referral Code
- **Scope:** Onboarding v2 (`OnboardingView.vue`, `StepCompanyNameType.vue`, `OnboardingTopStepper.vue`) & Standalone HTML Mirror (`html/onboarding-wizard.html`)
- **Summary:**
  - Replaced the 3-card "Company Type" selector in Step 1 with the 2-card **"How will your company use RakanSales?"** selector (**Sales & Lead Management** and **Customer & Service Support**) with icons and selection check indicators.
  - Added an optional **Referral Code (if any)** input field below the use case cards and updated Step 1 validation to require Company Name + Primary Use Case (leaving Referral Code optional).
  - Updated Step 1 stepper subtitle to `"Company details & primary use case"`, unified the primary step progression button label to `"Next"` across all 4 onboarding steps, adjusted stage container to `min-h-[520px] gap-6` so Step 1 fits cleanly without clipping, and mirrored all changes in `html/onboarding-wizard.html`.
- **Files:** `src/components/onboarding/v2/StepCompanyNameType.vue`, `src/views/OnboardingView.vue`, `src/components/onboarding/v2/OnboardingTopStepper.vue`, `html/onboarding-wizard.html`
- **Connections Updated:** `html/onboarding-wizard.html` ↔ `src/views/OnboardingView.vue`
- **Decisions & Gotchas:** Replaced `formData.business.companyType` with `formData.business.useCase` (`'sales' | 'support'`) and added `formData.business.referralCode` (optional). Used semantic tokens exclusively in Vue components (0 violations in `audit-tokens.cjs --batch 8`).
- **Open Follow-ups:** None

---

## [2026-11-21] Interactive Dashboard Onboarding Walkthrough (Storylane / Supademo Style)
- **Scope:** Dashboard, Top Navigation Bar, UI Store, Semantic Theming
- **Summary:**
  - Built `src/components/dashboard/DashboardInteractiveTour.vue` — a 9-step interactive screen walkthrough modeled after Storylane and Supademo with a minimal Welcome cover card (eyebrow + title + description + centered Start Tour CTA), lighter morphing SVG spotlight cutout, click-through guards, pulsing hotspot beacons overlapping the spotlight edge by 40%, minimal inverted high-contrast floating callout cards (black in light mode, white in dark mode, with unified `← step/total` back button and `Next` CTA), single-vector smooth travel transitions, bottom scrubber dock, keyboard navigation (`←`/`→`/`Esc`), and a minimal confetti completion card.
  - Added an on-demand **Tour** trigger button in `TopNav.vue` directly beside the Help (`?`) button (never auto-opens on landing) and wired the Help dropdown's "Page Tour" option to launch the same walkthrough (auto-navigating to `/dashboard` when triggered from other routes).
  - Added `data-tour` hooks and `DashboardTourController` in `DashboardView.vue`, bumped the slide-over opportunity drawer to `z-[70]` so it clears `TopNav` (`z-[60]`), and added semantic tour tokens (`--tour-scrim`, `--tour-callout`, `--tour-callout-foreground`, `--tour-callout-muted`, `--tour-callout-border`) to `src/assets/index.css` for light and dark modes.
- **Files:** `src/components/dashboard/DashboardInteractiveTour.vue`, `src/views/DashboardView.vue`, `src/components/layout/TopNav.vue`, `src/stores/ui.ts`, `src/assets/index.css`
- **Connections Updated:** `src/stores/ui.ts` (`isDashboardTourOpen`, `startDashboardTour`, `closeDashboardTour`, `toggleDashboardTour`) shared between `TopNav.vue` and `DashboardView.vue`
- **Decisions & Gotchas:** Tour defaults strictly to closed (`isDashboardTourOpen = false`) and auto-closes on `DashboardView` unmount; if sample data was cleared, starting the tour re-enables demo data so charts and active opportunities remain interactive.
- **Open Follow-ups:** Optionally extend the interactive walkthrough pattern to other key modules (Omnichannel, Deals Pipeline) if needed.

---

## [2026-11-21] Set up `.context/` Project Map & Session Continuity System
- **Scope:** Project documentation, agent workflow, and drift-checking tooling
- **Summary:**
  - Created `.context/PROJECT_MAP.md` as the single-read hub covering all 30 views, 3 Pinia stores, 6 `localStorage` keys, query-param deep links, stealth nav items, standalone HTML mirrors, and unwired placeholders.
  - Created `.context/TASK_LOG.md` seeded from git history as the append-only chronological log.
  - Updated `AGENTS.md` with mandatory start-of-session read and end-of-task recording rules.
  - Added `scripts/check-map.cjs` (`npm run map:check`) to detect undocumented routes, views, or stores automatically.
  - Added a deprecation banner to `docs/project_context.md` redirecting to `.context/PROJECT_MAP.md` and `DESIGN.md`.
- **Files:** `.context/PROJECT_MAP.md`, `.context/TASK_LOG.md`, `AGENTS.md`, `scripts/check-map.cjs`, `package.json`, `docs/project_context.md`
- **Connections Updated:** `package.json` (`map:check` script)
- **Decisions & Gotchas:** Kept `.context/PROJECT_MAP.md` strictly focused on current state + last 5 tasks so context size stays flat over time; full history stays here in `TASK_LOG.md`.
- **Open Follow-ups:** Optionally add `.context/modules/<name>.md` deep briefs for large views (`OmnichannelView`, `AIAssistantsTab`, `DealsView`) as they are modified next.

---

## Historical Milestones (Seeded from Git History)

## [2026-11-02] CSS Token Refinements & Guidelines View Update (`e166597`)
- **Scope:** Design System, Theming, Guidelines
- **Summary:** Updated CSS token values in `src/assets/index.css`, refreshed `src/data/colorTokensData.ts`, and aligned `src/views/GuidelinesView.vue` with the finalized token catalog.
- **Files:** `src/assets/index.css`, `src/data/colorTokensData.ts`, `src/views/GuidelinesView.vue`

## [2026-11-02] Full System Dark Mode & Semantic Tokenization (`f6b65dc`, `50d0bb3`)
- **Scope:** Entire application (all 30 views, UI primitives, layouts, charts)
- **Summary:**
  - Implemented 56-token Light/Dark theme architecture in `src/assets/index.css` with reactive `useTheme.ts` and OKLCH-to-hex chart theming in `useChartTheme.ts`.
  - Migrated raw palette colors and `dark:` overrides across components using `scripts/audit-tokens.cjs`, `scripts/codemod-tokens.cjs`, and `scripts/verify-contrast.cjs`.
  - Documented strict theming rules in `AGENTS.md` and `DESIGN.md`.
- **Files:** `src/assets/index.css`, `src/composables/useTheme.ts`, `src/composables/useChartTheme.ts`, `AGENTS.md`, `DESIGN.md`, `scripts/*`

## [2026-10-25] AI Assistants Studio & Dashboard Refinements (`b7f6f19`, `4ea04ea`)
- **Scope:** Settings → AI Assistants, Dashboard
- **Summary:** Expanded `src/components/settings/AIAssistantsTab.vue` (multi-assistant management, live metrics, configuration studio) and refined `src/views/DashboardView.vue` layout and components.
- **Files:** `src/components/settings/AIAssistantsTab.vue`, `src/views/DashboardView.vue`

## [2026-10-24] Omnichannel, Contact Drawer & Deals Pipeline Updates (`0691e5b`)
- **Scope:** Omnichannel, Deals
- **Summary:** Refined `ContactDrawer.vue`, `OmnichannelView.vue`, and `DealsView.vue` interactions and modal/panel ergonomics.
- **Files:** `src/components/omnichannel/ContactDrawer.vue`, `src/views/OmnichannelView.vue`, `src/views/DealsView.vue`

## [2026-10-16] Partner Withdrawal, AI Assistants Tab & Navigation Updates (`57f1531`)
- **Scope:** Partner Portal, Settings, Navigation
- **Summary:** Added `PartnerWithdrawalView.vue` (`/partner/withdrawal`), introduced `AIAssistantsTab.vue` with `/settings/ai-assistants` redirect, and updated `Sidebar.vue` / `SecondaryPanel.vue`.
- **Files:** `src/views/partner/PartnerWithdrawalView.vue`, `src/components/settings/AIAssistantsTab.vue`, `src/router/index.ts`, `src/components/layout/SecondaryPanel.vue`

## [2026-09-25] Setup Wizard, Onboarding V2 & Partner Portal Views (`7441778`)
- **Scope:** Onboarding, Setup Wizard, Partner Portal, Standalone HTML
- **Summary:** Added `SetupWizardView.vue`, Onboarding v2 flow (`OnboardingView.vue` + `src/components/onboarding/v2/*`), Partner Portal views (`Overview`, `Program`, `Referrals`, `Commissions`, `Kit` + `src/stores/partner.ts` + `PartnerTrackSwitcher.vue`), and standalone HTML mirrors.
- **Files:** `src/views/SetupWizardView.vue`, `src/views/OnboardingView.vue`, `src/views/partner/*`, `src/stores/partner.ts`, `html/*`

## [2026-09-14] Auth, Onboarding V1 & Partner Registration (`4dfdf1a`)
- **Scope:** Auth, Onboarding, Partner Registration, Settings
- **Summary:** Added `AuthView.vue` (`/auth`), `OnboardingV1View.vue`, `PartnerRegisterView.vue` (`/partner/register` standalone), and updated Settings tabs.
- **Files:** `src/views/AuthView.vue`, `src/views/OnboardingV1View.vue`, `src/views/PartnerRegisterView.vue`, `src/views/SettingsView.vue`

## [2026-08-20] Initial Prototype Release, Dashboard & Automation (`d2298c1`..`0b995b6`)
- **Scope:** Core CRM prototype foundation
- **Summary:** Initialized Vue 3 + Vite + Tailwind v4 + Shadcn/Vue CRM prototype with Dashboard, Omnichannel, Deals Kanban, Contacts (2,500 seeded), Companies, Events, Campaigns, Web Forms suite, Appointments (Calendar + Booking Pages), Add-ons, Settings/Automation, Design System, and Guidelines.
- **Files:** `src/*`, `docs/*`
