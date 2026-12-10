import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';

export type AppointmentColorKey =
  | 'blue'
  | 'purple'
  | 'teal'
  | 'amber'
  | 'orange'
  | 'pink'
  | 'indigo'
  | 'primary';

export interface ColorTokenMeta {
  key: AppointmentColorKey;
  label: string;
  dot: string;
  bar: string;
  bgSoft: string;
  text: string;
  border: string;
  ring: string;
}

export const APPOINTMENT_COLORS: Record<AppointmentColorKey, ColorTokenMeta> = {
  blue: {
    key: 'blue',
    label: 'Blue',
    dot: 'bg-accent-blue',
    bar: 'bg-accent-blue',
    bgSoft: 'bg-accent-blue/10',
    text: 'text-accent-blue',
    border: 'border-accent-blue/30',
    ring: 'ring-accent-blue',
  },
  purple: {
    key: 'purple',
    label: 'Purple',
    dot: 'bg-accent-purple',
    bar: 'bg-accent-purple',
    bgSoft: 'bg-accent-purple/10',
    text: 'text-accent-purple',
    border: 'border-accent-purple/30',
    ring: 'ring-accent-purple',
  },
  teal: {
    key: 'teal',
    label: 'Teal',
    dot: 'bg-accent-teal',
    bar: 'bg-accent-teal',
    bgSoft: 'bg-accent-teal/10',
    text: 'text-accent-teal',
    border: 'border-accent-teal/30',
    ring: 'ring-accent-teal',
  },
  primary: {
    key: 'primary',
    label: 'Rakan Green',
    dot: 'bg-primary',
    bar: 'bg-primary',
    bgSoft: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/30',
    ring: 'ring-primary',
  },
  indigo: {
    key: 'indigo',
    label: 'Indigo',
    dot: 'bg-accent-indigo',
    bar: 'bg-accent-indigo',
    bgSoft: 'bg-accent-indigo/10',
    text: 'text-accent-indigo',
    border: 'border-accent-indigo/30',
    ring: 'ring-accent-indigo',
  },
  amber: {
    key: 'amber',
    label: 'Amber',
    dot: 'bg-accent-amber',
    bar: 'bg-accent-amber',
    bgSoft: 'bg-accent-amber/10',
    text: 'text-accent-amber',
    border: 'border-accent-amber/30',
    ring: 'ring-accent-amber',
  },
  orange: {
    key: 'orange',
    label: 'Orange',
    dot: 'bg-accent-orange',
    bar: 'bg-accent-orange',
    bgSoft: 'bg-accent-orange/10',
    text: 'text-accent-orange',
    border: 'border-accent-orange/30',
    ring: 'ring-accent-orange',
  },
  pink: {
    key: 'pink',
    label: 'Pink',
    dot: 'bg-accent-pink',
    bar: 'bg-accent-pink',
    bgSoft: 'bg-accent-pink/10',
    text: 'text-accent-pink',
    border: 'border-accent-pink/30',
    ring: 'ring-accent-pink',
  },
};

export const APPOINTMENT_COLOR_LIST: ColorTokenMeta[] = Object.values(APPOINTMENT_COLORS);

export interface StaffMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  email: string;
  teamId: string;
  teamName: string;
  hasMeetingIntegration: boolean;
  meetingProvider?: 'google_meet' | 'ms_teams' | 'zoom';
  color: AppointmentColorKey;
  isCurrentUser?: boolean;
}

export interface StaffTeam {
  id: string;
  name: string;
  memberIds: string[];
}

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface TimeSlot {
  start: string;
  end: string;
}

export interface DayAvailability {
  enabled: boolean;
  slots: TimeSlot[];
}

export type AssignmentScope = 'general' | 'individual' | 'team';
export type RoundRobinStrategy = 'equal' | 'availability' | 'workload';

export interface AppointmentType {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  color: AppointmentColorKey;
  active: boolean;
  scope: AssignmentScope;
  teamId?: string;
  staffId?: string;
  roundRobinEnabled: boolean;
  roundRobinStrategy: RoundRobinStrategy;
  visibleInPublicBooking: boolean;
  includesMeetingLink: boolean;
  bufferBeforeMinutes: number;
  bufferAfterMinutes: number;
  bookingSlug: string;
  availability: Record<DayKey, DayAvailability>;
  bookingsThisMonth: number;
}

export type AppointmentStatus =
  | 'confirmed'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'no_show'
  | 'cancelled';

export interface AppointmentInvitee {
  name?: string;
  email: string;
}

export interface AppointmentAttachment {
  name: string;
  sizeKb: number;
}

export interface CalendarAppointment {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  durationMinutes: number;
  status: AppointmentStatus;
  assigneeId: string;
  appointmentTypeId: string | null;
  toInvitees: AppointmentInvitee[];
  ccInvitees: AppointmentInvitee[];
  meetingLinkMode: 'auto' | 'custom' | 'none';
  meetingLinkUrl: string;
  location: string;
  notes: string;
  attachments: AppointmentAttachment[];
}

