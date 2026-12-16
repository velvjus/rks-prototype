import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

const STORAGE_KEY = 'rakansales_workspace_settings_v1';

// ─────────────────────── Color Presets & Dynamic Label Styles ───────────────────────

export interface LabelColorPreset {
  name: string;
  hex: string;
}

export const LABEL_COLOR_PRESETS: LabelColorPreset[] = [
  { name: 'Emerald', hex: '#16BA33' },
  { name: 'Blue', hex: '#1F93FF' },
  { name: 'Forest', hex: '#064C02' },
  { name: 'Indigo', hex: '#4F46E5' },
  { name: 'Purple', hex: '#9333EA' },
  { name: 'Rose', hex: '#E11D48' },
  { name: 'Orange', hex: '#EA580C' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Teal', hex: '#0D9488' },
  { name: 'Cyan', hex: '#0891B2' },
  { name: 'Lime', hex: '#65A30D' },
  { name: 'Charcoal', hex: '#475569' },
];

export function normalizeHex(val: string): string {
  const trimmed = (val || '').trim();
  if (!trimmed) return '#16BA33';
  const prefixed = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  if (/^#[0-9a-fA-F]{3}$/.test(prefixed)) {
    const [, r, g, b] = prefixed.match(/^#(.)(.)(.)$/)!;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^#[0-9a-fA-F]{6}$/.test(prefixed)) {
    return prefixed.toUpperCase();
  }
  return '#16BA33';
}

export function isValidHex(val: string): boolean {
  const trimmed = (val || '').trim();
  const prefixed = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(prefixed);
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = normalizeHex(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${clamped})`;
}

export function getLuminance(hex: string): number {
  const clean = normalizeHex(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function lightenHex(hex: string, factor = 0.55): string {
  const clean = normalizeHex(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const nr = Math.round(r + (255 - r) * factor);
  const ng = Math.round(g + (255 - g) * factor);
  const nb = Math.round(b + (255 - b) * factor);
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`.toUpperCase();
}

export function getLabelPillStyle(hex: string, isDark = false): Record<string, string> {
  const safeHex = normalizeHex(hex);
  const lum = getLuminance(safeHex);
  const fgHex = isDark && lum < 0.35 ? lightenHex(safeHex, lum < 0.15 ? 0.62 : 0.45) : safeHex;
  return {
    backgroundColor: hexToRgba(fgHex, isDark ? 0.18 : 0.14),
    borderColor: hexToRgba(fgHex, isDark ? 0.42 : 0.35),
    color: fgHex,
  };
}

export function getSwatchStyle(hex: string): Record<string, string> {
  return {
    backgroundColor: normalizeHex(hex),
  };
}

// ─────────────────────── Labels & Categories Types ───────────────────────

export interface LabelCategory {
  id: string;
  name: string;
  description: string;
}

export interface WorkspaceLabel {
  id: string;
  name: string;
  description: string;
  color: string;
  categoryId: string | null;
  showOnSidebar: boolean;
  usageCount: number;
}

// ─────────────────────── Custom Attributes Types ───────────────────────

export type AttributeEntity = 'conversation' | 'contact' | 'company' | 'deal';

export type AttributeType =
  | 'text'
  | 'number'
  | 'link'
  | 'date'
  | 'list'
  | 'checkbox'
  | 'multi_select';

export interface AttributeEntityMeta {
  id: AttributeEntity;
  label: string;
  singular: string;
  description: string;
}

export const ATTRIBUTE_ENTITIES: AttributeEntityMeta[] = [
  { id: 'conversation', label: 'Conversation', singular: 'Conversation', description: 'Metadata attached to support & sales threads' },
  { id: 'contact', label: 'Contact', singular: 'Contact', description: 'Profile fields on individual leads & customers' },
  { id: 'company', label: 'Company', singular: 'Company', description: 'Organization-level firmographic attributes' },
  { id: 'deal', label: 'Deal', singular: 'Deal', description: 'Pipeline & commercial fields on opportunities' },
];

export interface AttributeTypeMeta {
  id: AttributeType;
  label: string;
  hint: string;
}

export const ATTRIBUTE_TYPES: AttributeTypeMeta[] = [
  { id: 'text', label: 'Text', hint: 'Short or long text with optional regex validation' },
  { id: 'number', label: 'Number', hint: 'Numeric values, amounts, or counts' },
  { id: 'link', label: 'Link', hint: 'Clickable website or external URL' },
  { id: 'date', label: 'Date', hint: 'Calendar date picker' },
  { id: 'list', label: 'List', hint: 'Single choice from predefined values' },
  { id: 'checkbox', label: 'Toggle', hint: 'Boolean on/off switch' },
  { id: 'multi_select', label: 'Multi Select', hint: 'Multiple choices from predefined values' },
];

export interface CustomAttributeItem {
  id: string;
  entity: AttributeEntity;
  displayName: string;
  key: string;
  description: string;
  type: AttributeType;
  isDefault?: boolean;
  regexEnabled?: boolean;
  regexPattern?: string;
  regexCue?: string;
  listValues?: string[];
}

// ─────────────────────── Canned Responses Types ───────────────────────

export interface CannedImage {
  id: string;
  name: string;
  dataUrl: string;
  sizeLabel: string;
}

export interface CannedResponseItem {
  id: string;
  shortCode: string;
  contentHtml: string;
  plainText: string;
  images: CannedImage[];
  videoUrl?: string;
  videoTitle?: string;
  updatedAt: string;
  usageCount: number;
}

export function sanitizeCannedHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  if (typeof document === 'undefined') {
    return rawHtml.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  }

  const allowedTags = new Set([
    'B',
    'STRONG',
    'I',
    'EM',
    'U',
    'S',
    'STRIKE',
    'A',
    'UL',
    'OL',
    'LI',
    'CODE',
    'BR',
    'P',
    'DIV',
  ]);

  const template = document.createElement('template');
  template.innerHTML = rawHtml;

  const walk = (node: Node): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent || '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();

    if (!allowedTags.has(tag)) {
      const fragment = document.createDocumentFragment();
      el.childNodes.forEach((child) => {
        const cleaned = walk(child);
        if (cleaned) fragment.appendChild(cleaned);
      });
      return fragment;
    }

    const cleanEl = document.createElement(tag.toLowerCase());
    if (tag === 'A') {
      const href = (el.getAttribute('href') || '').trim();
      if (/^(https?:|mailto:)/i.test(href)) {
        cleanEl.setAttribute('href', href);
        cleanEl.setAttribute('target', '_blank');
        cleanEl.setAttribute('rel', 'noopener noreferrer');
      }
    }

    el.childNodes.forEach((child) => {
      const cleaned = walk(child);
      if (cleaned) cleanEl.appendChild(cleaned);
    });
    return cleanEl;
  };

  const out = document.createElement('div');
  template.content.childNodes.forEach((child) => {
    const cleaned = walk(child);
    if (cleaned) out.appendChild(cleaned);
  });
  return out.innerHTML;
}

