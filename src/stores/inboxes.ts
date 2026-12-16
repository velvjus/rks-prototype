import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import type {
  BusinessHoursConfig,
  ChannelType,
  CsatConfig,
  DaySchedule,
  GuidedFlow,
  InboxAgentRef,
  InboxItem,
  InboxRoutingRule,
  InboxTeamRef,
  PreChatField,
} from '@/types/inboxes';

const STORAGE_KEY = 'rakansales_inboxes_v1';

export const WORKSPACE_AGENTS: InboxAgentRef[] = [
  {
    id: 1,
    name: 'Justin Tan',
    role: 'Workspace Admin',
    email: 'justin@rakansales.com',
    avatar: '/avatars/agent_14_chinese_male_skyblue.png',
    online: true,
  },
  {
    id: 2,
    name: 'Sarah Lim',
    role: 'Senior Sales Rep',
    email: 'sarah@rakansales.com',
    avatar: '/avatars/agent_18_malay_female_hijab_rose.png',
    online: true,
  },
  {
    id: 3,
    name: 'David Raj',
    role: 'Sales Rep',
    email: 'david@rakansales.com',
    avatar: '/avatars/agent_12_indian_male_lavender.png',
    online: false,
  },
  {
    id: 4,
    name: 'Emma Wong',
    role: 'Support Specialist',
    email: 'emma@rakansales.com',
    avatar: '/avatars/agent_11_chinese_female_mint.png',
    online: true,
  },
  {
    id: 5,
    name: 'Farah Azman',
    role: 'Customer Success',
    email: 'farah@rakansales.com',
    avatar: '/avatars/agent_13_malay_female_hijab_peach.png',
    online: true,
  },
  {
    id: 6,
    name: 'Marcus Lee',
    role: 'Enterprise AE',
    email: 'marcus@rakansales.com',
    avatar: '/avatars/agent_05_chinese_male_glasses.png',
    online: false,
  },
];

export const WORKSPACE_TEAMS: InboxTeamRef[] = [
  { id: 1, name: 'Sales Team', memberCount: 3 },
  { id: 2, name: 'Support Team', memberCount: 2 },
  { id: 3, name: 'Enterprise Team', memberCount: 2 },
  { id: 4, name: 'General Reception', memberCount: 4 },
];

export const AVAILABLE_CSAT_LABELS = [
  'support',
  'billing',
  'vip',
  'sales',
  'onboarding',
  'enterprise',
  'technical',
];

function createDefaultSchedule(): DaySchedule[] {
  return [
    { day: 'mon', label: 'Monday', open: true, start: '09:00', end: '18:00' },
    { day: 'tue', label: 'Tuesday', open: true, start: '09:00', end: '18:00' },
    { day: 'wed', label: 'Wednesday', open: true, start: '09:00', end: '18:00' },
    { day: 'thu', label: 'Thursday', open: true, start: '09:00', end: '18:00' },
    { day: 'fri', label: 'Friday', open: true, start: '09:00', end: '18:00' },
    { day: 'sat', label: 'Saturday', open: false, start: '09:00', end: '13:00' },
    { day: 'sun', label: 'Sunday', open: false, start: '09:00', end: '13:00' },
  ];
}

export function createDefaultBusinessHours(enabled = true): BusinessHoursConfig {
  return {
    enabled,
    timezone: 'Asia/Kuala_Lumpur',
    schedule: createDefaultSchedule(),
    unavailableMessage:
      "We're currently offline. Leave a message and we'll get back to you during business hours.",
    showPreChatOutsideHours: true,
  };
}

