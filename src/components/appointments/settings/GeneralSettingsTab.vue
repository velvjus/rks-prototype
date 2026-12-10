<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  CalendarRange,
  Bell,
  CalendarOff,
  Mail,
  MessageSquare,
  Plus,
  Trash2,
  Info,
  Download,
  Upload,
  FileSpreadsheet,
  Pencil,
  Check,
} from 'lucide-vue-next';
import {
  useAppointmentsStore,
  SYSTEM_HOLIDAYS,
  type HolidayCountryCode,
  type ReminderRule,
  type PublicHoliday,
} from '@/stores/appointments';

const emit = defineEmits<{
  notify: [payload: { message: string; type?: 'success' | 'info' | 'warning' }];
}>();

const store = useAppointmentsStore();

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

type SectionId = 'booking' | 'notifications' | 'holidays';
const expandedSection = ref<SectionId | null>(null);

// Section drafts so Cancel cleanly discards unsaved changes
const bookingDraft = ref({
  bookingWindowDays: store.generalSettings.bookingWindowDays,
  minimumNoticeHours: store.generalSettings.minimumNoticeHours,
});

const notificationsDraft = ref({
  sendEmailNotifications: store.generalSettings.sendEmailNotifications,
  reminders: cloneData(store.generalSettings.reminders) as ReminderRule[],
  skipPastReminders: store.generalSettings.skipPastReminders,
});

const holidaysDraft = ref({
  autoBlockHolidays: store.generalSettings.autoBlockHolidays,
  holidaySource: store.generalSettings.holidaySource as 'system' | 'csv',
  holidayCountry: store.generalSettings.holidayCountry as HolidayCountryCode,
  customHolidays: cloneData(store.generalSettings.customHolidays) as PublicHoliday[],
  customCsvFileName: store.generalSettings.customCsvFileName as string | null,
});

const fileInputRef = ref<HTMLInputElement | null>(null);
const csvError = ref('');
const countryCodes: HolidayCountryCode[] = ['MY', 'SG', 'ID', 'PH'];

// Open / Close helpers
function openSection(section: SectionId) {
  if (expandedSection.value === section) {
    expandedSection.value = null;
    return;
  }
  csvError.value = '';
  if (section === 'booking') {
    bookingDraft.value = {
      bookingWindowDays: store.generalSettings.bookingWindowDays,
      minimumNoticeHours: store.generalSettings.minimumNoticeHours,
    };
  } else if (section === 'notifications') {
    notificationsDraft.value = {
      sendEmailNotifications: store.generalSettings.sendEmailNotifications,
      reminders: cloneData(store.generalSettings.reminders),
      skipPastReminders: store.generalSettings.skipPastReminders,
    };
  } else if (section === 'holidays') {
    holidaysDraft.value = {
      autoBlockHolidays: store.generalSettings.autoBlockHolidays,
      holidaySource: store.generalSettings.holidaySource,
      holidayCountry: store.generalSettings.holidayCountry,
      customHolidays: cloneData(store.generalSettings.customHolidays),
      customCsvFileName: store.generalSettings.customCsvFileName,
    };
  }
  expandedSection.value = section;
}

function cancelEdit() {
  expandedSection.value = null;
  csvError.value = '';
}

function saveBooking() {
  store.generalSettings.bookingWindowDays = Math.max(1, Number(bookingDraft.value.bookingWindowDays) || 1);
  store.generalSettings.minimumNoticeHours = Math.max(0, Number(bookingDraft.value.minimumNoticeHours) || 0);
  expandedSection.value = null;
  emit('notify', { message: 'Booking rules updated', type: 'success' });
}

function saveNotifications() {
  store.generalSettings.sendEmailNotifications = notificationsDraft.value.sendEmailNotifications;
  store.generalSettings.reminders = cloneData(notificationsDraft.value.reminders);
  store.generalSettings.skipPastReminders = notificationsDraft.value.skipPastReminders;
  expandedSection.value = null;
  emit('notify', { message: 'Notification & reminder settings updated', type: 'success' });
}