export interface ReminderRule {
  id: string;
  enabled: boolean;
  value: number;
  unit: 'minutes' | 'hours' | 'days';
  channels: ('email' | 'whatsapp')[];
}

export interface PublicHoliday {
  date: string; // YYYY-MM-DD
  name: string;
  region?: string;
}

export type HolidayCountryCode = 'MY' | 'SG' | 'ID' | 'PH';

export interface GeneralAppointmentSettings {
  bookingWindowDays: number;
  minimumNoticeHours: number;
  sendEmailNotifications: boolean;
  reminders: ReminderRule[];
  skipPastReminders: boolean;
  holidaySource: 'system' | 'csv';
  holidayCountry: HolidayCountryCode;
  autoBlockHolidays: boolean;
  customHolidays: PublicHoliday[];
  customCsvFileName: string | null;
}

export interface CalendarIntegrationItem {
  id: 'google' | 'outlook' | 'icloud';
  name: string;
  description: string;
  connected: boolean;
  accountEmail?: string;
  lastSyncedAt?: string;
  hideBusyTimes: boolean;
}

export interface MeetingToolItem {
  id: 'google_meet' | 'ms_teams' | 'zoom';
  name: string;
  description: string;
  connected: boolean;
  isDefault: boolean;
  requiresCalendarId?: 'google' | 'outlook';
}

export interface TrackedTeamCalendar {
  staffId: string;
  color: AppointmentColorKey;
  visible: boolean;
}

export const DAY_LABELS: { key: DayKey; short: string; full: string }[] = [
  { key: 'mon', short: 'Mon', full: 'Monday' },
  { key: 'tue', short: 'Tue', full: 'Tuesday' },
  { key: 'wed', short: 'Wed', full: 'Wednesday' },
  { key: 'thu', short: 'Thu', full: 'Thursday' },
  { key: 'fri', short: 'Fri', full: 'Friday' },
  { key: 'sat', short: 'Sat', full: 'Saturday' },
  { key: 'sun', short: 'Sun', full: 'Sunday' },
];

export const DURATION_OPTIONS = [
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 45, label: '45 minutes' },
  { value: 60, label: '1 hour' },
  { value: 90, label: '1.5 hours' },
  { value: 120, label: '2 hours' },
];

export const SYSTEM_HOLIDAYS: Record<HolidayCountryCode, { label: string; flag: string; holidays: PublicHoliday[] }> = {
  MY: {
    label: 'Malaysia',
    flag: '🇲🇾',
    holidays: [
      { date: '2026-01-01', name: 'Tahun Baharu (New Year)' },
      { date: '2026-02-01', name: 'Hari Wilayah Persekutuan' },
      { date: '2026-02-01', name: 'Thaipusam' },
      { date: '2026-02-17', name: 'Tahun Baru Cina (CNY Day 1)' },
      { date: '2026-02-18', name: 'Tahun Baru Cina (CNY Day 2)' },
      { date: '2026-03-20', name: 'Hari Raya Aidilfitri' },
      { date: '2026-03-21', name: 'Hari Raya Aidilfitri (Day 2)' },
      { date: '2026-05-01', name: 'Hari Pekerja (Labour Day)' },
      { date: '2026-05-27', name: 'Hari Raya Haji (Aidiladha)' },
      { date: '2026-05-31', name: 'Hari Wesak' },
      { date: '2026-06-01', name: 'Hari Keputeraan YDP Agong' },
      { date: '2026-06-16', name: 'Awal Muharram' },
      { date: '2026-08-25', name: 'Maulidur Rasul' },
      { date: '2026-08-31', name: 'Hari Kebangsaan (Merdeka)' },
      { date: '2026-09-16', name: 'Hari Malaysia' },
      { date: '2026-11-08', name: 'Deepavali' },
      { date: '2026-12-11', name: 'Hari Keputeraan Sultan Selangor' },
      { date: '2026-12-24', name: 'Christmas Eve (Sabah)' },
      { date: '2026-12-25', name: 'Hari Krismas (Christmas Day)' },
    ],
  },
  SG: {
    label: 'Singapore',
    flag: '🇸🇬',
    holidays: [
      { date: '2026-01-01', name: "New Year's Day" },
      { date: '2026-02-17', name: 'Chinese New Year' },
      { date: '2026-02-18', name: 'Chinese New Year (Day 2)' },
      { date: '2026-03-20', name: 'Hari Raya Puasa' },
      { date: '2026-04-03', name: 'Good Friday' },
      { date: '2026-05-01', name: 'Labour Day' },
      { date: '2026-05-27', name: 'Hari Raya Haji' },
      { date: '2026-05-31', name: 'Vesak Day' },
      { date: '2026-08-09', name: 'National Day' },
      { date: '2026-11-08', name: 'Deepavali' },
      { date: '2026-12-25', name: 'Christmas Day' },
    ],
  },
  ID: {
    label: 'Indonesia',
    flag: '🇮🇩',
    holidays: [
      { date: '2026-01-01', name: 'Tahun Baru Masehi' },
      { date: '2026-02-17', name: 'Tahun Baru Imlek' },
      { date: '2026-03-20', name: 'Hari Raya Idul Fitri' },
      { date: '2026-05-01', name: 'Hari Buruh Internasional' },
      { date: '2026-08-17', name: 'Hari Kemerdekaan RI' },
      { date: '2026-12-25', name: 'Hari Raya Natal' },
    ],
  },
  PH: {
    label: 'Philippines',
    flag: '🇵🇭',
    holidays: [
      { date: '2026-01-01', name: "New Year's Day" },
      { date: '2026-04-03', name: 'Good Friday' },
      { date: '2026-06-12', name: 'Independence Day' },
      { date: '2026-12-25', name: 'Christmas Day' },
      { date: '2026-12-30', name: 'Rizal Day' },
    ],
  },
};