export function createDefaultPreChatFields(): PreChatField[] {
  return [
    {
      id: 'fld-name',
      key: 'full_name',
      label: 'Full Name',
      placeholder: 'e.g. Sarah Lim',
      type: 'text',
      enabled: true,
      required: true,
    },
    {
      id: 'fld-email',
      key: 'email_address',
      label: 'Email Address',
      placeholder: 'e.g. sarah@acme.com',
      type: 'email',
      enabled: true,
      required: true,
    },
    {
      id: 'fld-phone',
      key: 'phone_number',
      label: 'Phone Number',
      placeholder: 'e.g. +60 12-345 6789',
      type: 'phone',
      enabled: true,
      required: false,
    },
    {
      id: 'fld-company',
      key: 'company_name',
      label: 'Company Name',
      placeholder: 'e.g. VeecoTech Sdn Bhd',
      type: 'text',
      enabled: false,
      required: false,
    },
    {
      id: 'fld-industry',
      key: 'industry',
      label: 'Industry',
      placeholder: 'Select your industry',
      type: 'select',
      enabled: false,
      required: false,
      options: ['SaaS & Tech', 'Retail & E-Commerce', 'Healthcare', 'Education', 'Manufacturing'],
    },
    {
      id: 'fld-service',
      key: 'service_type',
      label: 'Service Type',
      placeholder: 'How can we help?',
      type: 'select',
      enabled: true,
      required: false,
      options: ['Product Demo', 'Pricing Inquiry', 'Technical Support', 'Partnership'],
    },
    {
      id: 'fld-source',
      key: 'lead_source',
      label: 'Lead Source',
      placeholder: 'How did you hear about us?',
      type: 'select',
      enabled: false,
      required: false,
      options: ['Google Search', 'LinkedIn', 'Referral', 'Roadshow Event'],
    },
    {
      id: 'fld-priority',
      key: 'priority',
      label: 'Priority',
      placeholder: 'Select urgency',
      type: 'select',
      enabled: false,
      required: false,
      options: ['Normal', 'High', 'Urgent'],
    },
  ];
}

function createSampleGuidedFlow(): GuidedFlow {
  return {
    id: 'flow-triage-1',
    name: 'Sales & Support Triage',
    status: 'active',
    updatedAt: '2026-12-08',
    nodes: [
      {
        id: 'node-start',
        type: 'start',
        title: 'Welcome Greeting',
        message: 'Hi there! Welcome to RakanSales. How can we help you today?',
        x: 40,
        y: 120,
        nextNodeId: 'node-menu',
      },
      {
        id: 'node-menu',
        type: 'menu',
        title: 'Main Menu',
        message: 'Choose a topic so we can route you to the right team:',
        x: 310,
        y: 120,
        options: [
          { id: 'opt-1', label: 'Request Pricing & Demo', targetNodeId: 'node-contact' },
          { id: 'opt-2', label: 'Technical Support', targetNodeId: 'node-input' },
        ],
      },
      {
        id: 'node-contact',
        type: 'contact_form',
        title: 'Sales Lead Capture',
        message: 'Share your contact details and our Sales Team will reach out shortly.',
        x: 600,
        y: 40,
        nextNodeId: 'node-end',
      },
      {
        id: 'node-input',
        type: 'input',
        title: 'Describe Issue',
        message: 'Briefly describe the issue you are experiencing:',
        inputFieldLabel: 'Issue Summary',
        inputPlaceholder: 'e.g. Unable to connect Gmail inbox...',
        x: 600,
        y: 220,
        nextNodeId: 'node-end',
      },
      {
        id: 'node-end',
        type: 'end',
        title: 'Hand Off to Team',
        message: 'Thanks! Connecting you with an available specialist now.',
        x: 880,
        y: 120,
        handoffMode: 'agent',
      },
    ],
  };
}

function createDefaultCsat(enabled = true): CsatConfig {
  return {
    enabled,
    scale: 'emoji',
    message: 'How would you rate the support you received today?',
    filterOperator: 'contains',
    filterLabels: ['support', 'vip'],
  };
}