export function extractPlainText(html: string): string {
  if (!html) return '';
  if (typeof document === 'undefined') {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent || div.innerText || '').replace(/\s+/g, ' ').trim();
}

// ─────────────────────── Seed Data ───────────────────────

function seedCategories(): LabelCategory[] {
  return [
    { id: 'cat-event', name: 'Event', description: 'Roadshows, webinars, and trade exhibitions' },
    { id: 'cat-industry', name: 'Industry', description: 'Customer vertical & business sector classification' },
    { id: 'cat-lead-type', name: 'Lead Type', description: 'Commercial fit and customer segment' },
    { id: 'cat-lead-temp', name: 'Lead Temperature', description: 'Current buying intent & urgency' },
    { id: 'cat-lead-source', name: 'Lead Source', description: 'Original acquisition channel or campaign' },
    { id: 'cat-lead-stages', name: 'Lead Stages', description: 'Lifecycle stage across sales qualification' },
    { id: 'cat-lost-reasons', name: 'Lost Reasons', description: 'Outcome tracking for closed-lost deals' },
  ];
}

function seedLabels(): WorkspaceLabel[] {
  return [
    { id: 'lbl-1', name: 'sme-summit-kl', description: 'SME Digitalization Summit Kuala Lumpur', color: '#1F93FF', categoryId: 'cat-event', showOnSidebar: true, usageCount: 38 },
    { id: 'lbl-2', name: 'penang-tech-expo', description: 'Northern Region Tech Expo booth scans', color: '#064C02', categoryId: 'cat-event', showOnSidebar: true, usageCount: 24 },
    { id: 'lbl-3', name: 'retail-fnb', description: 'Retail chains, cafes, and F&B operators', color: '#0D9488', categoryId: 'cat-industry', showOnSidebar: true, usageCount: 64 },
    { id: 'lbl-4', name: 'healthcare-clinic', description: 'Private clinics, dental, and aesthetic groups', color: '#0891B2', categoryId: 'cat-industry', showOnSidebar: false, usageCount: 19 },
    { id: 'lbl-5', name: 'enterprise-account', description: 'Multi-branch or 25+ seat requirement', color: '#4F46E5', categoryId: 'cat-lead-type', showOnSidebar: true, usageCount: 41 },
    { id: 'lbl-6', name: 'sme-starter', description: 'Single-team SMB inquiry', color: '#16BA33', categoryId: 'cat-lead-type', showOnSidebar: true, usageCount: 92 },
    { id: 'lbl-7', name: 'hot-lead', description: 'Requested demo or pricing within 48 hours', color: '#E11D48', categoryId: 'cat-lead-temp', showOnSidebar: true, usageCount: 53 },
    { id: 'lbl-8', name: 'warm-nurture', description: 'Engaged in conversation, evaluating options', color: '#EA580C', categoryId: 'cat-lead-temp', showOnSidebar: true, usageCount: 77 },
    { id: 'lbl-9', name: 'cold-dormant', description: 'No response after 3 follow-up touches', color: '#475569', categoryId: 'cat-lead-temp', showOnSidebar: false, usageCount: 31 },
    { id: 'lbl-10', name: 'whatsapp-qr', description: 'Inbound from WhatsApp QR standee', color: '#16BA33', categoryId: 'cat-lead-source', showOnSidebar: true, usageCount: 118 },
    { id: 'lbl-11', name: 'website-form', description: 'Captured via embedded website form', color: '#1F93FF', categoryId: 'cat-lead-source', showOnSidebar: true, usageCount: 84 },
    { id: 'lbl-12', name: 'qualified-sql', description: 'Budget, authority, and timeline verified', color: '#9333EA', categoryId: 'cat-lead-stages', showOnSidebar: true, usageCount: 47 },
    { id: 'lbl-13', name: 'proposal-sent', description: 'Formal quotation shared with prospect', color: '#D97706', categoryId: 'cat-lead-stages', showOnSidebar: true, usageCount: 29 },
    { id: 'lbl-14', name: 'budget-mismatch', description: 'Pricing exceeded current quarterly budget', color: '#E11D48', categoryId: 'cat-lost-reasons', showOnSidebar: false, usageCount: 15 },
    { id: 'lbl-15', name: 'chose-competitor', description: 'Selected an alternative vendor', color: '#475569', categoryId: 'cat-lost-reasons', showOnSidebar: false, usageCount: 11 },
    { id: 'lbl-16', name: 'vip-priority', description: 'Flagged for senior account manager review', color: '#D97706', categoryId: null, showOnSidebar: true, usageCount: 22 },
    { id: 'lbl-17', name: 'billing-review', description: 'Requires finance team verification', color: '#65A30D', categoryId: null, showOnSidebar: false, usageCount: 8 },
  ];
}