export function createDefaultAvailability(
  start = '09:00',
  end = '17:00',
  includeSaturday = false
): Record<DayKey, DayAvailability> {
  return {
    mon: { enabled: true, slots: [{ start, end }] },
    tue: { enabled: true, slots: [{ start, end }] },
    wed: { enabled: true, slots: [{ start, end }] },
    thu: { enabled: true, slots: [{ start, end }] },
    fri: { enabled: true, slots: [{ start, end }] },
    sat: { enabled: includeSaturday, slots: [{ start: '09:00', end: '13:00' }] },
    sun: { enabled: false, slots: [{ start: '09:00', end: '13:00' }] },
  };
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'st-alex',
    name: 'Alex Morgan',
    initials: 'AM',
    role: 'Workspace Admin',
    email: 'alex.morgan@novademo.example',
    teamId: 'tm-sales',
    teamName: 'Sales Team',
    hasMeetingIntegration: true,
    meetingProvider: 'google_meet',
    color: 'primary',
    isCurrentUser: true,
  },
  {
    id: 'st-aina',
    name: 'Aina Sofea',
    initials: 'AS',
    role: 'Sales Lead',
    email: 'aina.sofea@novademo.example',
    teamId: 'tm-sales',
    teamName: 'Sales Team',
    hasMeetingIntegration: true,
    meetingProvider: 'google_meet',
    color: 'blue',
  },
  {
    id: 'st-kevin',
    name: 'Kevin Tan',
    initials: 'KT',
    role: 'Account Executive',
    email: 'kevin.tan@novademo.example',
    teamId: 'tm-sales',
    teamName: 'Sales Team',
    hasMeetingIntegration: false,
    color: 'purple',
  },
  {
    id: 'st-hafiz',
    name: 'Hafiz Razak',
    initials: 'HR',
    role: 'Solutions Consultant',
    email: 'hafiz.razak@novademo.example',
    teamId: 'tm-enterprise',
    teamName: 'Enterprise Solutions',
    hasMeetingIntegration: true,
    meetingProvider: 'ms_teams',
    color: 'indigo',
  },
  {
    id: 'st-priya',
    name: 'Priya Nair',
    initials: 'PN',
    role: 'Customer Success',
    email: 'priya.nair@novademo.example',
    teamId: 'tm-cs',
    teamName: 'Customer Success',
    hasMeetingIntegration: false,
    color: 'teal',
  },
  {
    id: 'st-chloe',
    name: 'Chloe Ng',
    initials: 'CN',
    role: 'Enterprise AE',
    email: 'chloe.ng@novademo.example',
    teamId: 'tm-enterprise',
    teamName: 'Enterprise Solutions',
    hasMeetingIntegration: false,
    color: 'orange',
  },
  {
    id: 'st-jason',
    name: 'Jason Chong',
    initials: 'JC',
    role: 'Onboarding Specialist',
    email: 'jason.chong@novademo.example',
    teamId: 'tm-cs',
    teamName: 'Customer Success',
    hasMeetingIntegration: true,
    meetingProvider: 'google_meet',
    color: 'pink',
  },
  {
    id: 'st-nurul',
    name: 'Nurul Huda',
    initials: 'NH',
    role: 'Support Lead',
    email: 'nurul.huda@novademo.example',
    teamId: 'tm-cs',
    teamName: 'Customer Success',
    hasMeetingIntegration: false,
    color: 'amber',
  },
];

const INITIAL_TEAMS: StaffTeam[] = [
  { id: 'tm-sales', name: 'Sales Team', memberIds: ['st-alex', 'st-aina', 'st-kevin'] },
  { id: 'tm-enterprise', name: 'Enterprise Solutions', memberIds: ['st-hafiz', 'st-chloe'] },
  { id: 'tm-cs', name: 'Customer Success', memberIds: ['st-priya', 'st-jason', 'st-nurul'] },
];