function createSeedInboxes(): InboxItem[] {
  return [
    {
      id: 'inbox-web-main',
      name: 'Rakansales Live Chat',
      channel: 'website',
      subtitle: 'rakansales.com',
      status: 'connected',
      enabled: true,
      createdAt: '2026-09-12',
      general: {
        websiteDomain: 'rakansales.com',
        avatarUrl: '',
        greetingEnabled: true,
        greetingMessage: 'Hi! Ask us anything about RakanSales plans, demos, or integrations.',
        emailCollectBox: true,
        allowMessagesAfterResolved: true,
        continuityViaEmail: true,
        helpCenter: 'rakansales_wiki',
        widgetFilePicker: true,
        widgetEmojiPicker: true,
        widgetEndConversation: true,
        useInboxIdentityForBot: false,
        senderNameStyle: 'friendly',
        businessName: 'RakanSales',
      },
      team: {
        aiAssistantConnected: true,
        memberIds: [1, 2, 4],
        teamIds: [1],
        ownerIds: [1],
        autoAssignmentEnabled: true,
        maxAutoAssignedPerAgent: 8,
        autoAssignToAiFirst: true,
        rerunRoundRobinOnNoResponse: true,
        noResponseWaitMinutes: 5,
      },
      businessHours: createDefaultBusinessHours(true),
      csat: createDefaultCsat(true),
      preChat: {
        enabled: true,
        introMessage: 'Share your queries or comments so we can connect you with the right team.',
        fields: createDefaultPreChatFields(),
      },
      widget: {
        avatarUrl: '',
        welcomeHeading: 'Hi there! 👋',
        welcomeTagline: 'We help SEA sales teams close deals faster on WhatsApp, Email & Web Chat.',
        replyTime: 'few_minutes',
        color: '#23B750',
        position: 'right',
        bubbleStyle: 'expanded',
        launcherTitle: 'Chat with us',
      },
      guidedFlow: {
        enabled: false,
        flows: [createSampleGuidedFlow()],
      },
      emailSync: {
        provider: 'google',
        emailAddress: '',
        syncRange: '3_months',
        lastSyncedAt: null,
        lastSyncedCount: 0,
      },
      voiceCall: {
        phoneNumber: '',
        transcriptLanguage: 'auto',
        ringDurationSeconds: 25,
        recordingEnabled: false,
        playRecordingAnnouncement: false,
        ivrEnabled: false,
        ivrItems: [],
        voicemailEnabled: false,
        voicemailGreeting: '',
      },
      security: {
        websiteToken: 'rks_web_9f42b7c1e8a043d2',
        baseUrl: 'https://app.rakansales.com',
        allowedDomains: ['*.rakansales.com', 'staging.rakansales.dev'],
        hmacSecret: 'hmac_live_8a94e31f7c2b60d15e4a98f2',
        enforceHmac: false,
        webhookUrl: 'https://api.rakansales.com/webhooks/web/inbox-web-main',
        apiToken: 'rks_tok_web_main_49201',
      },
    },
    {
      id: 'inbox-web-help',
      name: 'Asa Helpdesk Widget',
      channel: 'website',
      subtitle: 'help.asa-group.my',
      status: 'connected',
      enabled: true,
      createdAt: '2026-10-03',
      general: {
        websiteDomain: 'help.asa-group.my',
        avatarUrl: '',
        greetingEnabled: true,
        greetingMessage: 'Welcome to Asa Helpdesk. Let us know your ticket or order number.',
        emailCollectBox: true,
        allowMessagesAfterResolved: false,
        continuityViaEmail: true,
        helpCenter: 'customer_support_portal',
        widgetFilePicker: true,
        widgetEmojiPicker: false,
        widgetEndConversation: true,
        useInboxIdentityForBot: true,
        senderNameStyle: 'professional',
        businessName: 'Asa Group Support',
      },
      team: {
        aiAssistantConnected: true,
        memberIds: [4, 5],
        teamIds: [2],
        ownerIds: [1, 4],
        autoAssignmentEnabled: true,
        maxAutoAssignedPerAgent: 10,
        autoAssignToAiFirst: false,
        rerunRoundRobinOnNoResponse: false,
        noResponseWaitMinutes: 10,
      },
      businessHours: createDefaultBusinessHours(true),
      csat: {
        enabled: true,
        scale: 'stars',
        message: 'Rate your Asa Helpdesk experience so we can keep improving.',
        filterOperator: 'contains',
        filterLabels: ['support', 'billing'],
      },
      preChat: {
        enabled: false,
        introMessage: 'Tell us how we can assist you today.',
        fields: createDefaultPreChatFields(),
      },
      widget: {
        avatarUrl: '',
        welcomeHeading: 'Need help? 🛠️',
        welcomeTagline: 'Search our help center or chat directly with our Kuala Lumpur support desk.',
        replyTime: 'few_hours',
        color: '#2563EB',
        position: 'right',
        bubbleStyle: 'standard',
        launcherTitle: 'Support',
      },
      guidedFlow: {
        enabled: false,
        flows: [],
      },
      emailSync: {
        provider: 'google',
        emailAddress: '',
        syncRange: '3_months',
        lastSyncedAt: null,
        lastSyncedCount: 0,
      },
      voiceCall: {
        phoneNumber: '',
        transcriptLanguage: 'auto',
        ringDurationSeconds: 25,
        recordingEnabled: false,
        playRecordingAnnouncement: false,
        ivrEnabled: false,
        ivrItems: [],
        voicemailEnabled: false,
        voicemailGreeting: '',
      },
      security: {
        websiteToken: 'rks_web_4c81e2a9d3017f55',
        baseUrl: 'https://app.rakansales.com',
        allowedDomains: ['help.asa-group.my', '*.asa-group.my'],
        hmacSecret: 'hmac_live_3d10c78b4a92e551f0a642c8',
        enforceHmac: true,
        webhookUrl: 'https://api.rakansales.com/webhooks/web/inbox-web-help',
        apiToken: 'rks_tok_web_help_77312',
      },
    },
    {
      id: 'inbox-email-support',
      name: 'Support Gmail',
      channel: 'email',
      subtitle: 'support@rakansales.com',
      status: 'auth_failed',
      enabled: true,
      createdAt: '2026-08-19',
      general: {
        websiteDomain: '',
        avatarUrl: '',
        greetingEnabled: false,
        greetingMessage: 'Thank you for emailing RakanSales Support. A ticket has been created.',
        emailCollectBox: false,
        allowMessagesAfterResolved: true,
        continuityViaEmail: true,
        helpCenter: 'customer_support_portal',
        widgetFilePicker: false,
        widgetEmojiPicker: false,
        widgetEndConversation: false,
        useInboxIdentityForBot: false,
        senderNameStyle: 'friendly',
        businessName: 'RakanSales',
      },
      team: {
        aiAssistantConnected: false,
        memberIds: [1, 4, 5],
        teamIds: [2],
        ownerIds: [1],
        autoAssignmentEnabled: true,
        maxAutoAssignedPerAgent: 12,
        autoAssignToAiFirst: false,
        rerunRoundRobinOnNoResponse: true,
        noResponseWaitMinutes: 30,
      },
      businessHours: createDefaultBusinessHours(true),
      csat: createDefaultCsat(true),
      preChat: {
        enabled: false,
        introMessage: '',
        fields: createDefaultPreChatFields(),
      },
      widget: {
        avatarUrl: '',
        welcomeHeading: '',
        welcomeTagline: '',
        replyTime: 'few_hours',
        color: '#23B750',
        position: 'right',
        bubbleStyle: 'standard',
        launcherTitle: '',
      },
      guidedFlow: { enabled: false, flows: [] },
      emailSync: {
        provider: 'google',
        emailAddress: 'support@rakansales.com',
        syncRange: '3_months',
        lastSyncedAt: '2026-11-28 09:42 AM',
        lastSyncedCount: 184,
      },
      voiceCall: {
        phoneNumber: '',
        transcriptLanguage: 'auto',
        ringDurationSeconds: 25,
        recordingEnabled: false,
        playRecordingAnnouncement: false,
        ivrEnabled: false,
        ivrItems: [],
        voicemailEnabled: false,
        voicemailGreeting: '',
      },
      security: {
        websiteToken: '',
        baseUrl: 'https://app.rakansales.com',
        allowedDomains: [],
        hmacSecret: '',
        enforceHmac: false,
        webhookUrl: 'https://api.rakansales.com/webhooks/email/inbox-email-support',
        apiToken: 'rks_tok_email_91827',
      },
    },
    {
      id: 'inbox-voice-my',
      name: 'MY Sales Hotline (+60 3-2789 4410)',
      channel: 'voice',
      subtitle: '+60 3-2789 4410',
      status: 'connected',
      enabled: true,
      createdAt: '2026-11-15',
      general: {
        websiteDomain: '',
        avatarUrl: '',
        greetingEnabled: true,
        greetingMessage: 'Thank you for calling RakanSales Malaysia. Your call is important to us.',
        emailCollectBox: false,
        allowMessagesAfterResolved: false,
        continuityViaEmail: false,
        helpCenter: 'none',
        widgetFilePicker: false,
        widgetEmojiPicker: false,
        widgetEndConversation: false,
        useInboxIdentityForBot: false,
        senderNameStyle: 'professional',
        businessName: 'RakanSales Malaysia',
      },
      team: {
        aiAssistantConnected: true,
        memberIds: [1, 2, 3, 6],
        teamIds: [1, 3],
        ownerIds: [1, 2],
        autoAssignmentEnabled: true,
        maxAutoAssignedPerAgent: 5,
        autoAssignToAiFirst: false,
        rerunRoundRobinOnNoResponse: false,
        noResponseWaitMinutes: 2,
      },
      businessHours: createDefaultBusinessHours(true),
      csat: createDefaultCsat(false),
      preChat: {
        enabled: false,
        introMessage: '',
        fields: createDefaultPreChatFields(),
      },
      widget: {
        avatarUrl: '',
        welcomeHeading: '',
        welcomeTagline: '',
        replyTime: 'few_minutes',
        color: '#23B750',
        position: 'right',
        bubbleStyle: 'standard',
        launcherTitle: '',
      },
      guidedFlow: { enabled: false, flows: [] },
      emailSync: {
        provider: 'google',
        emailAddress: '',
        syncRange: '3_months',
        lastSyncedAt: null,
        lastSyncedCount: 0,
      },
      voiceCall: {
        phoneNumber: '+60 3-2789 4410',
        transcriptLanguage: 'auto',
        ringDurationSeconds: 25,
        recordingEnabled: true,
        playRecordingAnnouncement: true,
        ivrEnabled: true,
        ivrItems: [
          { id: 'ivr-1', digit: '1', label: 'Sales & New Demos', teamName: 'Sales Team' },
          { id: 'ivr-2', digit: '2', label: 'Technical Support', teamName: 'Support Team' },
          { id: 'ivr-0', digit: '0', label: 'General Reception', teamName: 'General Reception' },
        ],
        voicemailEnabled: true,
        voicemailGreeting:
          'All our specialists are currently assisting other callers. Please leave your name, number, and message after the tone.',
      },
      security: {
        websiteToken: '',
        baseUrl: 'https://app.rakansales.com',
        allowedDomains: [],
        hmacSecret: '',
        enforceHmac: false,
        webhookUrl: 'https://api.rakansales.com/webhooks/voice/inbox-voice-my',
        apiToken: 'rks_tok_voice_6032789',
        twilioVoiceUrl: 'https://api.rakansales.com/twilio/voice/call/+60327894410',
        twilioStatusUrl: 'https://api.rakansales.com/twilio/voice/status/+60327894410',
      },
    },
    {
      id: 'inbox-wa-official',
      name: 'RakanSales Official WhatsApp',
      channel: 'whatsapp',
      subtitle: '+60 12-555 0001',
      status: 'connected',
      enabled: true,
      createdAt: '2026-07-04',
      general: {
        websiteDomain: '',
        avatarUrl: '',
        greetingEnabled: true,
        greetingMessage: 'Hello! Thanks for messaging RakanSales on WhatsApp. How can we help?',
        emailCollectBox: false,
        allowMessagesAfterResolved: true,
        continuityViaEmail: false,
        helpCenter: 'none',
        widgetFilePicker: false,
        widgetEmojiPicker: false,
        widgetEndConversation: false,
        useInboxIdentityForBot: false,
        senderNameStyle: 'friendly',
        businessName: 'RakanSales',
      },
      team: {
        aiAssistantConnected: true,
        memberIds: [1, 2, 3],
        teamIds: [1],
        ownerIds: [1],
        autoAssignmentEnabled: true,
        maxAutoAssignedPerAgent: 10,
        autoAssignToAiFirst: true,
        rerunRoundRobinOnNoResponse: true,
        noResponseWaitMinutes: 5,
      },
      businessHours: createDefaultBusinessHours(true),
      csat: createDefaultCsat(true),
      preChat: {
        enabled: false,
        introMessage: '',
        fields: createDefaultPreChatFields(),
      },
      widget: {
        avatarUrl: '',
        welcomeHeading: '',
        welcomeTagline: '',
        replyTime: 'few_minutes',
        color: '#23B750',
        position: 'right',
        bubbleStyle: 'standard',
        launcherTitle: '',
      },
      guidedFlow: { enabled: false, flows: [] },
      emailSync: {
        provider: 'google',
        emailAddress: '',
        syncRange: '3_months',
        lastSyncedAt: null,
        lastSyncedCount: 0,
      },
      voiceCall: {
        phoneNumber: '',
        transcriptLanguage: 'auto',
        ringDurationSeconds: 25,
        recordingEnabled: false,
        playRecordingAnnouncement: false,
        ivrEnabled: false,
        ivrItems: [],
        voicemailEnabled: false,
        voicemailGreeting: '',
      },
      security: {
        websiteToken: '',
        baseUrl: 'https://app.rakansales.com',
        allowedDomains: [],
        hmacSecret: 'whsec_wa_90a1c4f3d822e6b0',
        enforceHmac: true,
        webhookUrl: 'https://api.rakansales.com/webhooks/whatsapp/inbox-wa-official',
        apiToken: 'rks_wa_live_8391042fa9b1',
      },
    },
  ];
}

