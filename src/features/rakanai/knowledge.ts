import type { KnowledgeEntry, PageKnowledge } from './types';

export const PAGE_KNOWLEDGE: PageKnowledge[] = [
  {
    routePrefix: '/dashboard',
    pageName: 'Dashboard',
    description: 'Executive overview of revenue, active pipeline, conversion speed, and stale deal alerts.',
    guideSlug: 'dashboard',
    guideOverview:
      'The Dashboard brings your revenue, active pipeline, conversion velocity, and response SLA together in one place. Switch tabs to inspect Sale, Pipeline, Marketing, or Support views, adjust date presets, or export your data as CSV.',
    guideTips: [
      'Use the Date Range picker in the top-right to compare periods across your workspace.',
      'Click **Export CSV** to download the current dashboard dataset for offline reporting.',
      'Follow up on **stale deals** directly from the Operations Health card with one click.',
      'Toggle prepopulated sample data anytime from the 3-dot **Dashboard Actions** menu.',
    ],
    hasTour: true,
    suggestedQuestions: [
      'How do I change the date range?',
      'What does Active Pipeline mean?',
      'How do I export this data?',
      'Why are some deals marked stale?',
    ],
    entries: [
      {
        id: 'dash-date-range',
        question: 'How do I change the date range?',
        keywords: ['date', 'range', 'period', 'preset', 'days', 'month', 'quarter', 'time', 'calendar', 'filter'],
        answer:
          'You can switch the reporting timeframe from the **Date Range** picker in the top-right header of the Dashboard.',
        steps: [
          'Click the **Date Range** button next to **Export CSV**.',
          'Pick a preset like **Last 7 Days**, **Last 30 Days**, **This Quarter**, or **Year to Date**.',
          'All KPI cards, charts, and opportunity tables update immediately.',
        ],
        highlightId: 'dashboard-date-range',
        highlightLabel: 'Show me',
        tourRoute: '/dashboard',
        followUps: ['How do I export this data?', 'What does Active Pipeline mean?'],
      },
      {
        id: 'dash-active-pipeline',
        question: 'What does Active Pipeline mean?',
        keywords: ['active pipeline', 'pipeline', 'metric', 'kpi', 'formula', 'open deals', 'value', 'mean'],
        answer:
          '**Active Pipeline** is the combined value of all open deals currently moving through qualification, proposal, and negotiation for the selected period. Closed Won and Closed Lost deals are excluded so you always see what is still in play.',
        highlightId: 'dashboard-active-pipeline',
        highlightLabel: 'Show me',
        navigateTo: { route: '/deals', label: 'Go to Deals' },
        followUps: ['Why are some deals marked stale?', 'How do I change the date range?'],
      },
      {
        id: 'dash-export',
        question: 'How do I export this data?',
        keywords: ['export', 'csv', 'download', 'report', 'spreadsheet', 'excel', 'pdf', 'print'],
        answer:
          'You can export your current Dashboard dataset in one click using **Export CSV**, or print an executive summary from the 3-dot menu.',
        steps: [
          'Set your preferred **Dashboard tab** and **Date Range** first.',
          'Click the green **Export CSV** button in the top-right header.',
          'For a printable PDF summary, click the 3-dot menu and choose **Print / Export PDF**.',
        ],
        highlightId: 'dashboard-export-csv',
        highlightLabel: 'Show me',
        followUps: ['How do I change the date range?', 'How do I clear or load sample data?'],
      },
      {
        id: 'dash-stale-deals',
        question: 'Why are some deals marked stale?',
        keywords: ['stale', 'inactive', 'nudge', 'follow-up', 'follow up', 'red', 'overdue', 'stuck', 'deals'],
        answer:
          'A deal is marked **stale** when it has had no logged activity or customer reply for more than 3 days. RakanSales flags these so your reps can follow up before leads go cold.',
        steps: [
          'Check the **stale deals** alert button on the Overview tab.',
          'Click **Send WhatsApp follow-up to stale deals** to queue an automated nudge.',
          'Or jump into **Deals** to inspect individual opportunities and assign an owner.',
        ],
        highlightId: 'dashboard-stale-deals',
        highlightLabel: 'Show me',
        navigateTo: { route: '/deals', label: 'Go to Deals' },
        followUps: ['What does Active Pipeline mean?', 'Take the Dashboard tour'],
      },
      {
        id: 'dash-tabs',
        question: 'What are the Dashboard tabs for?',
        keywords: ['tab', 'tabs', 'overview', 'sale', 'marketing', 'support', 'switch', 'views'],
        answer:
          'The top-left tab bar lets you switch between focused views without leaving the Dashboard: **Overview**, **Pipeline**, **Marketing**, and **Support**. Each tab tailors its charts and KPIs to that team.',
        highlightId: 'dashboard-tabs',
        highlightLabel: 'Show me',
        followUps: ['How do I change the date range?', 'How do I export this data?'],
      },
      {
        id: 'dash-sample-data',
        question: 'How do I clear or load sample data?',
        keywords: ['sample', 'demo', 'dummy', 'clear', 'reset', 'red dot', 'kebab', 'zero'],
        answer:
          'When demo data is active, a small red dot appears on the 3-dot **Dashboard Actions** button next to **Export CSV**.',
        steps: [
          'Click the 3-dot menu button in the top-right header.',
          'Choose **Clear prepopulated sample data** to reset metrics to zero, or **Load sample data** to explore with realistic demo figures.',
        ],
        highlightId: 'dashboard-kebab',
        highlightLabel: 'Show me',
        followUps: ['How do I export this data?', 'Take the Dashboard tour'],
      },
      {
        id: 'dash-tour',
        question: 'Can you walk me through the Dashboard?',
        keywords: ['tour', 'walkthrough', 'onboarding', 'guide', 'tutorial', 'demo', 'show around'],
        answer:
          'Sure! The interactive Dashboard tour walks you through changing date ranges, inspecting KPIs, nudging stale deals, and messaging an opportunity right on your live screen.',
        tourRoute: '/dashboard',
        followUps: ['How do I change the date range?', 'Why are some deals marked stale?'],
      },
    ],
  },
  {
    routePrefix: '/omnichannel',
    pageName: 'Conversations',
    description: 'Unified inbox for WhatsApp, Email, Instagram Direct, and Website Chat.',
    guideSlug: 'conversations',
    guideOverview:
      'Conversations combines every customer channel—WhatsApp Business, Support Email, Instagram, and Website Chat—into a single 3-pane triage inbox so your team never misses a reply.',
    guideTips: [
      'Filter by **Reply Required**, **Late Reply**, or **Unread** to tackle urgent threads first.',
      'Switch the composer to **Private Note** to mention teammates without alerting the customer.',
      'Use the right-hand **Contact Drawer** to inspect CRM records or create a deal mid-chat.',
    ],
    suggestedQuestions: [
      'How do I filter unread or late conversations?',
      'What is the difference between Reply and Private Note?',
      'How do I assign a conversation to an agent?',
      'Why is a conversation marked Late Reply?',
    ],
    entries: [
      {
        id: 'conv-filters',
        question: 'How do I filter unread or late conversations?',
        keywords: ['filter', 'unread', 'late', 'search', 'sort', 'inbox', 'find', 'triage'],
        answer:
          'You can narrow down the inbox using the **Search Conversations** box or the **Filters** button in the left pane.',
        steps: [
          'Click the **Search Conversations** input to search by customer name or message text.',
          'Click the **Filters** button beside the search bar to filter by channel, status, SLA, or assignee.',
          'Use the quick filter chips to jump straight to **Unread** or **Late Reply** threads.',
        ],
        highlightId: 'conversations-filters',
        highlightLabel: 'Show me',
        followUps: ['Why is a conversation marked Late Reply?', 'How do I assign a conversation to an agent?'],
      },
      {
        id: 'conv-private-note',
        question: 'What is the difference between Reply and Private Note?',
        keywords: ['private note', 'note', 'internal', 'reply', 'composer', 'whisper', 'mention', 'team'],
        answer:
          '**Reply** sends a message directly to the customer on their active channel (like WhatsApp or Email). **Private Note** stays strictly internal—only your team can see it, making it ideal for handoffs and manager reviews.',
        steps: [
          'Open any conversation thread.',
          'Click the **Private Note** tab at the top of the message composer.',
          'Type your internal note and send—it will appear highlighted so it is never confused with a customer message.',
        ],
        highlightId: 'conversations-private-note',
        highlightLabel: 'Show me',
        followUps: ['How do I assign a conversation to an agent?', 'How do I start a new message?'],
      },
      {
        id: 'conv-assign',
        question: 'How do I assign a conversation to an agent?',
        keywords: ['assign', 'agent', 'owner', 'teammate', 'handoff', 'reassign', 'route'],
        answer:
          'You can assign or reassign a conversation right from the active chat header without leaving the thread.',
        steps: [
          'Select the conversation in the left inbox pane.',
          'Click the **Assignee** dropdown in the top bar of the chat window.',
          'Pick a teammate—RakanSales logs the handoff automatically in the thread timeline.',
        ],
        highlightId: 'conversations-assign',
        highlightLabel: 'Show me',
        followUps: ['What is the difference between Reply and Private Note?', 'How do I invite my team?'],
      },
      {
        id: 'conv-sla',
        question: 'Why is a conversation marked Late Reply?',
        keywords: ['late', 'sla', 'breach', 'overdue', 'red badge', 'waiting', 'response time'],
        answer:
          'A **Late Reply** badge appears when an open customer message has waited beyond your response SLA (4+ hours without an outbound reply). Replying or resolving the conversation clears the alert.',
        highlightId: 'conversations-search',
        highlightLabel: 'Show me',
        followUps: ['How do I filter unread or late conversations?', 'How do I configure SLA rules in Settings?'],
      },
      {
        id: 'conv-compose',
        question: 'How do I start a new message?',
        keywords: ['compose', 'new message', 'start chat', 'outbound', 'whatsapp', 'send'],
        answer:
          'Click the **Compose** icon in the top-right corner of the Conversations sidebar to start an outbound WhatsApp or Email message to any contact.',
        highlightId: 'conversations-compose',
        highlightLabel: 'Show me',
        followUps: ['How do I send a WhatsApp broadcast campaign?', 'How do I connect WhatsApp?'],
      },
      {
        id: 'conv-guide',
        question: 'Is there a quick guide for the inbox?',
        keywords: ['guide', 'tutorial', 'walkthrough', 'tips', 'learn', 'how to use'],
        answer:
          'Yes! Click the **Guide** pill right next to the Conversations heading to open the visual 5-step Omnichannel walkthrough.',
        highlightId: 'conversations-guide',
        highlightLabel: 'Show me',
        followUps: ['How do I filter unread or late conversations?', 'What is the difference between Reply and Private Note?'],
      },
    ],
  },
  {
    routePrefix: '/contacts',
    pageName: 'Contacts',
    description: 'Central CRM directory for leads, customers, lifecycle stages, and bulk imports.',
    guideSlug: 'contacts',
    guideOverview:
      'Contacts stores every individual lead and customer in your workspace, complete with lifecycle stages, linked companies, and engagement history.',
    guideTips: [
      'Use **Import** to upload spreadsheets in bulk, or click **Add Contact** to create one record.',
      'Combine the **Search** bar with **Status**, **Stage**, and **Company** dropdowns to segment fast.',
      'Try **Scan Name Card** under Contacts to capture printed business cards via OCR.',
    ],
    suggestedQuestions: [
      'How do I add a new contact?',
      'How do I import contacts from a spreadsheet?',
      'What do the lifecycle stages mean?',
      'How do I filter contacts by company or status?',
    ],
    entries: [
      {
        id: 'contacts-add',
        question: 'How do I add a new contact?',
        keywords: ['add', 'new', 'create', 'contact', 'lead', 'person'],
        answer: 'Click the green **Add Contact** button in the top-right corner of the Contacts Database.',
        steps: [
          'Click **Add Contact** in the page header.',
          'Fill in the contact name, email, phone number, company, and lifecycle stage.',
          'Save to add them immediately to your CRM directory.',
        ],
        highlightId: 'contacts-add',
        highlightLabel: 'Show me',
        followUps: ['How do I import contacts from a spreadsheet?', 'Can I scan a business name card?'],
      },
      {
        id: 'contacts-import',
        question: 'How do I import contacts from a spreadsheet?',
        keywords: ['import', 'csv', 'excel', 'upload', 'bulk', 'spreadsheet', 'migrate'],
        answer:
          'You can bring in existing leads in bulk using the **Import** button next to **Add Contact**.',
        steps: [
          'Click **Import** in the top-right header.',
          'Upload a CSV or spreadsheet file and map columns to RakanSales contact fields.',
          'Review duplicates and confirm to populate your directory.',
        ],
        highlightId: 'contacts-import',
        highlightLabel: 'Show me',
        followUps: ['How do I filter contacts by company or status?', 'How do I add a new contact?'],
      },
      {
        id: 'contacts-filters',
        question: 'How do I filter contacts by company or status?',
        keywords: ['filter', 'search', 'company', 'status', 'stage', 'find', 'segment'],
        answer:
          'Use the CRM toolbar above the contacts table to combine keyword search with **Status**, **Stage**, and **Company** dropdown filters.',
        highlightId: 'contacts-filters',
        highlightLabel: 'Show me',
        followUps: ['What do the lifecycle stages mean?', 'How do I launch a campaign to these contacts?'],
      },
      {
        id: 'contacts-lifecycle',
        question: 'What do the lifecycle stages mean?',
        keywords: ['lifecycle', 'stage', 'subscriber', 'lead', 'opportunity', 'customer', 'mean'],
        answer:
          'Lifecycle stages track where a person sits in your buying journey: **Subscriber** (opted in), **Lead** (showed interest), **Opportunity** (linked to an active deal), and **Customer** (closed won).',
        highlightId: 'contacts-filters',
        highlightLabel: 'Show me',
        navigateTo: { route: '/deals', label: 'Go to Deals' },
        followUps: ['How do I filter contacts by company or status?', 'How do I add a new contact?'],
      },
      {
        id: 'contacts-scan',
        question: 'Can I scan a business name card?',
        keywords: ['scan', 'name card', 'business card', 'ocr', 'camera', 'roadshow'],
        answer:
          'Yes! RakanSales includes an AI **Scan Name Card** tool that extracts name, phone, email, and company from printed business cards straight into Contacts.',
        navigateTo: { route: '/contacts/scan-namecard', label: 'Go to Scan Name Card' },
        followUps: ['How do I add a new contact?', 'How do I import contacts from a spreadsheet?'],
      },
      {
        id: 'contacts-search',
        question: 'How do I quickly search for a contact?',
        keywords: ['lookup', 'phone', 'email', 'find contact', 'quick search'],
        answer:
          'Type any part of a name, email, phone number, company, or job role into the **Search** input at the top of the table for instant filtering across all records.',
        highlightId: 'contacts-search',
        highlightLabel: 'Show me',
        followUps: ['How do I filter contacts by company or status?', 'How do I import contacts from a spreadsheet?'],
      },
    ],
  },
  {
    routePrefix: '/deals',
    pageName: 'Deals',
    description: 'Visual Kanban, List, and Forecast pipeline to manage deals from Lead to Won.',
    guideSlug: 'deals',
    guideOverview:
      'The Deals workspace lets your sales team drag opportunities across pipeline stages, switch between Kanban, List, and Forecast views, and filter by owner or deal value.',
    guideTips: [
      'Drag deal cards between columns on the **Kanban Board** to update stage and value totals.',
      'Use the **View Toggle** in the top-left to switch between Kanban, List, and Value Forecast.',
      'Select multiple cards to bulk-reassign agents, change urgency, or move stages at once.',
    ],
    suggestedQuestions: [
      'How do I add a new deal?',
      'How do I switch between Kanban, List, and Forecast views?',
      'How do I filter deals by sales agent?',
      'Why do some deal cards show Hot or age badges?',
    ],
    entries: [
      {
        id: 'deals-add',
        question: 'How do I add a new deal?',
        keywords: ['add', 'new', 'create', 'deal', 'opportunity'],
        answer: 'Click the green **Add Deal** button in the top-left of the Deals header.',
        steps: [
          'Click **Add Deal** beside the view switcher.',
          'Enter the deal title, client, value, owner, and starting stage.',
          'Save—your new card appears immediately in its pipeline column.',
        ],
        highlightId: 'deals-add',
        highlightLabel: 'Show me',
        followUps: ['How do I switch between Kanban, List, and Forecast views?', 'How do I filter deals by sales agent?'],
      },
      {
        id: 'deals-views',
        question: 'How do I switch between Kanban, List, and Forecast views?',
        keywords: ['view', 'kanban', 'list', 'forecast', 'switch', 'layout', 'table', 'board'],
        answer:
          'Use the 3-icon **View Toggle** in the top-left of the Deals toolbar to switch between **Kanban Board**, **List View**, and **Value Forecast**.',
        highlightId: 'deals-view-toggle',
        highlightLabel: 'Show me',
        followUps: ['How do I filter deals by sales agent?', 'How do I add a new deal?'],
      },
      {
        id: 'deals-agent',
        question: 'How do I filter deals by sales agent?',
        keywords: ['agent', 'owner', 'rep', 'everyone', 'filter', 'teammate', 'mine'],
        answer:
          'Click the **Agent Filter** dropdown on the top-right (defaulting to **Everyone**) to view only deals owned by a specific teammate, or click **Filters** to filter by minimum deal value too.',
        highlightId: 'deals-agent-filter',
        highlightLabel: 'Show me',
        followUps: ['How do I search for a specific deal?', 'Why do some deal cards show Hot or age badges?'],
      },
      {
        id: 'deals-filters',
        question: 'How do I use deal filters and search?',
        keywords: ['search', 'value', 'minimum', 'criteria', 'find deal'],
        answer:
          'Type in **Search for Deals** (or press `⌘K` / `Ctrl+K`) to search by deal title or company, or click **Filters** on the right to set deal value and owner filters.',
        highlightId: 'deals-filters',
        highlightLabel: 'Show me',
        followUps: ['How do I filter deals by sales agent?', 'How do I add a new deal?'],
      },
      {
        id: 'deals-badges',
        question: 'Why do some deal cards show Hot or age badges?',
        keywords: ['hot', 'urgent', 'age', 'badge', 'flame', 'stale', 'priority', 'move', 'drag'],
        answer:
          'Cards highlight **Hot** or **Urgent** leads and display how long a deal has stayed in its current stage (e.g., `10d`). Drag any card into a new column—or click it to open details—to keep momentum moving.',
        highlightId: 'deals-search',
        highlightLabel: 'Show me',
        navigateTo: { route: '/dashboard', label: 'Go to Dashboard' },
        followUps: ['How do I filter deals by sales agent?', 'How do I add a new deal?'],
      },
      {
        id: 'deals-bulk',
        question: 'Can I update multiple deals at once?',
        keywords: ['bulk', 'multiple', 'select', 'reassign', 'mass', 'delete'],
        answer:
          'Yes! Select checkboxes on deal cards to reveal the **Bulk Action Bar** at the top, where you can **Reassign Agent**, **Update Stage**, **Change Urgency**, or **Delete Selected** in one go.',
        highlightId: 'deals-view-toggle',
        highlightLabel: 'Show me',
        followUps: ['How do I add a new deal?', 'How do I filter deals by sales agent?'],
      },
    ],
  },
  {
    routePrefix: '/campaigns',
    pageName: 'Campaigns',
    description: 'Launch and track unified WhatsApp template broadcasts and Email campaigns.',
    guideSlug: 'campaigns',
    guideOverview:
      'Campaigns lets you run both WhatsApp Business template broadcasts and Email marketing campaigns from one unified workspace, complete with audience targeting and delivery analytics.',
    guideTips: [
      'Click **New WhatsApp Campaign** to send Meta-approved templates to targeted audience segments.',
      'Click **New Email Campaign** to compose rich HTML emails with desktop/mobile previews.',
      'Use the **Channel Filter** pills to view All, WhatsApp, or Email broadcasts separately.',
    ],
    suggestedQuestions: [
      'How do I create a WhatsApp broadcast campaign?',
      'How do I create an Email campaign?',
      'How do I filter campaigns by channel?',
      'Why do WhatsApp campaigns require approved templates?',
    ],
    entries: [
      {
        id: 'camp-whatsapp',
        question: 'How do I create a WhatsApp broadcast campaign?',
        keywords: ['whatsapp', 'broadcast', 'create', 'new', 'send', 'blast', 'campaign'],
        answer:
          'Use the 3-step WhatsApp Campaign wizard to select an approved template, pick your audience segment, and launch.',
        steps: [
          'Click **New WhatsApp Campaign** in the top-right header.',
          'Pick a Meta-approved WhatsApp template and fill in any dynamic variables.',
          'Choose your target audience label, review estimated reach, and schedule or send.',
        ],
        highlightId: 'campaigns-new-whatsapp',
        highlightLabel: 'Show me',
        followUps: ['Why do WhatsApp campaigns require approved templates?', 'How do I create an Email campaign?'],
      },
      {
        id: 'camp-email',
        question: 'How do I create an Email campaign?',
        keywords: ['email', 'newsletter', 'create', 'new', 'compose', 'subject'],
        answer:
          'Click **New Email Campaign** in the top-right header to open the 3-step Email builder with subject line, rich formatting, audience selection, and mobile/desktop preview.',
        highlightId: 'campaigns-new-email',
        highlightLabel: 'Show me',
        followUps: ['How do I filter campaigns by channel?', 'How do I create a WhatsApp broadcast campaign?'],
      },
      {
        id: 'camp-filter',
        question: 'How do I filter campaigns by channel?',
        keywords: ['filter', 'channel', 'all', 'whatsapp', 'email', 'search', 'list'],
        answer:
          'Use the **Channel Filter** pill bar above the campaigns table to switch between **All**, **WhatsApp**, and **Email** campaigns, or search by campaign name and audience label.',
        highlightId: 'campaigns-channel-filter',
        highlightLabel: 'Show me',
        followUps: ['How do I check campaign delivery and open rates?', 'How do I create a WhatsApp broadcast campaign?'],
      },
      {
        id: 'camp-templates',
        question: 'Why do WhatsApp campaigns require approved templates?',
        keywords: ['template', 'approved', 'meta', 'policy', '24 hour', 'window', 'why'],
        answer:
          'WhatsApp Business API rules require pre-approved templates whenever you start a conversation outside the 24-hour customer reply window. This protects your sender rating and keeps delivery rates high.',
        highlightId: 'campaigns-new-whatsapp',
        highlightLabel: 'Show me',
        followUps: ['How do I connect WhatsApp?', 'How do I create a WhatsApp broadcast campaign?'],
      },
      {
        id: 'camp-metrics',
        question: 'How do I check campaign delivery and open rates?',
        keywords: ['results', 'metrics', 'delivery', 'open rate', 'reply', 'click', 'analytics', 'report'],
        answer:
          'The KPI strip at the top shows overall **Avg Delivery** and **Avg Open** rates. Click any sent campaign row in the table to open its detailed **Campaign Results** breakdown.',
        highlightId: 'campaigns-channel-filter',
        highlightLabel: 'Show me',
        followUps: ['How do I create a WhatsApp broadcast campaign?', 'How do I create an Email campaign?'],
      },
      {
        id: 'camp-audience',
        question: 'How do I target specific customer groups?',
        keywords: ['audience', 'segment', 'label', 'tag', 'target', 'recipients'],
        answer:
          'In Step 2 of the campaign wizard, select one of your CRM **Audience Labels** (such as VIP Customers, Warm Leads, or Event Attendees). RakanSales automatically counts eligible recipients before you send.',
        highlightId: 'campaigns-new-whatsapp',
        highlightLabel: 'Show me',
        navigateTo: { route: '/contacts', label: 'Go to Contacts' },
        followUps: ['How do I create a WhatsApp broadcast campaign?', 'How do I filter contacts by company or status?'],
      },
    ],
  },
  {
    routePrefix: '/settings',
    pageName: 'Settings',
    description: 'Configure channels, agents, roles, AI assistants, and workspace automation.',
    guideSlug: 'settings',
    guideOverview:
      'Settings is your workspace control center. Use the Settings Directory search bar to jump straight to Inboxes, Agents, Roles, AI Behaviour, Automation Rules, or Billing.',
    guideTips: [
      'Type any keyword (like "WhatsApp", "SLA", or "Agents") in the **Settings Directory** search bar.',
      'Manage team invitations and seat permissions under **Agents** and **Roles**.',
      'Configure AI replies, guardrails, and knowledge sources under the **AI Assistant** section.',
    ],
    suggestedQuestions: [
      'How do I connect WhatsApp or other inboxes?',
      'How do I invite my team and set roles?',
      'How do I configure AI Assistants?',
      'How do I find a specific setting quickly?',
    ],
    entries: [
      {
        id: 'settings-inboxes',
        question: 'How do I connect WhatsApp or other inboxes?',
        keywords: ['whatsapp', 'inbox', 'inboxes', 'channel', 'connect', 'email', 'instagram', 'livechat'],
        answer:
          'You can connect WhatsApp Business, Support Email, Instagram Direct, and Website Chat under **Inboxes** in Settings.',
        steps: [
          'Open **Inboxes** from the Settings sidebar (or click it under **Recently Visited**).',
          'Choose the channel you want to connect (e.g., **WhatsApp Business**).',
          'Follow the authentication prompt and assign default agents or AI auto-replies.',
        ],
        highlightId: 'settings-sidebar',
        highlightLabel: 'Show me',
        followUps: ['How do I configure AI Assistants?', 'How do I invite my team and set roles?'],
      },
      {
        id: 'settings-agents',
        question: 'How do I invite my team and set roles?',
        keywords: ['invite', 'team', 'agent', 'agents', 'member', 'role', 'roles', 'permission', 'seat', 'user'],
        answer:
          'Manage teammates from the **Agents**, **Teams**, and **Roles** tabs in the left Settings sidebar.',
        steps: [
          'Click **Agents** under **Team & Workspace** in the Settings sidebar.',
          'Click **Invite Agent**, enter their email, and assign a role (Admin, Sales Manager, or Agent).',
          'Customize fine-grained permissions anytime under **Roles**.',
        ],
        highlightId: 'settings-sidebar',
        highlightLabel: 'Show me',
        followUps: ['How do I connect WhatsApp or other inboxes?', 'How do I find a specific setting quickly?'],
      },
      {
        id: 'settings-ai',
        question: 'How do I configure AI Assistants?',
        keywords: ['ai', 'bot', 'assistant', 'assistants', 'behaviour', 'behavior', 'guardrail', 'prompt', 'training'],
        answer:
          'Head to the **AI Assistant** group in the Settings sidebar to train knowledge docs, set tone and guardrails under **AI Behaviour**, and assign AI agents to specific channels.',
        highlightId: 'settings-sidebar',
        highlightLabel: 'Show me',
        followUps: ['How do I connect WhatsApp or other inboxes?', 'How do I set up automation rules?'],
      },
      {
        id: 'settings-search',
        question: 'How do I find a specific setting quickly?',
        keywords: ['search', 'find', 'directory', 'shortcut', 'cmd', 'ctrl', 'locate'],
        answer:
          'Use the **Settings Directory** search bar (or click **Search Settings** in the sidebar) to filter across all workspace settings instantly by keyword—like `WhatsApp`, `SLA`, `Roles`, or `Billing`.',
        highlightId: 'settings-search-input',
        highlightLabel: 'Show me',
        followUps: ['How do I connect WhatsApp or other inboxes?', 'How do I invite my team and set roles?'],
      },
      {
        id: 'settings-automation',
        question: 'How do I set up automation rules and SLAs?',
        keywords: ['automation', 'rule', 'workflow', 'sla', 'auto assign', 'trigger'],
        answer:
          'Open **Automation** in the Settings sidebar under **Workflows & Productivity** to build if-this-then-that routing rules, auto-tagging, and SLA breach alerts.',
        highlightId: 'settings-sidebar',
        highlightLabel: 'Show me',
        followUps: ['How do I configure AI Assistants?', 'How do I invite my team and set roles?'],
      },
      {
        id: 'settings-account',
        question: 'Where do I update company info or billing?',
        keywords: ['account', 'company', 'billing', 'plan', 'subscription', 'currency', 'general'],
        answer:
          'Open **Account Settings** in the sidebar for company details and currency, or visit **Add-ons** in the main left rail to manage usage packs and plan upgrades.',
        highlightId: 'settings-search-nav',
        highlightLabel: 'Show me',
        navigateTo: { route: '/addons', label: 'Go to Add-ons' },
        followUps: ['How do I invite my team and set roles?', 'How do I find a specific setting quickly?'],
      },
    ],
  },
  // Secondary & supporting routes so every page has accurate context, guide, and 4 suggestions
  {
    routePrefix: '/companies',
    pageName: 'Companies',
    description: 'Track B2B corporate accounts, linked contacts, and total deal values.',
    guideSlug: 'companies',
    guideOverview:
      'Organize corporate accounts and B2B organizations. Associate multiple contacts, track combined deal values, and monitor company-level engagement.',
    guideTips: [
      'Link primary decision makers directly to each company profile.',
      'Track total contract value across all associated deals in one view.',
      'Store billing addresses and corporate registration details cleanly.',
    ],
    suggestedQuestions: [
      'How do I link contacts to a company?',
      'How do I invite my team?',
      'How do I connect WhatsApp?',
      'What is RakanSales?',
    ],
    entries: [],
  },
  {
    routePrefix: '/events',
    pageName: 'Events',
    description: 'Capture roadshow leads, scan name cards, and trigger AI follow-up messages.',
    guideSlug: 'events',
    guideOverview:
      'Events helps your field team capture leads at roadshows and exhibitions, scan business cards with AI OCR, and send instant automated WhatsApp greetings.',
    guideTips: [
      'Use the **AI Name Card Scanner** during roadshows to capture leads in seconds.',
      'Enable **AI Auto Message** to follow up with booth visitors right away.',
      'Check **Event Analytics** to see lead conversion by event.',
    ],
    suggestedQuestions: [
      'How do I capture leads at an event?',
      'How do I connect WhatsApp?',
      'How do I invite my team?',
      'What is RakanSales?',
    ],
    entries: [],
  },
  {
    routePrefix: '/web-forms',
    pageName: 'Web Forms',
    description: 'Build, publish, and track lead-capture forms that sync directly into your CRM.',
    guideSlug: 'web-forms',
    guideOverview:
      'Web Forms capture visitor inquiries and automatically convert submissions into CRM contacts, companies, or pipeline deals based on your routing rules.',
    guideTips: [
      'Drag fields in the **Form Builder** and map them directly to CRM attributes.',
      'Start from **Form Templates** to launch contact or event signup forms faster.',
      'Review and export incoming leads under **Form Submissions**.',
    ],
    suggestedQuestions: [
      'How do web form leads enter my CRM?',
      'How do I invite my team?',
      'How do I connect WhatsApp?',
      'What is RakanSales?',
    ],
    entries: [],
  },
  {
    routePrefix: '/appointments',
    pageName: 'Appointments',
    description: 'Manage team calendar events and self-serve client booking pages.',
    guideSlug: 'appointments',
    guideOverview:
      'Appointments combines your team schedule with shareable Booking Pages so leads can book demos and consultations based on real-time availability.',
    guideTips: [
      'Configure working hours and buffer intervals between meetings.',
      'Share custom **Booking Pages** links in WhatsApp replies and campaigns.',
      'Press `⌘K` / `Ctrl+K` on the Calendar to search events quickly.',
    ],
    suggestedQuestions: [
      'How do I share a booking page?',
      'How do I connect WhatsApp?',
      'How do I invite my team?',
      'What is RakanSales?',
    ],
    entries: [],
  },
  {
    routePrefix: '/addons',
    pageName: 'Add-ons',
    description: 'Browse usage packs, AI credits, and workspace upgrades.',
    guideSlug: 'addons',
    guideOverview:
      'Add-ons lets you scale WhatsApp conversation packs, AI assistant credits, and extra seats as your sales volume grows.',
    guideTips: [
      'Adjust volume multipliers to preview monthly pricing before checkout.',
      'Review activation and billing history in the add-on activity logs.',
    ],
    suggestedQuestions: [
      'How do I connect WhatsApp?',
      'How do I invite my team?',
      'What is RakanSales?',
      'How do I switch between light and dark mode?',
    ],
    entries: [],
  },
  {
    routePrefix: '/partner',
    pageName: 'Partner Portal',
    description: 'Track referrals, sales deals, commissions, and partner marketing assets.',
    guideSlug: 'partner-portal',
    guideOverview:
      'The Partner Portal supports both Referral Partners and Sales Partners with real-time commission tracking, withdrawal requests, and co-branded kits.',
    guideTips: [
      'Switch between Referral and Sales tracks using the bottom-left **Partner Track Switcher**.',
      'Download co-branded collateral inside **Partner Kit**.',
    ],
    suggestedQuestions: [
      'What is RakanSales?',
      'How do I invite my team?',
      'How do I connect WhatsApp?',
      'How do I switch between light and dark mode?',
    ],
    entries: [],
  },
];