function saveHolidays() {
  store.generalSettings.autoBlockHolidays = holidaysDraft.value.autoBlockHolidays;
  store.generalSettings.holidaySource = holidaysDraft.value.holidaySource;
  store.generalSettings.holidayCountry = holidaysDraft.value.holidayCountry;
  store.generalSettings.customHolidays = cloneData(holidaysDraft.value.customHolidays);
  store.generalSettings.customCsvFileName = holidaysDraft.value.customCsvFileName;
  expandedSection.value = null;
  emit('notify', { message: 'Public holiday settings updated', type: 'success' });
}

// Live read-only summaries (from committed store state)
const bookingSummary = computed(() => {
  const days = store.generalSettings.bookingWindowDays;
  const hrs = store.generalSettings.minimumNoticeHours;
  const noticeStr = hrs === 0 ? 'No minimum notice' : `Minimum ${hrs} ${hrs === 1 ? 'hour' : 'hours'} notice`;
  return `Up to ${days} ${days === 1 ? 'day' : 'days'} ahead · ${noticeStr}`;
});

function formatShortUnit(unit: ReminderRule['unit']): string {
  if (unit === 'minutes') return 'm';
  if (unit === 'hours') return 'h';
  return 'd';
}

function formatChannels(channels: ReminderRule['channels']): string {
  const labels: string[] = [];
  if (channels.includes('email')) labels.push('Email');
  if (channels.includes('whatsapp')) labels.push('WhatsApp');
  return labels.join(' & ');
}

const notificationsSummary = computed(() => {
  const emailPart = store.generalSettings.sendEmailNotifications
    ? 'Email confirmations on'
    : 'Email confirmations off';
  const activeReminders = store.generalSettings.reminders.filter((r) => r.enabled);
  if (activeReminders.length === 0) {
    return `${emailPart} · No active reminders`;
  }
  const detail = activeReminders
    .map((r) => `${r.value}${formatShortUnit(r.unit)} ${formatChannels(r.channels)}`)
    .join(', ');
  return `${emailPart} · ${activeReminders.length} ${activeReminders.length === 1 ? 'reminder' : 'reminders'} (${detail})`;
});

const holidaysSummary = computed(() => {
  const blockPart = store.generalSettings.autoBlockHolidays
    ? 'Auto-blocked for all staff'
    : 'Auto-block off';
  if (store.generalSettings.holidaySource === 'csv') {
    const count = store.generalSettings.customHolidays.length;
    return `Custom CSV (${count} ${count === 1 ? 'date' : 'dates'}) · ${blockPart}`;
  }
  const meta = SYSTEM_HOLIDAYS[store.generalSettings.holidayCountry];
  return `${meta.flag} ${meta.label} (${meta.holidays.length} dates) · ${blockPart}`;
});

const draftSystemHolidayMeta = computed(() => SYSTEM_HOLIDAYS[holidaysDraft.value.holidayCountry]);

// Reminder draft handlers
function addReminder() {
  notificationsDraft.value.reminders.push({
    id: `rem-${Date.now()}`,
    enabled: true,
    value: 30,
    unit: 'minutes',
    channels: ['email'],
  });
}

function removeReminder(id: string) {
  notificationsDraft.value.reminders = notificationsDraft.value.reminders.filter((r) => r.id !== id);
}

function toggleReminderChannel(rule: ReminderRule, channel: 'email' | 'whatsapp') {
  if (rule.channels.includes(channel)) {
    if (rule.channels.length === 1) return;
    rule.channels = rule.channels.filter((c) => c !== channel);
  } else {
    rule.channels.push(channel);
  }
}

// CSV helpers
function downloadCsvTemplate() {
  const csvContent = [
    'date,holiday_name',
    '2026-01-01,New Year Day',
    '2026-02-17,Chinese New Year Day 1',
    '2026-05-01,Labour Day',
    '2026-08-31,National Day',
    '2026-12-25,Christmas Day',
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'rakansales-public-holidays-template.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  emit('notify', { message: 'Downloaded public holidays CSV template', type: 'info' });
}

function parseCsvText(raw: string): PublicHoliday[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed: PublicHoliday[] = [];
  for (const line of lines) {
    const [rawDate, ...nameParts] = line.split(',');
    const date = (rawDate ?? '').trim();
    const name = nameParts.join(',').trim().replace(/^"|"$/g, '');
    if (/^\d{4}-\d{2}-\d{2}$/.test(date) && name) {
      parsed.push({ date, name });
    }
  }
  return parsed;
}

function handleCsvUpload(event: Event) {
  csvError.value = '';
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const content = typeof reader.result === 'string' ? reader.result : '';
    const holidays = parseCsvText(content);
    if (holidays.length === 0) {
      csvError.value = 'No valid rows found. Use YYYY-MM-DD,Holiday Name';
      return;
    }
    holidaysDraft.value.customHolidays = holidays;
    holidaysDraft.value.customCsvFileName = file.name;
  };
  reader.readAsText(file);
  input.value = '';
}