function createSeedRoutingRules(): InboxRoutingRule[] {
  return [
    { id: 'rule-1', condition: 'tag = Enterprise', action: 'Route to Enterprise Team', active: true },
    { id: 'rule-2', condition: 'lead score > 80', action: 'Assign to Senior Rep', active: true },
    { id: 'rule-3', condition: 'channel = WhatsApp', action: 'Apply tag [WhatsApp Lead]', active: false },
  ];
}

interface PersistedState {
  inboxes: InboxItem[];
  routingRules: InboxRoutingRule[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.inboxes) && parsed.inboxes.length > 0) {
        return {
          inboxes: parsed.inboxes,
          routingRules: Array.isArray(parsed.routingRules)
            ? parsed.routingRules
            : createSeedRoutingRules(),
        };
      }
    }
  } catch {
    // Fallback to seed data
  }
  return {
    inboxes: createSeedInboxes(),
    routingRules: createSeedRoutingRules(),
  };
}

export interface CreateInboxPayload {
  name: string;
  channel: ChannelType;
  subtitle: string;
  websiteDomain?: string;
  widgetColor?: string;
  welcomeHeading?: string;
  welcomeTagline?: string;
  greetingEnabled?: boolean;
  emailProvider?: 'google' | 'imap';
  emailAddress?: string;
  imapHost?: string;
  imapPort?: string;
  phoneNumber?: string;
  transcriptLanguage?: string;
  memberIds: number[];
  teamIds: number[];
  autoAssignToAiFirst: boolean;
}