const INITIAL_APPOINTMENT_TYPES: AppointmentType[] = [
  {
    id: 'at-discovery',
    title: 'Product Discovery Demo',
    description: 'Guided 30-minute walkthrough of RakanSales CRM, WhatsApp inbox, and AI lead routing for new prospects.',
    durationMinutes: 30,
    color: 'blue',
    active: true,
    scope: 'general',
    roundRobinEnabled: true,
    roundRobinStrategy: 'equal',
    visibleInPublicBooking: true,
    includesMeetingLink: true,
    bufferBeforeMinutes: 5,
    bufferAfterMinutes: 10,
    bookingSlug: 'product-discovery-demo',
    availability: createDefaultAvailability('09:00', '17:00'),
    bookingsThisMonth: 24,
  },
  {
    id: 'at-triage',
    title: 'Quick Support Triage',
    description: 'Fast 15-minute troubleshooting session to unblock channel setup, webhooks, or billing questions.',
    durationMinutes: 15,
    color: 'teal',
    active: true,
    scope: 'general',
    roundRobinEnabled: true,
    roundRobinStrategy: 'availability',
    visibleInPublicBooking: true,
    includesMeetingLink: true,
    bufferBeforeMinutes: 0,
    bufferAfterMinutes: 5,
    bookingSlug: 'quick-support-triage',
    availability: createDefaultAvailability('09:00', '18:00', true),
    bookingsThisMonth: 18,
  },
  {
    id: 'at-exec-1on1',
    title: 'Executive 1-on-1 Consultation',
    description: 'Direct strategy and commercial proposal review with Alex for multi-branch and partner accounts.',
    durationMinutes: 45,
    color: 'purple',
    active: true,
    scope: 'individual',
    staffId: 'st-alex',
    roundRobinEnabled: false,
    roundRobinStrategy: 'equal',
    visibleInPublicBooking: true,
    includesMeetingLink: true,
    bufferBeforeMinutes: 10,
    bufferAfterMinutes: 10,
    bookingSlug: 'alex-exec-consult',
    availability: createDefaultAvailability('10:00', '17:00'),
    bookingsThisMonth: 11,
  },
  {
    id: 'at-showroom',
    title: 'On-Site Office Walkthrough',
    description: 'In-person consultation at our Demo Studio for enterprise hardware & POS integrations.',
    durationMinutes: 60,
    color: 'amber',
    active: false,
    scope: 'individual',
    staffId: 'st-aina',
    roundRobinEnabled: false,
    roundRobinStrategy: 'equal',
    visibleInPublicBooking: false,
    includesMeetingLink: false,
    bufferBeforeMinutes: 15,
    bufferAfterMinutes: 15,
    bookingSlug: 'onsite-office-walkthrough',
    availability: {
      mon: { enabled: false, slots: [{ start: '10:00', end: '16:00' }] },
      tue: { enabled: true, slots: [{ start: '10:00', end: '16:00' }] },
      wed: { enabled: true, slots: [{ start: '10:00', end: '16:00' }] },
      thu: { enabled: true, slots: [{ start: '10:00', end: '16:00' }] },
      fri: { enabled: true, slots: [{ start: '10:00', end: '15:00' }] },
      sat: { enabled: false, slots: [{ start: '10:00', end: '13:00' }] },
      sun: { enabled: false, slots: [{ start: '10:00', end: '13:00' }] },
    },
    bookingsThisMonth: 4,
  },
  {
    id: 'at-enterprise',
    title: 'Enterprise Implementation Kickoff',
    description: 'Technical scoping, data migration timeline, and SLA onboarding with our Enterprise Solutions engineers.',
    durationMinutes: 60,
    color: 'indigo',
    active: true,
    scope: 'team',
    teamId: 'tm-enterprise',
    roundRobinEnabled: true,
    roundRobinStrategy: 'workload',
    visibleInPublicBooking: true,
    includesMeetingLink: true,
    bufferBeforeMinutes: 10,
    bufferAfterMinutes: 15,
    bookingSlug: 'enterprise-kickoff',
    availability: createDefaultAvailability('09:30', '17:30'),
    bookingsThisMonth: 9,
  },
  {
    id: 'at-qbr',
    title: 'Quarterly Business Review (QBR)',
    description: 'Account health check, adoption metrics, and renewal roadmap with the Customer Success squad.',
    durationMinutes: 45,
    color: 'primary',
    active: true,
    scope: 'team',
    teamId: 'tm-cs',
    roundRobinEnabled: true,
    roundRobinStrategy: 'equal',
    visibleInPublicBooking: false,
    includesMeetingLink: true,
    bufferBeforeMinutes: 5,
    bufferAfterMinutes: 10,
    bookingSlug: 'customer-success-qbr',
    availability: {
      mon: { enabled: true, slots: [{ start: '09:00', end: '17:00' }] },
      tue: { enabled: true, slots: [{ start: '09:00', end: '17:00' }] },
      wed: { enabled: true, slots: [{ start: '09:00', end: '17:00' }] },
      thu: { enabled: true, slots: [{ start: '09:00', end: '17:00' }] },
      fri: { enabled: false, slots: [{ start: '09:00', end: '13:00' }] },
      sat: { enabled: false, slots: [{ start: '09:00', end: '13:00' }] },
      sun: { enabled: false, slots: [{ start: '09:00', end: '13:00' }] },
    },
    bookingsThisMonth: 7,
  },
];