function seedAttributes(): CustomAttributeItem[] {
  return [
    {
      id: 'attr-conv-1',
      entity: 'conversation',
      displayName: 'Support Category',
      key: 'support_category',
      description: 'Routes incoming support chats to the right specialist queue',
      type: 'list',
      listValues: ['Onboarding', 'Billing', 'Channel Setup', 'Bug Report'],
    },
    {
      id: 'attr-conv-2',
      entity: 'conversation',
      displayName: 'Escalated to Manager',
      key: 'escalated_to_manager',
      description: 'Marks whether a supervisor needs to inspect this conversation',
      type: 'checkbox',
    },
    {
      id: 'attr-contact-1',
      entity: 'contact',
      displayName: 'Sales Motion',
      key: 'sales_motion',
      description: 'Primary acquisition track assigned to this contact',
      type: 'list',
      isDefault: true,
      listValues: ['Inbound', 'Outbound', 'Partner Referral', 'Event Lead'],
    },
    {
      id: 'attr-contact-2',
      entity: 'contact',
      displayName: 'Preferred Channels',
      key: 'preferred_channels',
      description: 'Channels the contact prefers for follow-up updates',
      type: 'multi_select',
      listValues: ['WhatsApp', 'Email', 'Phone Call', 'Website Chat'],
    },
    {
      id: 'attr-contact-3',
      entity: 'contact',
      displayName: 'LinkedIn Profile',
      key: 'linkedin_profile',
      description: 'Direct URL to the prospect LinkedIn profile',
      type: 'link',
    },
    {
      id: 'attr-contact-4',
      entity: 'contact',
      displayName: 'Decision Maker',
      key: 'is_decision_maker',
      description: 'Confirms whether contact holds final purchasing sign-off',
      type: 'checkbox',
    },
    {
      id: 'attr-contact-5',
      entity: 'contact',
      displayName: 'Follow-Up Date',
      key: 'next_follow_up_date',
      description: 'Scheduled target date for next sales touchpoint',
      type: 'date',
    },
    {
      id: 'attr-company-1',
      entity: 'company',
      displayName: 'Annual Revenue (MYR)',
      key: 'annual_revenue_myr',
      description: 'Estimated yearly turnover used for account tiering',
      type: 'number',
    },
    {
      id: 'attr-company-2',
      entity: 'company',
      displayName: 'SSM Registration No.',
      key: 'ssm_registration_no',
      description: 'Malaysian business registration number (12 digits)',
      type: 'text',
      regexEnabled: true,
      regexPattern: '^[0-9]{12}$',
      regexCue: 'Enter 12 numeric digits without dashes (e.g. 202301012345)',
    },
    {
      id: 'attr-company-3',
      entity: 'company',
      displayName: 'Industry Vertical',
      key: 'industry_vertical',
      description: 'Primary commercial sector of the company',
      type: 'list',
      isDefault: true,
      listValues: ['Retail & F&B', 'SaaS & Tech', 'Healthcare', 'Education', 'Manufacturing'],
    },
    {
      id: 'attr-deal-1',
      entity: 'deal',
      displayName: 'Contract Renewal Date',
      key: 'contract_renewal_date',
      description: 'Annual subscription renewal date for closed-won deals',
      type: 'date',
    },
    {
      id: 'attr-deal-2',
      entity: 'deal',
      displayName: 'Requested Seat Count',
      key: 'requested_seat_count',
      description: 'Number of agent licenses scoped in the quotation',
      type: 'number',
    },
    {
      id: 'attr-deal-3',
      entity: 'deal',
      displayName: 'Modules Scoped',
      key: 'modules_scoped',
      description: 'Product capabilities included in this commercial proposal',
      type: 'multi_select',
      listValues: ['Omnichannel Inbox', 'AI Copilot', 'Campaigns', 'Appointments', 'Web Forms'],
    },
  ];
}