export const GENERIC_ENTRIES: KnowledgeEntry[] = [
  {
    id: 'gen-what-is-rakansales',
    question: 'What is RakanSales?',
    keywords: ['what is rakansales', 'rakansales', 'about', 'platform', 'overview', 'crm', 'features'],
    answer:
      '**RakanSales** is an all-in-one AI CRM built for fast-moving sales and support teams. It brings your **Conversations** (WhatsApp, Email, Instagram, Web Chat), **Contacts**, **Deals** pipeline, **Campaigns**, **Web Forms**, and **AI Assistants** into one workspace.',
    navigateTo: { route: '/dashboard', label: 'Go to Dashboard' },
    followUps: ['How do I connect WhatsApp?', 'How do I invite my team?'],
  },
  {
    id: 'gen-invite-team',
    question: 'How do I invite my team?',
    keywords: ['invite', 'team', 'teammate', 'member', 'agent', 'colleague', 'seat', 'add user', 'staff'],
    answer:
      'You can invite teammates and assign their roles from **Settings → Agents**.',
    steps: [
      'Open **Settings** from the bottom of the left sidebar.',
      'Click **Agents** under **Team & Workspace**.',
      'Click **Invite Agent**, enter their email, and choose their role.',
    ],
    navigateTo: { route: '/settings', label: 'Go to Settings' },
    followUps: ['How do I connect WhatsApp?', 'What is RakanSales?'],
  },
  {
    id: 'gen-connect-whatsapp',
    question: 'How do I connect WhatsApp?',
    keywords: ['connect whatsapp', 'whatsapp', 'channel', 'waba', 'qr', 'phone number', 'setup whatsapp'],
    answer:
      'Connect your WhatsApp Business number under **Settings → Inboxes** so incoming chats appear directly in **Conversations** and can trigger AI replies.',
    steps: [
      'Go to **Settings** and open **Inboxes**.',
      'Select **WhatsApp Business** and complete the Meta connection flow.',
      'Choose which agents or AI Assistant should handle new messages.',
    ],
    navigateTo: { route: '/settings', label: 'Go to Settings' },
    followUps: ['How do I create a WhatsApp broadcast campaign?', 'How do I invite my team?'],
  },
  {
    id: 'gen-dark-mode',
    question: 'How do I switch between light and dark mode?',
    keywords: ['dark', 'light', 'theme', 'mode', 'appearance', 'sun', 'moon'],
    answer:
      'Click the **Sun / Moon** icon right beside the **Help** button in the top navigation bar to toggle between Light and Dark mode anytime. Your preference is saved automatically.',
    followUps: ['What keyboard shortcuts can I use?', 'What is RakanSales?'],
  },
  {
    id: 'gen-shortcuts',
    question: 'What keyboard shortcuts can I use?',
    keywords: ['shortcut', 'shortcuts', 'keyboard', 'hotkey', 'question mark', 'cmd+k', 'ctrl+k', 'esc'],
    answer:
      'RakanSales supports quick keyboard shortcuts across the workspace:',
    steps: [
      'Press `?` anywhere (outside text fields) to open or focus **RakanAI**.',
      'Press `⌘K` (Mac) or `Ctrl+K` (Windows) to jump to global search.',
      'Press `Esc` inside RakanAI to minimize the panel while keeping your chat.',
    ],
    followUps: ['How do I switch between light and dark mode?', 'What is RakanSales?'],
  },
  {
    id: 'gen-events-capture',
    question: 'How do I capture leads at an event?',
    keywords: ['event', 'roadshow', 'booth', 'qr', 'capture', 'name card'],
    answer:
      'Open **Events** from the sidebar to create a roadshow event, scan attendee name cards with the **AI Name Card Scanner**, and turn on **AI Auto Message** to greet leads on WhatsApp automatically.',
    navigateTo: { route: '/events', label: 'Go to Events' },
    followUps: ['How do I connect WhatsApp?', 'Can I scan a business name card?'],
  },
  {
    id: 'gen-webforms',
    question: 'How do web form leads enter my CRM?',
    keywords: ['web form', 'form', 'submission', 'embed', 'website lead'],
    answer:
      'Every published form in **Web Forms** maps its fields to your CRM schema. When a visitor submits a form, RakanSales automatically creates or updates a **Contact** and routes them to your team.',
    navigateTo: { route: '/web-forms', label: 'Go to Web Forms' },
    followUps: ['How do I filter contacts by company or status?', 'How do I add a new deal?'],
  },
  {
    id: 'gen-booking',
    question: 'How do I share a booking page?',
    keywords: ['booking', 'appointment', 'calendar', 'schedule', 'meeting', 'link'],
    answer:
      'Open **Appointments → Booking Pages** to configure your availability and copy your shareable booking link. You can paste that link in WhatsApp replies, emails, or web forms.',
    navigateTo: { route: '/appointments/booking-pages', label: 'Go to Booking Pages' },
    followUps: ['How do I connect WhatsApp?', 'How do I invite my team?'],
  },
];

const FALLBACK_PAGE: PageKnowledge = {
  routePrefix: '/',
  pageName: 'RakanSales',
  description: 'Your all-in-one AI CRM workspace.',
  guideSlug: 'help-center',
  guideOverview:
    'Browse the RakanSales Help Center for step-by-step guides on Dashboard analytics, Omnichannel Conversations, Contacts, Deals, Campaigns, and Settings.',
  guideTips: [
    'Press `?` anytime to ask RakanAI about the page you are on.',
    'Use the left navigation rail to jump between core CRM modules.',
  ],
  suggestedQuestions: [
    'What is RakanSales?',
    'How do I connect WhatsApp?',
    'How do I invite my team?',
    'What keyboard shortcuts can I use?',
  ],
  entries: [],
};

export function getPageKnowledge(routePath: string): PageKnowledge {
  const normalized = routePath || '/dashboard';
  // Match longest prefix first so nested routes win over parent routes
  const sorted = [...PAGE_KNOWLEDGE].sort(
    (a, b) => b.routePrefix.length - a.routePrefix.length
  );
  const found = sorted.find((p) => normalized.startsWith(p.routePrefix));
  return found ?? FALLBACK_PAGE;
}
