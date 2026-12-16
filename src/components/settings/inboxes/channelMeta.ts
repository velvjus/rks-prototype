import type { Component } from 'vue';
import {
  Globe,
  MessageCircle,
  Mail,
  Phone,
  MessageSquare,
  Instagram,
  Video,
  Send,
  Smartphone,
  Terminal,
  MessagesSquare,
} from 'lucide-vue-next';
import type { ChannelType, InboxDetailTabId, InboxItem } from '@/types/inboxes';

export interface ChannelMeta {
  type: ChannelType;
  label: string;
  shortLabel: string;
  description: string;
  icon: Component;
  badgeBg: string;
  badgeText: string;
  isNew?: boolean;
}

export const CHANNEL_LIST: ChannelMeta[] = [
  {
    type: 'website',
    label: 'Website',
    shortLabel: 'Website',
    description: 'Embed a live chat widget with pre-chat forms & guided flows.',
    icon: Globe,
    badgeBg: 'bg-info/15',
    badgeText: 'text-info',
  },
  {
    type: 'whatsapp',
    label: 'WhatsApp',
    shortLabel: 'WhatsApp',
    description: 'Connect via QR Code instant link or Meta Cloud API.',
    icon: MessageCircle,
    badgeBg: 'bg-success/15',
    badgeText: 'text-success',
  },
  {
    type: 'email',
    label: 'Email',
    shortLabel: 'Email',
    description: 'Connect Google Workspace, Gmail, or custom IMAP/SMTP.',
    icon: Mail,
    badgeBg: 'bg-tag-1',
    badgeText: 'text-tag-1-foreground',
  },
  {
    type: 'voice',
    label: 'Voice',
    shortLabel: 'Voice',
    description: 'Inbound & outbound phone calls via Twilio Voice with IVR.',
    icon: Phone,
    badgeBg: 'bg-tag-4',
    badgeText: 'text-tag-4-foreground',
    isNew: true,
  },
  {
    type: 'facebook',
    label: 'Facebook',
    shortLabel: 'Facebook',
    description: 'Reply to Facebook Page Messenger conversations.',
    icon: MessageSquare,
    badgeBg: 'bg-info/15',
    badgeText: 'text-info',
  },
  {
    type: 'instagram',
    label: 'Instagram',
    shortLabel: 'Instagram',
    description: 'Manage Instagram Direct Messages & story replies.',
    icon: Instagram,
    badgeBg: 'bg-tag-5',
    badgeText: 'text-tag-5-foreground',
  },
  {
    type: 'tiktok',
    label: 'TikTok',
    shortLabel: 'TikTok',
    description: 'Connect your TikTok Business messaging inbox.',
    icon: Video,
    badgeBg: 'bg-muted',
    badgeText: 'text-foreground',
  },
  {
    type: 'telegram',
    label: 'Telegram',
    shortLabel: 'Telegram',
    description: 'Configure a Telegram channel using a Bot API token.',
    icon: Send,
    badgeBg: 'bg-tag-6',
    badgeText: 'text-tag-6-foreground',
  },
  {
    type: 'line',
    label: 'Line',
    shortLabel: 'Line',
    description: 'Integrate your LINE Official Account messaging API.',
    icon: MessagesSquare,
    badgeBg: 'bg-success/15',
    badgeText: 'text-success',
  },
  {
    type: 'sms',
    label: 'SMS',
    shortLabel: 'SMS',
    description: 'Send and receive SMS with Twilio or Bandwidth.',
    icon: Smartphone,
    badgeBg: 'bg-tag-3',
    badgeText: 'text-tag-3-foreground',
  },
  {
    type: 'api',
    label: 'API',
    shortLabel: 'API',
    description: 'Build a custom channel using webhooks and REST APIs.',
    icon: Terminal,
    badgeBg: 'bg-muted',
    badgeText: 'text-foreground',
  },
];

export const CHANNEL_META_MAP: Record<ChannelType, ChannelMeta> = CHANNEL_LIST.reduce(
  (acc, item) => {
    acc[item.type] = item;
    return acc;
  },
  {} as Record<ChannelType, ChannelMeta>,
);