function seedCannedResponses(): CannedResponseItem[] {
  return [
    {
      id: 'cr-1',
      shortCode: 'welcome',
      contentHtml:
        '<p>Hi there! Welcome to <b>RakanSales</b>. How can our team help you streamline your sales conversations today?</p>',
      plainText:
        'Hi there! Welcome to RakanSales. How can our team help you streamline your sales conversations today?',
      images: [],
      updatedAt: 'Dec 10, 2026',
      usageCount: 412,
    },
    {
      id: 'cr-2',
      shortCode: 'pricing',
      contentHtml:
        '<p>Here is a quick summary of our plans (billed annually with a <b>7-day free trial</b>):</p><ul><li><b>Basic:</b> RM 149/mo — Core Omnichannel &amp; Contacts</li><li><b>Growth:</b> RM 350/mo — Automation, Campaigns &amp; AI Copilot</li><li><b>Pro:</b> RM 699/mo — Multi-team routing &amp; SLA analytics</li></ul><p>Reply with your team size and I will recommend the best fit!</p>',
      plainText:
        'Here is a quick summary of our plans (billed annually with a 7-day free trial): Basic RM 149/mo, Growth RM 350/mo, Pro RM 699/mo. Reply with your team size and I will recommend the best fit!',
      images: [],
      updatedAt: 'Dec 12, 2026',
      usageCount: 289,
    },
    {
      id: 'cr-3',
      shortCode: 'introvideo',
      contentHtml:
        '<p>This is our <b>RakanSales</b> platform walkthrough covering Omnichannel Inbox, AI Assistants, and Appointments.</p>',
      plainText:
        'This is our RakanSales platform walkthrough covering Omnichannel Inbox, AI Assistants, and Appointments.',
      images: [],
      videoUrl: 'https://www.youtube.com/watch?v=rakansales-demo',
      videoTitle: 'RakanSales Platform Walkthrough (2:15)',
      updatedAt: 'Dec 08, 2026',
      usageCount: 164,
    },
    {
      id: 'cr-4',
      shortCode: 'demo-booking',
      contentHtml:
        '<p>Would you like a 15-minute live walkthrough? You can pick a slot directly on our calendar: <a href="https://demo.rakansales.com/book/product-demo" target="_blank" rel="noopener noreferrer">demo.rakansales.com/book/product-demo</a></p>',
      plainText:
        'Would you like a 15-minute live walkthrough? You can pick a slot directly on our calendar: demo.rakansales.com/book/product-demo',
      images: [],
      updatedAt: 'Dec 14, 2026',
      usageCount: 198,
    },
    {
      id: 'cr-5',
      shortCode: 'payment-details',
      contentHtml:
        '<p>Please remit invoice payments to <b>Demo Bank Berhad</b> — Account No: <code>5140-0012-8899</code> (RakanSales Demo Sdn Bhd) and share your receipt screenshot here.</p>',
      plainText:
        'Please remit invoice payments to Demo Bank Berhad — Account No: 5140-0012-8899 (RakanSales Demo Sdn Bhd) and share your receipt screenshot here.',
      images: [],
      updatedAt: 'Dec 05, 2026',
      usageCount: 95,
    },
  ];
}