const INITIAL_APPOINTMENTS: CalendarAppointment[] = [
  {
    id: 'apt-101',
    title: 'Northstar Auto — CRM Demo',
    date: '2026-12-10',
    startTime: '10:00',
    endTime: '10:30',
    durationMinutes: 30,
    status: 'confirmed',
    assigneeId: 'st-alex',
    appointmentTypeId: 'at-discovery',
    toInvitees: [{ name: 'Darren Ooi', email: 'darren@northstar.example' }],
    ccInvitees: [{ name: 'Aina Sofea', email: 'aina.sofea@novademo.example' }],
    meetingLinkMode: 'auto',
    meetingLinkUrl: 'https://meet.google.com/demo-northstar-crm',
    location: 'Google Meet',
    notes: 'Interested in WhatsApp Business API + 15 sales rep seats.',
    attachments: [{ name: 'Product_Overview_Deck.pdf', sizeKb: 2480 }],
  },
  {
    id: 'apt-102',
    title: 'GreenLeaf Q4 Executive Review',
    date: '2026-12-10',
    startTime: '14:30',
    endTime: '15:15',
    durationMinutes: 45,
    status: 'in_progress',
    assigneeId: 'st-alex',
    appointmentTypeId: 'at-exec-1on1',
    toInvitees: [
      { name: 'Farid Hakim', email: 'farid@greenleaf.example' },
      { name: 'Hannah Wong', email: 'hannah@greenleaf.example' },
    ],
    ccInvitees: [],
    meetingLinkMode: 'auto',
    meetingLinkUrl: 'https://meet.google.com/demo-greenleaf-q4',
    location: 'Google Meet',
    notes: 'Review multi-branch rollout and annual renewal pricing.',
    attachments: [],
  },
  {
    id: 'apt-103',
    title: 'CarePlus Clinic — Webhook Triage',
    date: '2026-12-10',
    startTime: '16:30',
    endTime: '16:45',
    durationMinutes: 15,
    status: 'scheduled',
    assigneeId: 'st-aina',
    appointmentTypeId: 'at-triage',
    toInvitees: [{ name: 'Dr. Ravi Kumar', email: 'ravi@careplus.example' }],
    ccInvitees: [],
    meetingLinkMode: 'auto',
    meetingLinkUrl: 'https://meet.google.com/demo-careplus-triage',
    location: 'Google Meet',
    notes: 'Check lead webhook payload mapping from web lead forms.',
    attachments: [],
  },
  {
    id: 'apt-104',
    title: 'Skyline Freight Kickoff',
    date: '2026-12-08',
    startTime: '11:00',
    endTime: '12:00',
    durationMinutes: 60,
    status: 'completed',
    assigneeId: 'st-hafiz',
    appointmentTypeId: 'at-enterprise',
    toInvitees: [{ name: 'Ryan Chia', email: 'ryan@skylinefreight.example' }],
    ccInvitees: [],
    meetingLinkMode: 'auto',
    meetingLinkUrl: 'https://teams.microsoft.com/l/meetup-join/demo-skyline',
    location: 'Microsoft Teams',
    notes: 'Phase 1 data import complete. Next check-in Dec 16.',
    attachments: [],
  },
  {
    id: 'apt-105',
    title: 'Metro Mart Retail — Demo',
    date: '2026-12-09',
    startTime: '15:00',
    endTime: '15:30',
    durationMinutes: 30,
    status: 'no_show',
    assigneeId: 'st-aina',
    appointmentTypeId: 'at-discovery',
    toInvitees: [{ name: 'Wei Ming', email: 'weiming@metromart.example' }],
    ccInvitees: [],
    meetingLinkMode: 'auto',
    meetingLinkUrl: 'https://meet.google.com/demo-metromart',
    location: 'Google Meet',
    notes: 'Sent WhatsApp reschedule link after 10-minute wait.',
    attachments: [],
  },
  {
    id: 'apt-106',
    title: 'BrightWorks Studio QBR',
    date: '2026-12-14',
    startTime: '10:30',
    endTime: '11:15',
    durationMinutes: 45,
    status: 'confirmed',
    assigneeId: 'st-jason',
    appointmentTypeId: 'at-qbr',
    toInvitees: [{ name: 'Nadia Kamal', email: 'nadia@brightworks.example' }],
    ccInvitees: [{ name: 'Alex Morgan', email: 'alex.morgan@novademo.example' }],
    meetingLinkMode: 'auto',
    meetingLinkUrl: 'https://meet.google.com/demo-brightworks-qbr',
    location: 'Google Meet',
    notes: 'Prepare Q4 WhatsApp campaign ROI summary.',
    attachments: [{ name: 'Q4_Adoption_Report.pdf', sizeKb: 1320 }],
  },
  {
    id: 'apt-107',
    title: 'Sunbeam Solar — Discovery',
    date: '2026-12-15',
    startTime: '14:00',
    endTime: '14:30',
    durationMinutes: 30,
    status: 'scheduled',
    assigneeId: 'st-alex',
    appointmentTypeId: 'at-discovery',
    toInvitees: [{ name: 'Ethan Koh', email: 'ethan@sunbeamsolar.example' }],
    ccInvitees: [],
    meetingLinkMode: 'auto',
    meetingLinkUrl: 'https://meet.google.com/demo-sunbeam',
    location: 'Google Meet',
    notes: 'Inbound from web form — 40+ sales agents.',
    attachments: [],
  },
  {
    id: 'apt-108',
    title: 'Crestline Motors — Office Visit',
    date: '2026-12-16',
    startTime: '11:00',
    endTime: '12:00',
    durationMinutes: 60,
    status: 'confirmed',
    assigneeId: 'st-aina',
    appointmentTypeId: 'at-showroom',
    toInvitees: [{ name: 'Vincent Goh', email: 'vincent@crestline.example' }],
    ccInvitees: [],
    meetingLinkMode: 'none',
    meetingLinkUrl: '',
    location: 'Demo Studio, Level 12, Tower B',
    notes: 'Bring demo tablet for name-card scanning showcase.',
    attachments: [],
  },
  {
    id: 'apt-109',
    title: 'SpiceRoute F&B — Onboarding Sync',
    date: '2026-12-17',
    startTime: '09:30',
    endTime: '10:30',
    durationMinutes: 60,
    status: 'cancelled',
    assigneeId: 'st-hafiz',
    appointmentTypeId: 'at-enterprise',
    toInvitees: [{ name: 'Siti Aminah', email: 'siti@spiceroute.example' }],
    ccInvitees: [],
    meetingLinkMode: 'auto',
    meetingLinkUrl: 'https://teams.microsoft.com/l/meetup-join/demo-spiceroute',
    location: 'Microsoft Teams',
    notes: 'Client requested move to first week of January.',
    attachments: [],
  },
  {
    id: 'apt-110',
    title: 'CloudBridge — Partner Intro',
    date: '2026-12-18',
    startTime: '15:00',
    endTime: '15:45',
    durationMinutes: 45,
    status: 'confirmed',
    assigneeId: 'st-alex',
    appointmentTypeId: 'at-exec-1on1',
    toInvitees: [{ name: 'Raymond Teoh', email: 'raymond@cloudbridge.example' }],
    ccInvitees: [],
    meetingLinkMode: 'auto',
    meetingLinkUrl: 'https://meet.google.com/demo-cloudbridge',
    location: 'Google Meet',
    notes: 'Discuss Sales Partner revenue-share tier.',
    attachments: [],
  },
  {
    id: 'apt-111',
    title: 'Harborview Homes — Demo',
    date: '2026-12-22',
    startTime: '11:00',
    endTime: '11:30',
    durationMinutes: 30,
    status: 'scheduled',
    assigneeId: 'st-alex',
    appointmentTypeId: 'at-discovery',
    toInvitees: [{ name: 'Grace Lau', email: 'grace@harborview.example' }],
    ccInvitees: [],
    meetingLinkMode: 'auto',
    meetingLinkUrl: 'https://meet.google.com/demo-harborview',
    location: 'Google Meet',
    notes: 'Wants automated WhatsApp follow-up after property viewing.',
    attachments: [],
  },
];