function loadSampleCsv() {
  csvError.value = '';
  holidaysDraft.value.customHolidays = [
    { date: '2026-01-01', name: 'New Year Company Shutdown' },
    { date: '2026-02-17', name: 'Lunar New Year Break (Day 1)' },
    { date: '2026-02-18', name: 'Lunar New Year Break (Day 2)' },
    { date: '2026-07-15', name: 'RakanSales Annual Summit' },
    { date: '2026-12-24', name: 'Year-End Half Day Closure' },
    { date: '2026-12-25', name: 'Christmas Day' },
  ];
  holidaysDraft.value.customCsvFileName = 'company-holidays-2026.csv';
}

function clearCustomCsv() {
  holidaysDraft.value.customHolidays = [];
  holidaysDraft.value.customCsvFileName = null;
  csvError.value = '';
}
</script>

<template>
  <div class="space-y-3">
    <!-- 1. BOOKING RULES -->
    <section
      class="bg-card border rounded-xl shadow-soft transition-colors"
      :class="expandedSection === 'booking' ? 'border-primary/40' : 'border-border'"
    >
      <!-- Collapsed / Header Summary Row -->
      <div
        class="px-5 py-4 flex items-center justify-between gap-4"
        :class="expandedSection !== 'booking' && 'cursor-pointer hover:bg-muted/25 rounded-xl transition-colors'"
        @click="expandedSection !== 'booking' && openSection('booking')"
      >
        <div class="flex items-center gap-3.5 min-w-0">
          <div class="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <CalendarRange class="w-4 h-4" />
          </div>
          <div class="min-w-0">
            <h2 class="text-sm font-semibold text-foreground">Booking Rules</h2>
            <p class="text-xs text-muted-foreground truncate mt-0.5">
              {{ bookingSummary }}
            </p>
          </div>
        </div>

        <button
          v-if="expandedSection !== 'booking'"
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-card border border-border text-foreground hover:border-primary/40 hover:text-primary transition-colors shrink-0 cursor-pointer"
          @click.stop="openSection('booking')"
        >
          <Pencil class="w-3 h-3" />
          <span>Edit</span>
        </button>
      </div>

      <!-- Expanded Edit Panel -->
      <div v-if="expandedSection === 'booking'" class="border-t border-border">
        <div class="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-foreground">Booking Window (days)</label>
            <input
              v-model.number="bookingDraft.bookingWindowDays"
              type="number"
              min="1"
              max="365"
              class="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div class="space-y-1.5">
            <label class="text-xs font-medium text-foreground">Minimum Notice (hours)</label>
            <input
              v-model.number="bookingDraft.minimumNoticeHours"
              type="number"
              min="0"
              max="168"
              class="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <div class="px-5 py-3 bg-muted/25 border-t border-border rounded-b-xl flex items-center justify-end gap-2">
          <button
            type="button"
            class="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
            @click="cancelEdit"
          >
            Cancel
          </button>
          <button
            type="button"
            class="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
            @click="saveBooking"
          >
            Save
          </button>
        </div>
      </div>
    </section>

    <!-- 2. NOTIFICATIONS & REMINDERS -->
    <section
      class="bg-card border rounded-xl shadow-soft transition-colors"
      :class="expandedSection === 'notifications' ? 'border-primary/40' : 'border-border'"
    >
      <!-- Collapsed / Header Summary Row -->
      <div
        class="px-5 py-4 flex items-center justify-between gap-4"
        :class="expandedSection !== 'notifications' && 'cursor-pointer hover:bg-muted/25 rounded-xl transition-colors'"
        @click="expandedSection !== 'notifications' && openSection('notifications')"
      >
        <div class="flex items-center gap-3.5 min-w-0">
          <div class="w-9 h-9 rounded-lg bg-accent-blue/10 text-accent-blue flex items-center justify-center shrink-0">
            <Bell class="w-4 h-4" />
          </div>
          <div class="min-w-0">
            <h2 class="text-sm font-semibold text-foreground">Notifications & Reminders</h2>
            <p class="text-xs text-muted-foreground truncate mt-0.5">
              {{ notificationsSummary }}
            </p>
          </div>
        </div>

        <button
          v-if="expandedSection !== 'notifications'"
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-card border border-border text-foreground hover:border-primary/40 hover:text-primary transition-colors shrink-0 cursor-pointer"
          @click.stop="openSection('notifications')"
        >
          <Pencil class="w-3 h-3" />
          <span>Edit</span>
        </button>
      </div>

      <!-- Expanded Edit Panel -->
      <div v-if="expandedSection === 'notifications'" class="border-t border-border">
        <div class="px-5 py-4 space-y-4">
          <!-- Send email notifications -->
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-xs font-semibold text-foreground">Send email notifications</p>
              <p class="text-[11px] text-muted-foreground">Confirmations, reschedules, and cancellations</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="notificationsDraft.sendEmailNotifications"
              class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer"
              :class="notificationsDraft.sendEmailNotifications ? 'bg-primary' : 'bg-muted-foreground/30'"
              @click="notificationsDraft.sendEmailNotifications = !notificationsDraft.sendEmailNotifications"
            >
              <span
                class="inline-block h-3.5 w-3.5 transform rounded-full bg-card shadow-soft transition-transform"
                :class="notificationsDraft.sendEmailNotifications ? 'translate-x-4.5' : 'translate-x-1'"
              />
            </button>
          </div>

          <!-- Reminder Rows -->
          <div class="space-y-2 pt-2 border-t border-border/60">
            <div class="flex items-center justify-between">
              <p class="text-xs font-semibold text-foreground">Reminders</p>
              <button
                type="button"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-card border border-border text-foreground hover:border-primary/40 hover:text-primary transition-colors cursor-pointer"
                @click="addReminder"
              >
                <Plus class="w-3.5 h-3.5" />
                <span>Add reminder</span>
              </button>
            </div>

            <div
              v-for="rule in notificationsDraft.reminders"
              :key="rule.id"
              class="p-2.5 rounded-lg border border-border bg-background/60 flex flex-wrap items-center justify-between gap-2.5"
            >
              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  :aria-checked="rule.enabled"
                  class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                  :class="rule.enabled ? 'bg-primary' : 'bg-muted-foreground/30'"
                  @click="rule.enabled = !rule.enabled"
                >
                  <span
                    class="inline-block h-3.5 w-3.5 transform rounded-full bg-card shadow-soft transition-transform"
                    :class="rule.enabled ? 'translate-x-4.5' : 'translate-x-1'"
                  />
                </button>

                <input
                  v-model.number="rule.value"
                  type="number"
                  min="1"
                  max="365"
                  class="w-16 px-2 py-1 text-xs bg-card border border-input rounded-md text-foreground text-center focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <select
                  v-model="rule.unit"
                  class="px-2 py-1 text-xs bg-card border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="minutes">minutes</option>
                  <option value="hours">hours</option>
                  <option value="days">days</option>
                </select>
                <span class="text-xs text-muted-foreground">before</span>
              </div>

              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer"
                  :class="
                    rule.channels.includes('email')
                      ? 'bg-primary/10 text-primary border-primary/30'
                      : 'bg-card text-muted-foreground border-border hover:text-foreground'
                  "
                  @click="toggleReminderChannel(rule, 'email')"
                >
                  <Mail class="w-3 h-3" />
                  <span>Email</span>
                </button>

                <button
                  type="button"
                  class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer"
                  :class="
                    rule.channels.includes('whatsapp')
                      ? 'bg-success/10 text-success border-success/30'
                      : 'bg-card text-muted-foreground border-border hover:text-foreground'
                  "
                  @click="toggleReminderChannel(rule, 'whatsapp')"
                >
                  <MessageSquare class="w-3 h-3" />
                  <span>WhatsApp</span>
                </button>

                <button
                  type="button"
                  title="Remove reminder"
                  class="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                  @click="removeReminder(rule.id)"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <!-- Skip past reminders -->
          <div class="flex items-center justify-between gap-3 pt-2 border-t border-border/60">
            <p class="text-xs font-medium text-foreground">Skip reminders that would fire in the past</p>
            <button
              type="button"
              role="switch"
              :aria-checked="notificationsDraft.skipPastReminders"
              class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer"
              :class="notificationsDraft.skipPastReminders ? 'bg-primary' : 'bg-muted-foreground/30'"
              @click="notificationsDraft.skipPastReminders = !notificationsDraft.skipPastReminders"
            >
              <span
                class="inline-block h-3.5 w-3.5 transform rounded-full bg-card shadow-soft transition-transform"
                :class="notificationsDraft.skipPastReminders ? 'translate-x-4.5' : 'translate-x-1'"
              />
            </button>
          </div>

          <!-- Concise 1-line staff note -->
          <p class="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <Info class="w-3.5 h-3.5 text-info shrink-0" />
            <span>Assigned staff always receive a fixed 15-minute in-app reminder.</span>
          </p>
        </div>

        <div class="px-5 py-3 bg-muted/25 border-t border-border rounded-b-xl flex items-center justify-end gap-2">
          <button
            type="button"
            class="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
            @click="cancelEdit"
          >
            Cancel
          </button>
          <button
            type="button"
            class="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
            @click="saveNotifications"
          >
            Save
          </button>
        </div>
      </div>
    </section>

    <!-- 3. PUBLIC HOLIDAYS -->
    <section
      class="bg-card border rounded-xl shadow-soft transition-colors"
      :class="expandedSection === 'holidays' ? 'border-primary/40' : 'border-border'"
    >
      <!-- Collapsed / Header Summary Row -->
      <div
        class="px-5 py-4 flex items-center justify-between gap-4"
        :class="expandedSection !== 'holidays' && 'cursor-pointer hover:bg-muted/25 rounded-xl transition-colors'"
        @click="expandedSection !== 'holidays' && openSection('holidays')"
      >
        <div class="flex items-center gap-3.5 min-w-0">
          <div class="w-9 h-9 rounded-lg bg-accent-amber/10 text-accent-amber flex items-center justify-center shrink-0">
            <CalendarOff class="w-4 h-4" />
          </div>
          <div class="min-w-0">
            <h2 class="text-sm font-semibold text-foreground">Public Holidays</h2>
            <p class="text-xs text-muted-foreground truncate mt-0.5">
              {{ holidaysSummary }}
            </p>
          </div>
        </div>

        <button
          v-if="expandedSection !== 'holidays'"
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-card border border-border text-foreground hover:border-primary/40 hover:text-primary transition-colors shrink-0 cursor-pointer"
          @click.stop="openSection('holidays')"
        >
          <Pencil class="w-3 h-3" />
          <span>Edit</span>
        </button>
      </div>

      <!-- Expanded Edit Panel -->
      <div v-if="expandedSection === 'holidays'" class="border-t border-border">
        <div class="px-5 py-4 space-y-4">
          <!-- Auto-block toggle -->
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-xs font-semibold text-foreground">Auto-block dates for all staff</p>
              <p class="text-[11px] text-muted-foreground">Applied workspace-wide on calendars and booking pages</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="holidaysDraft.autoBlockHolidays"
              class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer"
              :class="holidaysDraft.autoBlockHolidays ? 'bg-primary' : 'bg-muted-foreground/30'"
              @click="holidaysDraft.autoBlockHolidays = !holidaysDraft.autoBlockHolidays"
            >
              <span
                class="inline-block h-3.5 w-3.5 transform rounded-full bg-card shadow-soft transition-transform"
                :class="holidaysDraft.autoBlockHolidays ? 'translate-x-4.5' : 'translate-x-1'"
              />
            </button>
          </div>

          <!-- Source Selector -->
          <div class="grid grid-cols-2 gap-2.5 pt-2 border-t border-border/60">
            <button
              type="button"
              class="px-3 py-2.5 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer"
              :class="
                holidaysDraft.holidaySource === 'system'
                  ? 'border-primary bg-primary/5 text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              "
              @click="holidaysDraft.holidaySource = 'system'"
            >
              <span class="text-xs font-semibold">System Default</span>
              <span
                class="w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                :class="
                  holidaysDraft.holidaySource === 'system'
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border'
                "
              >
                <Check v-if="holidaysDraft.holidaySource === 'system'" class="w-2.5 h-2.5" />
              </span>
            </button>

            <button
              type="button"
              class="px-3 py-2.5 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer"
              :class="
                holidaysDraft.holidaySource === 'csv'
                  ? 'border-primary bg-primary/5 text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              "
              @click="holidaysDraft.holidaySource = 'csv'"
            >
              <span class="text-xs font-semibold">Custom CSV</span>
              <span
                class="w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                :class="
                  holidaysDraft.holidaySource === 'csv'
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border'
                "
              >
                <Check v-if="holidaysDraft.holidaySource === 'csv'" class="w-2.5 h-2.5" />
              </span>
            </button>
          </div>

          <!-- System Default -->
          <div v-if="holidaysDraft.holidaySource === 'system'" class="space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <select
                v-model="holidaysDraft.holidayCountry"
                class="px-3 py-1.5 text-xs bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option v-for="code in countryCodes" :key="code" :value="code">
                  {{ SYSTEM_HOLIDAYS[code].flag }} {{ SYSTEM_HOLIDAYS[code].label }}
                </option>
              </select>
              <span class="text-[11px] font-medium text-muted-foreground">
                {{ draftSystemHolidayMeta.holidays.length }} dates in 2026
              </span>
            </div>

            <div class="max-h-44 overflow-y-auto rounded-lg border border-border bg-background divide-y divide-border/60">
              <div
                v-for="(h, idx) in draftSystemHolidayMeta.holidays"
                :key="`${h.date}-${idx}`"
                class="px-3 py-1.5 flex items-center justify-between gap-3 text-xs"
              >
                <span class="text-foreground">{{ h.name }}</span>
                <span class="text-[11px] text-muted-foreground shrink-0">{{ h.date }}</span>
              </div>
            </div>
          </div>

          <!-- Custom CSV -->
          <div v-else class="space-y-2.5">
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-card border border-border text-foreground hover:bg-muted transition-colors cursor-pointer"
                @click="downloadCsvTemplate"
              >
                <Download class="w-3.5 h-3.5" />
                <span>Download template</span>
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15 transition-colors cursor-pointer"
                @click="loadSampleCsv"
              >
                <FileSpreadsheet class="w-3.5 h-3.5" />
                <span>Load sample CSV</span>
              </button>
            </div>

            <div
              class="border border-dashed border-border rounded-lg p-4 bg-muted/20 text-center hover:border-primary/40 transition-colors cursor-pointer"
              @click="fileInputRef?.click()"
            >
              <input
                ref="fileInputRef"
                type="file"
                accept=".csv,text/csv"
                class="hidden"
                @change="handleCsvUpload"
              />
              <Upload class="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <p class="text-xs font-medium text-foreground">Upload .csv (YYYY-MM-DD,Holiday Name)</p>
            </div>

            <p v-if="csvError" class="text-xs text-destructive">{{ csvError }}</p>

            <div v-if="holidaysDraft.customHolidays.length > 0" class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium text-foreground">
                  {{ holidaysDraft.customCsvFileName || 'Custom holidays' }}
                  <span class="text-muted-foreground">({{ holidaysDraft.customHolidays.length }})</span>
                </span>
                <button
                  type="button"
                  class="text-xs text-destructive hover:underline cursor-pointer"
                  @click="clearCustomCsv"
                >
                  Clear
                </button>
              </div>
              <div class="max-h-40 overflow-y-auto rounded-lg border border-border bg-background divide-y divide-border/60">
                <div
                  v-for="(h, idx) in holidaysDraft.customHolidays"
                  :key="`${h.date}-${idx}`"
                  class="px-3 py-1.5 flex items-center justify-between gap-3 text-xs"
                >
                  <span class="text-foreground">{{ h.name }}</span>
                  <span class="text-[11px] text-muted-foreground shrink-0">{{ h.date }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="px-5 py-3 bg-muted/25 border-t border-border rounded-b-xl flex items-center justify-end gap-2">
          <button
            type="button"
            class="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
            @click="cancelEdit"
          >
            Cancel
          </button>
          <button
            type="button"
            class="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
            @click="saveHolidays"
          >
            Save
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