// ─────────────────────── Store Definition ───────────────────────

interface PersistedWorkspaceSettings {
  categories: LabelCategory[];
  labels: WorkspaceLabel[];
  customAttributes: CustomAttributeItem[];
  cannedResponses: CannedResponseItem[];
}

function loadPersistedState(): PersistedWorkspaceSettings {
  const defaults: PersistedWorkspaceSettings = {
    categories: seedCategories(),
    labels: seedLabels(),
    customAttributes: seedAttributes(),
    cannedResponses: seedCannedResponses(),
  };

  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspaceSettings>;
    return {
      categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
      labels: Array.isArray(parsed.labels) ? parsed.labels : defaults.labels,
      customAttributes: Array.isArray(parsed.customAttributes)
        ? parsed.customAttributes
        : defaults.customAttributes,
      cannedResponses: Array.isArray(parsed.cannedResponses)
        ? parsed.cannedResponses
        : defaults.cannedResponses,
    };
  } catch {
    return defaults;
  }
}

export const useWorkspaceSettingsStore = defineStore('workspaceSettings', () => {
  const initial = loadPersistedState();

  const categories = ref<LabelCategory[]>(initial.categories);
  const labels = ref<WorkspaceLabel[]>(initial.labels);
  const customAttributes = ref<CustomAttributeItem[]>(initial.customAttributes);
  const cannedResponses = ref<CannedResponseItem[]>(initial.cannedResponses);

  function persist() {
    if (typeof window === 'undefined') return;
    try {
      const payload: PersistedWorkspaceSettings = {
        categories: JSON.parse(JSON.stringify(categories.value)),
        labels: JSON.parse(JSON.stringify(labels.value)),
        customAttributes: JSON.parse(JSON.stringify(customAttributes.value)),
        cannedResponses: JSON.parse(JSON.stringify(cannedResponses.value)),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota / private-mode storage errors
    }
  }

  watch([categories, labels, customAttributes, cannedResponses], persist, { deep: true });

  // ── Label Categories CRUD ──
  function addCategory(payload: { name: string; description: string }): LabelCategory {
    const item: LabelCategory = {
      id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: payload.name.trim(),
      description: payload.description.trim(),
    };
    categories.value.push(item);
    return item;
  }

  function updateCategory(id: string, payload: { name: string; description: string }) {
    const target = categories.value.find((c) => c.id === id);
    if (!target) return;
    target.name = payload.name.trim();
    target.description = payload.description.trim();
  }

  function deleteCategory(id: string) {
    categories.value = categories.value.filter((c) => c.id !== id);
    labels.value.forEach((lbl) => {
      if (lbl.categoryId === id) {
        lbl.categoryId = null;
      }
    });
  }

  // ── Labels CRUD ──
  function addLabel(payload: {
    name: string;
    description: string;
    color: string;
    categoryId: string | null;
    showOnSidebar: boolean;
  }): WorkspaceLabel {
    const item: WorkspaceLabel = {
      id: `lbl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: payload.name.trim(),
      description: payload.description.trim(),
      color: normalizeHex(payload.color),
      categoryId: payload.categoryId || null,
      showOnSidebar: payload.showOnSidebar,
      usageCount: 0,
    };
    labels.value.unshift(item);
    return item;
  }

  function updateLabel(
    id: string,
    payload: {
      name: string;
      description: string;
      color: string;
      categoryId: string | null;
      showOnSidebar: boolean;
    }
  ) {
    const target = labels.value.find((l) => l.id === id);
    if (!target) return;
    target.name = payload.name.trim();
    target.description = payload.description.trim();
    target.color = normalizeHex(payload.color);
    target.categoryId = payload.categoryId || null;
    target.showOnSidebar = payload.showOnSidebar;
  }

  function toggleLabelSidebar(id: string) {
    const target = labels.value.find((l) => l.id === id);
    if (!target) return;
    target.showOnSidebar = !target.showOnSidebar;
  }

  function deleteLabel(id: string) {
    labels.value = labels.value.filter((l) => l.id !== id);
  }

  // ── Custom Attributes CRUD ──
  function addAttribute(payload: Omit<CustomAttributeItem, 'id'>): CustomAttributeItem {
    const item: CustomAttributeItem = {
      id: `attr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      entity: payload.entity,
      displayName: payload.displayName.trim(),
      key: payload.key.trim(),
      description: payload.description.trim(),
      type: payload.type,
      isDefault: false,
      regexEnabled: payload.type === 'text' ? Boolean(payload.regexEnabled) : false,
      regexPattern: payload.type === 'text' && payload.regexEnabled ? (payload.regexPattern || '').trim() : '',
      regexCue: payload.type === 'text' && payload.regexEnabled ? (payload.regexCue || '').trim() : '',
      listValues:
        payload.type === 'list' || payload.type === 'multi_select'
          ? [...(payload.listValues || [])]
          : [],
    };
    customAttributes.value.unshift(item);
    return item;
  }

  function updateAttribute(
    id: string,
    payload: {
      displayName: string;
      key: string;
      description: string;
      regexEnabled?: boolean;
      regexPattern?: string;
      regexCue?: string;
      listValues?: string[];
    }
  ) {
    const target = customAttributes.value.find((a) => a.id === id);
    if (!target) return;
    // Note: entity and type remain immutable after creation (staging parity)
    target.displayName = payload.displayName.trim();
    target.key = payload.key.trim();
    target.description = payload.description.trim();
    if (target.type === 'text') {
      target.regexEnabled = Boolean(payload.regexEnabled);
      target.regexPattern = target.regexEnabled ? (payload.regexPattern || '').trim() : '';
      target.regexCue = target.regexEnabled ? (payload.regexCue || '').trim() : '';
    }
    if (target.type === 'list' || target.type === 'multi_select') {
      target.listValues = [...(payload.listValues || [])];
    }
  }

  function deleteAttribute(id: string): boolean {
    const target = customAttributes.value.find((a) => a.id === id);
    if (!target || target.isDefault) return false;
    customAttributes.value = customAttributes.value.filter((a) => a.id !== id);
    return true;
  }

  // ── Canned Responses CRUD ──
  function addCannedResponse(payload: {
    shortCode: string;
    contentHtml: string;
    images: CannedImage[];
    videoUrl?: string;
    videoTitle?: string;
  }): CannedResponseItem {
    const cleanHtml = sanitizeCannedHtml(payload.contentHtml);
    const cleanCode = payload.shortCode.trim().replace(/^\/+/, '').replace(/\s+/g, '-');
    const item: CannedResponseItem = {
      id: `cr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      shortCode: cleanCode,
      contentHtml: cleanHtml,
      plainText: extractPlainText(cleanHtml),
      images: JSON.parse(JSON.stringify(payload.images || [])),
      videoUrl: payload.videoUrl?.trim() || undefined,
      videoTitle: payload.videoTitle?.trim() || undefined,
      updatedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      usageCount: 0,
    };
    cannedResponses.value.unshift(item);
    return item;
  }

  function updateCannedResponse(
    id: string,
    payload: {
      shortCode: string;
      contentHtml: string;
      images: CannedImage[];
      videoUrl?: string;
      videoTitle?: string;
    }
  ) {
    const target = cannedResponses.value.find((c) => c.id === id);
    if (!target) return;
    const cleanHtml = sanitizeCannedHtml(payload.contentHtml);
    target.shortCode = payload.shortCode.trim().replace(/^\/+/, '').replace(/\s+/g, '-');
    target.contentHtml = cleanHtml;
    target.plainText = extractPlainText(cleanHtml);
    target.images = JSON.parse(JSON.stringify(payload.images || []));
    target.videoUrl = payload.videoUrl?.trim() || undefined;
    target.videoTitle = payload.videoTitle?.trim() || undefined;
    target.updatedAt = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  }

  function duplicateCannedResponse(id: string): CannedResponseItem | null {
    const source = cannedResponses.value.find((c) => c.id === id);
    if (!source) return null;
    let suffix = 1;
    let candidate = `${source.shortCode}-copy`;
    while (cannedResponses.value.some((c) => c.shortCode.toLowerCase() === candidate.toLowerCase())) {
      suffix += 1;
      candidate = `${source.shortCode}-copy-${suffix}`;
    }
    const copy: CannedResponseItem = {
      id: `cr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      shortCode: candidate,
      contentHtml: source.contentHtml,
      plainText: source.plainText,
      images: JSON.parse(JSON.stringify(source.images || [])),
      videoUrl: source.videoUrl,
      videoTitle: source.videoTitle,
      updatedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      usageCount: 0,
    };
    cannedResponses.value.unshift(copy);
    return copy;
  }

  function deleteCannedResponse(id: string) {
    cannedResponses.value = cannedResponses.value.filter((c) => c.id !== id);
  }

  return {
    categories,
    labels,
    customAttributes,
    cannedResponses,
    addCategory,
    updateCategory,
    deleteCategory,
    addLabel,
    updateLabel,
    toggleLabelSidebar,
    deleteLabel,
    addAttribute,
    updateAttribute,
    deleteAttribute,
    addCannedResponse,
    updateCannedResponse,
    duplicateCannedResponse,
    deleteCannedResponse,
  };
});