const INITIAL_GENERAL_SETTINGS: GeneralAppointmentSettings = {
  bookingWindowDays: 30,
  minimumNoticeHours: 2,
  sendEmailNotifications: true,
  reminders: [
    { id: 'rem-1', enabled: true, value: 24, unit: 'hours', channels: ['email', 'whatsapp'] },
    { id: 'rem-2', enabled: true, value: 1, unit: 'hours', channels: ['whatsapp'] },
  ],
  skipPastReminders: true,
  holidaySource: 'system',
  holidayCountry: 'MY',
  autoBlockHolidays: true,
  customHolidays: [],
  customCsvFileName: null,
};

const INITIAL_CALENDAR_INTEGRATIONS: CalendarIntegrationItem[] = [
  {
    id: 'google',
    name: 'Google Calendar',
    description: 'Two-way sync appointments with Google Calendar and auto-generate Google Meet links.',
    connected: true,
    accountEmail: 'alex.morgan@novademo.example',
    lastSyncedAt: '2 mins ago',
    hideBusyTimes: true,
  },
  {
    id: 'outlook',
    name: 'Outlook Calendar',
    description: 'Sync appointments with Microsoft 365 / Outlook and generate Microsoft Teams links.',
    connected: false,
    hideBusyTimes: true,
  },
  {
    id: 'icloud',
    name: 'iCloud Calendar',
    description: 'Sync Apple iCloud events into RakanSales to prevent double bookings.',
    connected: false,
    hideBusyTimes: true,
  },
];

const INITIAL_MEETING_TOOLS: MeetingToolItem[] = [
  {
    id: 'google_meet',
    name: 'Google Meet',
    description: 'Automatically create a unique Google Meet link for every online appointment.',
    connected: true,
    isDefault: true,
    requiresCalendarId: 'google',
  },
  {
    id: 'ms_teams',
    name: 'Microsoft Teams',
    description: 'Generate Microsoft Teams meeting links when Outlook Calendar is connected.',
    connected: false,
    isDefault: false,
    requiresCalendarId: 'outlook',
  },
  {
    id: 'zoom',
    name: 'Zoom',
    description: 'Connect your Zoom account to auto-create Zoom meeting rooms for customer bookings.',
    connected: false,
    isDefault: false,
  },
];

