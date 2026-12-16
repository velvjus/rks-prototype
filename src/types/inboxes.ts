export type ChannelType =
  | 'website'
  | 'whatsapp'
  | 'email'
  | 'voice'
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'telegram'
  | 'line'
  | 'sms'
  | 'api';

export type InboxConnectionStatus = 'connected' | 'auth_failed';

export type InboxDetailTabId =
  | 'general'
  | 'team'
  | 'hours'
  | 'csat'
  | 'prechat'
  | 'widget'
  | 'guided-flow'
  | 'email-sync'
  | 'call-settings'
  | 'install-security';

export interface InboxAgentRef {
  id: number;
  name: string;
  role: string;
  email: string;
  avatar?: string;
  online: boolean;
}

export interface InboxTeamRef {
  id: number;
  name: string;
  memberCount: number;
}

export interface DaySchedule {
  day: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
  label: string;
  open: boolean;
  start: string;
  end: string;
}

export interface BusinessHoursConfig {
  enabled: boolean;
  timezone: string;
  schedule: DaySchedule[];
  unavailableMessage: string;
  showPreChatOutsideHours: boolean;
}

export interface CsatConfig {
  enabled: boolean;
  scale: 'emoji' | 'stars';
  message: string;
  filterOperator: 'contains' | 'not_contains';
  filterLabels: string[];
}

export type PreChatFieldType = 'text' | 'email' | 'phone' | 'select';

export interface PreChatField {
  id: string;
  key: string;
  label: string;
  placeholder: string;
  type: PreChatFieldType;
  enabled: boolean;
  required: boolean;
  options?: string[];
  isCustom?: boolean;
}

export interface PreChatConfig {
  enabled: boolean;
  introMessage: string;
  fields: PreChatField[];
}

export type ReplyTimeOption = 'few_minutes' | 'few_hours' | 'a_day';

export interface WidgetConfig {
  avatarUrl: string;
  welcomeHeading: string;
  welcomeTagline: string;
  replyTime: ReplyTimeOption;
  color: string;
  position: 'left' | 'right';
  bubbleStyle: 'standard' | 'expanded';
  launcherTitle: string;
}

export type GuidedFlowNodeType = 'start' | 'menu' | 'input' | 'contact_form' | 'end';

export interface GuidedFlowOption {
  id: string;
  label: string;
  targetNodeId: string | null;
}

export interface GuidedFlowNode {
  id: string;
  type: GuidedFlowNodeType;
  title: string;
  message: string;
  x: number;
  y: number;
  options?: GuidedFlowOption[];
  inputFieldLabel?: string;
  inputPlaceholder?: string;
  nextNodeId?: string | null;
  handoffMode?: 'resolve' | 'agent' | 'ai';
}

export interface GuidedFlow {
  id: string;
  name: string;
  status: 'active' | 'draft';
  updatedAt: string;
  nodes: GuidedFlowNode[];
}

export interface GuidedFlowConfig {
  enabled: boolean;
  flows: GuidedFlow[];
}

export interface EmailSyncConfig {
  provider: 'google' | 'imap';
  emailAddress: string;
  imapHost?: string;
  imapPort?: string;
  syncRange: '3_months' | 'all';
  lastSyncedAt: string | null;
  lastSyncedCount: number;
}

export interface IvrMenuItem {
  id: string;
  digit: string;
  label: string;
  teamName: string;
}

export interface VoiceCallConfig {
  phoneNumber: string;
  transcriptLanguage: string;
  ringDurationSeconds: number;
  recordingEnabled: boolean;
  playRecordingAnnouncement: boolean;
  ivrEnabled: boolean;
  ivrItems: IvrMenuItem[];
  voicemailEnabled: boolean;
  voicemailGreeting: string;
}

export interface InboxSecurityConfig {
  websiteToken: string;
  baseUrl: string;
  allowedDomains: string[];
  hmacSecret: string;
  enforceHmac: boolean;
  webhookUrl: string;
  apiToken: string;
  twilioVoiceUrl?: string;
  twilioStatusUrl?: string;
}

export interface InboxGeneralConfig {
  websiteDomain: string;
  avatarUrl: string;
  greetingEnabled: boolean;
  greetingMessage: string;
  emailCollectBox: boolean;
  allowMessagesAfterResolved: boolean;
  continuityViaEmail: boolean;
  helpCenter: 'none' | 'rakansales_wiki' | 'customer_support_portal';
  widgetFilePicker: boolean;
  widgetEmojiPicker: boolean;
  widgetEndConversation: boolean;
  useInboxIdentityForBot: boolean;
  senderNameStyle: 'friendly' | 'professional';
  businessName: string;
}

export interface InboxTeamConfig {
  aiAssistantConnected: boolean;
  memberIds: number[];
  teamIds: number[];
  ownerIds: number[];
  autoAssignmentEnabled: boolean;
  maxAutoAssignedPerAgent: number;
  autoAssignToAiFirst: boolean;
  rerunRoundRobinOnNoResponse: boolean;
  noResponseWaitMinutes: number;
}

export interface InboxItem {
  id: string;
  name: string;
  channel: ChannelType;
  subtitle: string;
  status: InboxConnectionStatus;
  enabled: boolean;
  createdAt: string;
  general: InboxGeneralConfig;
  team: InboxTeamConfig;
  businessHours: BusinessHoursConfig;
  csat: CsatConfig;
  preChat: PreChatConfig;
  widget: WidgetConfig;
  guidedFlow: GuidedFlowConfig;
  emailSync: EmailSyncConfig;
  voiceCall: VoiceCallConfig;
  security: InboxSecurityConfig;
}

export interface InboxRoutingRule {
  id: string;
  condition: string;
  action: string;
  active: boolean;
}