export function getChannelMeta(channel: ChannelType): ChannelMeta {
  return CHANNEL_META_MAP[channel] || CHANNEL_LIST[0];
}

export interface DetailTabDef {
  id: InboxDetailTabId;
  label: string;
}

const ALL_DETAIL_TABS: Record<InboxDetailTabId, DetailTabDef> = {
  general: { id: 'general', label: 'General' },
  team: { id: 'team', label: 'Team & Routing' },
  hours: { id: 'hours', label: 'Business Hours' },
  csat: { id: 'csat', label: 'CSAT Survey' },
  prechat: { id: 'prechat', label: 'Pre-Chat Form' },
  widget: { id: 'widget', label: 'Widget Builder' },
  'guided-flow': { id: 'guided-flow', label: 'Guided Flow' },
  'email-sync': { id: 'email-sync', label: 'Email Sync' },
  'call-settings': { id: 'call-settings', label: 'Call Settings' },
  'install-security': { id: 'install-security', label: 'Install & Security' },
};

export function getTabsForChannel(channel: ChannelType): DetailTabDef[] {
  if (channel === 'website') {
    return [
      ALL_DETAIL_TABS.general,
      ALL_DETAIL_TABS.team,
      ALL_DETAIL_TABS.hours,
      ALL_DETAIL_TABS.csat,
      ALL_DETAIL_TABS.prechat,
      ALL_DETAIL_TABS.widget,
      ALL_DETAIL_TABS['guided-flow'],
      ALL_DETAIL_TABS['install-security'],
    ];
  }
  if (channel === 'email') {
    return [
      ALL_DETAIL_TABS.general,
      ALL_DETAIL_TABS.team,
      ALL_DETAIL_TABS.hours,
      ALL_DETAIL_TABS.csat,
      ALL_DETAIL_TABS['email-sync'],
    ];
  }
  if (channel === 'voice') {
    return [
      ALL_DETAIL_TABS.general,
      ALL_DETAIL_TABS.team,
      ALL_DETAIL_TABS.hours,
      ALL_DETAIL_TABS['call-settings'],
      ALL_DETAIL_TABS['install-security'],
    ];
  }
  // WhatsApp, Social, SMS, API
  return [
    ALL_DETAIL_TABS.general,
    ALL_DETAIL_TABS.team,
    ALL_DETAIL_TABS.hours,
    ALL_DETAIL_TABS.csat,
    ALL_DETAIL_TABS['install-security'],
  ];
}

export const WIDGET_COLOR_PRESETS = [
  { name: 'RakanSales Green', value: '#23B750' },
  { name: 'Ocean Blue', value: '#2563EB' },
  { name: 'Royal Indigo', value: '#4F46E5' },
  { name: 'Teal Pulse', value: '#0D9488' },
  { name: 'Sunset Amber', value: '#D97706' },
  { name: 'Crimson Rose', value: '#E11D48' },
  { name: 'Midnight Slate', value: '#1E293B' },
];

export const REPLY_TIME_LABELS: Record<string, string> = {
  few_minutes: 'Typically replies in a few minutes',
  few_hours: 'Typically replies in a few hours',
  a_day: 'Typically replies in a day',
};

export function buildWebsiteEmbedScript(inbox: InboxItem): string {
  const { widget, security } = inbox;
  const settingsObj: Record<string, string> = {
    position: widget.position,
    type: widget.bubbleStyle === 'expanded' ? 'expanded_bubble' : 'standard',
  };
  if (widget.bubbleStyle === 'expanded' && widget.launcherTitle.trim()) {
    settingsObj.launcherTitle = widget.launcherTitle.trim();
  }
  const settingsJson = JSON.stringify(settingsObj, null, 2);

  return `<script>
  window.rakansalesSettings = ${settingsJson};
  (function(d, t) {
    var BASE_URL = "${security.baseUrl}";
    var g = d.createElement(t), s = d.getElementsByTagName(t)[0];
    g.src = BASE_URL + "/packs/js/sdk.js";
    g.async = true;
    s.parentNode.insertBefore(g, s);
    g.onload = function() {
      window.RakansalesSDK.run({
        websiteToken: "${security.websiteToken}",
        baseUrl: BASE_URL
      });
    };
  })(document, "script");
<\/script>`;
}