const INITIAL_TRACKED_CALENDARS: TrackedTeamCalendar[] = [
  { staffId: 'st-alex', color: 'primary', visible: true },
  { staffId: 'st-aina', color: 'blue', visible: true },
  { staffId: 'st-hafiz', color: 'indigo', visible: true },
  { staffId: 'st-jason', color: 'pink', visible: false },
];

const STORAGE_KEY = 'rakansales_appointments_v3';

export const useAppointmentsStore = defineStore('appointments', () => {
  const staff = ref<StaffMember[]>(structuredClone(INITIAL_STAFF));
  const teams = ref<StaffTeam[]>(structuredClone(INITIAL_TEAMS));
  const appointmentTypes = ref<AppointmentType[]>(structuredClone(INITIAL_APPOINTMENT_TYPES));
  const appointments = ref<CalendarAppointment[]>(structuredClone(INITIAL_APPOINTMENTS));
  const generalSettings = ref<GeneralAppointmentSettings>(structuredClone(INITIAL_GENERAL_SETTINGS));
  const calendarIntegrations = ref<CalendarIntegrationItem[]>(structuredClone(INITIAL_CALENDAR_INTEGRATIONS));
  const meetingTools = ref<MeetingToolItem[]>(structuredClone(INITIAL_MEETING_TOOLS));
  const trackedCalendars = ref<TrackedTeamCalendar[]>(structuredClone(INITIAL_TRACKED_CALENDARS));
  const showHolidaysOnCalendar = ref<boolean>(true);

  // Hydrate from localStorage
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.appointmentTypes)) appointmentTypes.value = parsed.appointmentTypes;
      if (Array.isArray(parsed.appointments)) appointments.value = parsed.appointments;
      if (parsed.generalSettings) generalSettings.value = { ...INITIAL_GENERAL_SETTINGS, ...parsed.generalSettings };
      if (Array.isArray(parsed.calendarIntegrations)) calendarIntegrations.value = parsed.calendarIntegrations;
      if (Array.isArray(parsed.meetingTools)) meetingTools.value = parsed.meetingTools;
      if (Array.isArray(parsed.trackedCalendars)) trackedCalendars.value = parsed.trackedCalendars;
      if (typeof parsed.showHolidaysOnCalendar === 'boolean') showHolidaysOnCalendar.value = parsed.showHolidaysOnCalendar;
    }
  } catch {
    // Fallback to defaults
  }

  function persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          appointmentTypes: appointmentTypes.value,
          appointments: appointments.value,
          generalSettings: generalSettings.value,
          calendarIntegrations: calendarIntegrations.value,
          meetingTools: meetingTools.value,
          trackedCalendars: trackedCalendars.value,
          showHolidaysOnCalendar: showHolidaysOnCalendar.value,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }

  watch(
    [
      appointmentTypes,
      appointments,
      generalSettings,
      calendarIntegrations,
      meetingTools,
      trackedCalendars,
      showHolidaysOnCalendar,
    ],
    persist,
    { deep: true }
  );

  // Derived getters
  const activeHolidays = computed<PublicHoliday[]>(() => {
    if (generalSettings.value.holidaySource === 'csv') {
      return generalSettings.value.customHolidays;
    }
    return SYSTEM_HOLIDAYS[generalSettings.value.holidayCountry]?.holidays ?? [];
  });

  const staffWithoutMeetingIntegration = computed(() =>
    staff.value.filter((s) => !s.hasMeetingIntegration)
  );

  const defaultMeetingTool = computed(() =>
    meetingTools.value.find((m) => m.isDefault && m.connected) ??
    meetingTools.value.find((m) => m.connected) ??
    null
  );

  function getStaffById(id?: string | null) {
    if (!id) return undefined;
    return staff.value.find((s) => s.id === id);
  }

  function getTeamById(id?: string | null) {
    if (!id) return undefined;
    return teams.value.find((t) => t.id === id);
  }

  function getAppointmentTypeById(id?: string | null) {
    if (!id) return undefined;
    return appointmentTypes.value.find((t) => t.id === id);
  }

  function getBookingUrl(slug: string) {
    return `https://demo.rakansales.com/book/${slug}`;
  }

  // Appointment Type CRUD
  function createAppointmentType(payload: Omit<AppointmentType, 'id' | 'bookingsThisMonth'>) {
    const created: AppointmentType = {
      ...payload,
      id: `at-${Date.now()}`,
      bookingsThisMonth: 0,
    };
    appointmentTypes.value.unshift(created);
    return created;
  }

  function updateAppointmentType(id: string, updates: Partial<AppointmentType>) {
    const idx = appointmentTypes.value.findIndex((t) => t.id === id);
    if (idx !== -1) {
      appointmentTypes.value[idx] = { ...appointmentTypes.value[idx], ...updates };
    }
  }

  function duplicateAppointmentType(id: string) {
    const src = appointmentTypes.value.find((t) => t.id === id);
    if (!src) return null;
    const copy: AppointmentType = {
      ...JSON.parse(JSON.stringify(src)),
      id: `at-${Date.now()}`,
      title: `${src.title.slice(0, 23)} (Copy)`,
      bookingSlug: `${src.bookingSlug}-copy`,
      bookingsThisMonth: 0,
    };
    appointmentTypes.value.unshift(copy);
    return copy;
  }

  function deleteAppointmentType(id: string) {
    appointmentTypes.value = appointmentTypes.value.filter((t) => t.id !== id);
  }

  // Appointment CRUD
  function createAppointment(payload: Omit<CalendarAppointment, 'id'>) {
    const created: CalendarAppointment = {
      ...payload,
      id: `apt-${Date.now()}`,
    };
    appointments.value.push(created);
    return created;
  }

  function updateAppointment(id: string, updates: Partial<CalendarAppointment>) {
    const idx = appointments.value.findIndex((a) => a.id === id);
    if (idx !== -1) {
      appointments.value[idx] = { ...appointments.value[idx], ...updates };
    }
  }

  function deleteAppointment(id: string) {
    appointments.value = appointments.value.filter((a) => a.id !== id);
  }

  // Integrations
  function toggleCalendarIntegration(id: CalendarIntegrationItem['id']) {
    const item = calendarIntegrations.value.find((c) => c.id === id);
    if (!item) return;
    item.connected = !item.connected;
    if (item.connected) {
      item.accountEmail = item.id === 'google'
        ? 'alex.morgan@novademo.example'
        : item.id === 'outlook'
          ? 'alex.morgan@novademo.onmicrosoft.com'
          : 'alex.morgan@icloud.example';
      item.lastSyncedAt = 'Just now';
    } else {
      item.accountEmail = undefined;
      item.lastSyncedAt = undefined;
    }

    // Keep linked meeting tools in sync
    meetingTools.value.forEach((tool) => {
      if (tool.requiresCalendarId === id) {
        tool.connected = item.connected;
        if (!item.connected && tool.isDefault) {
          tool.isDefault = false;
        }
      }
    });
  }

  function toggleMeetingTool(id: MeetingToolItem['id']) {
    const tool = meetingTools.value.find((t) => t.id === id);
    if (!tool) return;
    if (tool.requiresCalendarId) {
      const cal = calendarIntegrations.value.find((c) => c.id === tool.requiresCalendarId);
      if (!cal?.connected) return;
    }
    tool.connected = !tool.connected;
    if (!tool.connected && tool.isDefault) {
      tool.isDefault = false;
    }
  }

  function setDefaultMeetingTool(id: MeetingToolItem['id']) {
    meetingTools.value.forEach((t) => {
      t.isDefault = t.id === id && t.connected;
    });
  }

  // Tracked team calendars
  function toggleTrackedCalendar(staffId: string) {
    const item = trackedCalendars.value.find((c) => c.staffId === staffId);
    if (item) item.visible = !item.visible;
  }

  function addTrackedCalendar(staffId: string, color: AppointmentColorKey) {
    if (trackedCalendars.value.some((c) => c.staffId === staffId)) return;
    trackedCalendars.value.push({ staffId, color, visible: true });
  }

  function removeTrackedCalendar(staffId: string) {
    const target = staff.value.find((s) => s.id === staffId);
    if (target?.isCurrentUser) return;
    trackedCalendars.value = trackedCalendars.value.filter((c) => c.staffId !== staffId);
  }

  function updateTrackedCalendarColor(staffId: string, color: AppointmentColorKey) {
    const item = trackedCalendars.value.find((c) => c.staffId === staffId);
    if (item) item.color = color;
  }

  function resetDemoData() {
    localStorage.removeItem(STORAGE_KEY);
    appointmentTypes.value = structuredClone(INITIAL_APPOINTMENT_TYPES);
    appointments.value = structuredClone(INITIAL_APPOINTMENTS);
    generalSettings.value = structuredClone(INITIAL_GENERAL_SETTINGS);
    calendarIntegrations.value = structuredClone(INITIAL_CALENDAR_INTEGRATIONS);
    meetingTools.value = structuredClone(INITIAL_MEETING_TOOLS);
    trackedCalendars.value = structuredClone(INITIAL_TRACKED_CALENDARS);
    showHolidaysOnCalendar.value = true;
  }

  return {
    staff,
    teams,
    appointmentTypes,
    appointments,
    generalSettings,
    calendarIntegrations,
    meetingTools,
    trackedCalendars,
    showHolidaysOnCalendar,
    activeHolidays,
    staffWithoutMeetingIntegration,
    defaultMeetingTool,
    getStaffById,
    getTeamById,
    getAppointmentTypeById,
    getBookingUrl,
    createAppointmentType,
    updateAppointmentType,
    duplicateAppointmentType,
    deleteAppointmentType,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    toggleCalendarIntegration,
    toggleMeetingTool,
    setDefaultMeetingTool,
    toggleTrackedCalendar,
    addTrackedCalendar,
    removeTrackedCalendar,
    updateTrackedCalendarColor,
    resetDemoData,
  };
});