export const useInboxesStore = defineStore('inboxes', () => {
  const initial = loadInitialState();
  const inboxes = ref<InboxItem[]>(initial.inboxes);
  const routingRules = ref<InboxRoutingRule[]>(initial.routingRules);

  watch(
    [inboxes, routingRules],
    () => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ inboxes: inboxes.value, routingRules: routingRules.value }),
        );
      } catch {
        // Ignore storage quota errors in demo mode
      }
    },
    { deep: true },
  );

  function getInboxById(id: string): InboxItem | undefined {
    return inboxes.value.find((i) => i.id === id);
  }

  function addInbox(payload: CreateInboxPayload): InboxItem {
    const slugId = `inbox-${payload.channel}-${Date.now().toString(36)}`;
    const randomToken = Math.random().toString(36).slice(2, 14);
    const cleanPhone = (payload.phoneNumber || '+60327890000').replace(/[^+\d]/g, '');

    const newInbox: InboxItem = {
      id: slugId,
      name: payload.name.trim() || `${payload.channel} Inbox`,
      channel: payload.channel,
      subtitle: payload.subtitle.trim() || payload.websiteDomain || payload.emailAddress || payload.phoneNumber || 'Connected channel',
      status: 'connected',
      enabled: true,
      createdAt: new Date().toISOString().slice(0, 10),
      general: {
        websiteDomain: payload.websiteDomain || '',
        avatarUrl: '',
        greetingEnabled: payload.greetingEnabled ?? true,
        greetingMessage:
          payload.channel === 'voice'
            ? 'Thank you for calling. Please hold while we connect you.'
            : 'Hi there! How can we help you today?',
        emailCollectBox: payload.channel === 'website',
        allowMessagesAfterResolved: true,
        continuityViaEmail: payload.channel === 'website' || payload.channel === 'email',
        helpCenter: 'none',
        widgetFilePicker: true,
        widgetEmojiPicker: true,
        widgetEndConversation: true,
        useInboxIdentityForBot: false,
        senderNameStyle: 'friendly',
        businessName: 'RakanSales',
      },
      team: {
        aiAssistantConnected: payload.autoAssignToAiFirst,
        memberIds: payload.memberIds.length ? [...payload.memberIds] : [1],
        teamIds: [...payload.teamIds],
        ownerIds: [1],
        autoAssignmentEnabled: true,
        maxAutoAssignedPerAgent: 10,
        autoAssignToAiFirst: payload.autoAssignToAiFirst,
        rerunRoundRobinOnNoResponse: false,
        noResponseWaitMinutes: 5,
      },
      businessHours: createDefaultBusinessHours(false),
      csat: createDefaultCsat(payload.channel !== 'voice'),
      preChat: {
        enabled: false,
        introMessage: 'Share your queries or comments so we can connect you with the right team.',
        fields: createDefaultPreChatFields(),
      },
      widget: {
        avatarUrl: '',
        welcomeHeading: payload.welcomeHeading || 'Hi there! 👋',
        welcomeTagline:
          payload.welcomeTagline || 'Ask us anything — we are here to help your business grow.',
        replyTime: 'few_minutes',
        color: payload.widgetColor || '#23B750',
        position: 'right',
        bubbleStyle: 'standard',
        launcherTitle: 'Chat with us',
      },
      guidedFlow: {
        enabled: false,
        flows: [],
      },
      emailSync: {
        provider: payload.emailProvider || 'google',
        emailAddress: payload.emailAddress || '',
        imapHost: payload.imapHost || '',
        imapPort: payload.imapPort || '993',
        syncRange: '3_months',
        lastSyncedAt: null,
        lastSyncedCount: 0,
      },
      voiceCall: {
        phoneNumber: payload.phoneNumber || '',
        transcriptLanguage: payload.transcriptLanguage || 'auto',
        ringDurationSeconds: 25,
        recordingEnabled: true,
        playRecordingAnnouncement: true,
        ivrEnabled: false,
        ivrItems: [
          { id: 'ivr-1', digit: '1', label: 'Sales Team', teamName: 'Sales Team' },
          { id: 'ivr-2', digit: '2', label: 'Support Team', teamName: 'Support Team' },
        ],
        voicemailEnabled: true,
        voicemailGreeting: 'Please leave your name and number after the tone and we will call you back.',
      },
      security: {
        websiteToken: `rks_web_${randomToken}`,
        baseUrl: 'https://app.rakansales.com',
        allowedDomains: payload.websiteDomain ? [payload.websiteDomain] : [],
        hmacSecret: `hmac_live_${randomToken}${randomToken.slice(0, 6)}`,
        enforceHmac: false,
        webhookUrl: `https://api.rakansales.com/webhooks/${payload.channel}/${slugId}`,
        apiToken: `rks_tok_${randomToken}`,
        twilioVoiceUrl:
          payload.channel === 'voice'
            ? `https://api.rakansales.com/twilio/voice/call/${cleanPhone}`
            : undefined,
        twilioStatusUrl:
          payload.channel === 'voice'
            ? `https://api.rakansales.com/twilio/voice/status/${cleanPhone}`
            : undefined,
      },
    };

    inboxes.value.unshift(newInbox);
    return newInbox;
  }

  function updateInbox(updated: InboxItem) {
    const idx = inboxes.value.findIndex((i) => i.id === updated.id);
    if (idx !== -1) {
      inboxes.value[idx] = JSON.parse(JSON.stringify(updated));
    }
  }

  function deleteInbox(id: string) {
    inboxes.value = inboxes.value.filter((i) => i.id !== id);
  }

  function toggleInboxEnabled(id: string) {
    const target = inboxes.value.find((i) => i.id === id);
    if (target) target.enabled = !target.enabled;
  }

  function reconnectInbox(id: string) {
    const target = inboxes.value.find((i) => i.id === id);
    if (target) {
      target.status = 'connected';
    }
  }

  function addRoutingRule(condition: string, action: string) {
    routingRules.value.unshift({
      id: `rule-${Date.now().toString(36)}`,
      condition: condition.trim(),
      action: action.trim(),
      active: true,
    });
  }

  function toggleRoutingRule(id: string) {
    const rule = routingRules.value.find((r) => r.id === id);
    if (rule) rule.active = !rule.active;
  }

  function deleteRoutingRule(id: string) {
    routingRules.value = routingRules.value.filter((r) => r.id !== id);
  }

  function resetDemoData() {
    inboxes.value = createSeedInboxes();
    routingRules.value = createSeedRoutingRules();
  }

  return {
    inboxes,
    routingRules,
    getInboxById,
    addInbox,
    updateInbox,
    deleteInbox,
    toggleInboxEnabled,
    reconnectInbox,
    addRoutingRule,
    toggleRoutingRule,
    deleteRoutingRule,
    resetDemoData,
  };
});
