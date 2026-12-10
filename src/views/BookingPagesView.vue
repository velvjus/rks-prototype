<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import {
  useAppointmentsStore,
  APPOINTMENT_COLORS,
  type DayKey,
  type AppointmentType,
  type CalendarAppointment,
} from '@/stores/appointments';
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Globe,
  MapPin,
  MessageSquare,
  User,
  Video,
} from 'lucide-vue-next';

const route = useRoute();
const store = useAppointmentsStore();

// Booking flow step: 1 = Date & Time, 2 = Your Details, 3 = Confirmed
const step = ref<1 | 2 | 3>(1);

// Selected appointment type
const selectedTypeId = ref<string>(store.appointmentTypes[0]?.id ?? '');

const selectedType = computed<AppointmentType | undefined>(() => {
  return (
    store.appointmentTypes.find((t) => t.id === selectedTypeId.value) ??
    store.appointmentTypes[0]
  );
});

const typeColor = computed(() => {
  const key = selectedType.value?.color ?? 'primary';
  return APPOINTMENT_COLORS[key] ?? APPOINTMENT_COLORS.primary;
});

// Sync with ?type=<bookingSlug> query param
function syncTypeFromQuery() {
  const slugParam = typeof route.query.type === 'string' ? route.query.type.trim() : '';
  if (!slugParam) return;
  const match = store.appointmentTypes.find(
    (t) => t.bookingSlug === slugParam || t.id === slugParam
  );
  if (match) {
    selectedTypeId.value = match.id;
  }
}

watch(
  () => route.query.type,
  () => {
    syncTypeFromQuery();
  }
);

// Host & team display metadata
const assignedHost = computed(() => {
  const type = selectedType.value;
  if (!type) return store.staff[0];
  if (type.scope === 'individual' && type.staffId) {
    return store.getStaffById(type.staffId) ?? store.staff[0];
  }
  if (type.scope === 'team' && type.teamId) {
    const team = store.getTeamById(type.teamId);
    const firstMemberId = team?.memberIds[0];
    return store.getStaffById(firstMemberId) ?? store.staff[0];
  }
  return store.staff[0];
});

const hostDisplayName = computed(() => {
  const type = selectedType.value;
  if (!type) return 'RakanSales Team';
  if (type.scope === 'individual') {
    return assignedHost.value?.name ?? 'Alex Morgan';
  }
  if (type.scope === 'team') {
    const team = store.getTeamById(type.teamId);
    const teamName = team?.name ?? 'Sales Team';
    return type.roundRobinEnabled ? `${teamName} · Round-Robin` : teamName;
  }
  return 'RakanSales Team';
});

const hostInitials = computed(() => {
  const type = selectedType.value;
  if (!type) return 'RS';
  if (type.scope === 'individual') {
    return assignedHost.value?.initials ?? 'AM';
  }
  if (type.scope === 'team') {
    const team = store.getTeamById(type.teamId);
    if (team?.name) {
      return team.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
    }
    return 'ST';
  }
  return 'RS';
});

const meetingProviderLabel = computed(() => {
  if (!selectedType.value?.includesMeetingLink) return 'In-person';
  return store.defaultMeetingTool?.name ?? 'Google Meet';
});

// Copy booking link state
const copyLinkSuccess = ref(false);
const shareableBookingUrl = computed(() => {
  const slug = selectedType.value?.bookingSlug ?? 'product-discovery-demo';
  return store.getBookingUrl(slug);
});

async function copyBookingLink() {
  try {
    await navigator.clipboard.writeText(shareableBookingUrl.value);
  } catch {
    // Fallback ignored in restricted clipboard contexts
  }
  copyLinkSuccess.value = true;
  setTimeout(() => {
    copyLinkSuccess.value = false;
  }, 2000);
}

// Live Kuala Lumpur clock
const liveKlTime = ref('');
let clockTimer: ReturnType<typeof setInterval> | null = null;

function updateKlTime() {
  try {
    liveKlTime.value = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kuala_Lumpur',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    liveKlTime.value = '3:00 PM';
  }
}

// Date utilities (local calendar math using UTC noon to avoid DST / timezone shifts)
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_SHORT_UPPER = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const JS_DAY_TO_KEY: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y || 2026, (m || 12) - 1, d || 13, 12, 0, 0));
}

function toIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(iso: string, delta: number): string {
  const dt = parseIsoDate(iso);
  dt.setUTCDate(dt.getUTCDate() + delta);
  return toIsoDate(dt);
}

function formatLongDate(iso: string): string {
  const dt = parseIsoDate(iso);
  const weekday = DAY_FULL[dt.getUTCDay()];
  const dayNum = dt.getUTCDate();
  const month = MONTH_SHORT[dt.getUTCMonth()];
  const year = dt.getUTCFullYear();
  return `${weekday}, ${dayNum} ${month} ${year}`;
}

// Active holidays lookup map
const holidayByDate = computed(() => {
  const map = new Map<string, string>();
  if (!store.generalSettings.autoBlockHolidays) return map;
  for (const h of store.activeHolidays) {
    if (!map.has(h.date)) {
      map.set(h.date, h.name);
    }
  }
  return map;
});

// Week navigation state (default Sunday 2026-12-13 -> 13 – 19 Dec 2026)
const weekStartIso = ref<string>('2026-12-13');
const selectedDateIso = ref<string>('2026-12-14');

interface WeekDayCell {
  iso: string;
  dayKey: DayKey;
  dayName: string;
  dayNum: number;
  monthShort: string;
  available: boolean;
  holidayName: string | null;
  unavailableReason: string;
}

const weekDays = computed<WeekDayCell[]>(() => {
  const type = selectedType.value;
  const cells: WeekDayCell[] = [];
  for (let i = 0; i < 7; i++) {
    const iso = addDays(weekStartIso.value, i);
    const dt = parseIsoDate(iso);
    const jsDay = dt.getUTCDay();
    const dayKey = JS_DAY_TO_KEY[jsDay];
    const holidayName = holidayByDate.value.get(iso) ?? null;
    const dayAvail = type?.availability[dayKey];
    const hasOpenWindows = Boolean(dayAvail?.enabled && dayAvail.slots.length > 0);
    const available = hasOpenWindows && !holidayName;

    let unavailableReason = '';
    if (holidayName) {
      unavailableReason = `Public Holiday: ${holidayName}`;
    } else if (!hasOpenWindows) {
      unavailableReason = 'Unavailable';
    }

    cells.push({
      iso,
      dayKey,
      dayName: DAY_SHORT_UPPER[jsDay],
      dayNum: dt.getUTCDate(),
      monthShort: MONTH_SHORT[dt.getUTCMonth()],
      available,
      holidayName,
      unavailableReason,
    });
  }
  return cells;
});

const weekRangeLabel = computed(() => {
  const first = parseIsoDate(weekStartIso.value);
  const last = parseIsoDate(addDays(weekStartIso.value, 6));
  const fDay = first.getUTCDate();
  const lDay = last.getUTCDate();
  const fMonth = MONTH_SHORT[first.getUTCMonth()];
  const lMonth = MONTH_SHORT[last.getUTCMonth()];
  const fYear = first.getUTCFullYear();
  const lYear = last.getUTCFullYear();

  if (fYear !== lYear) {
    return `${fDay} ${fMonth} ${fYear} – ${lDay} ${lMonth} ${lYear}`;
  }
  if (fMonth !== lMonth) {
    return `${fDay} ${fMonth} – ${lDay} ${lMonth} ${lYear}`;
  }
  return `${fDay} – ${lDay} ${lMonth} ${lYear}`;
});

function selectFirstAvailableDayInWeek() {
  const firstAvailable = weekDays.value.find((d) => d.available);
  if (firstAvailable) {
    selectedDateIso.value = firstAvailable.iso;
  } else {
    selectedDateIso.value = '';
  }
}

function prevWeek() {
  weekStartIso.value = addDays(weekStartIso.value, -7);
  selectFirstAvailableDayInWeek();
}

function nextWeek() {
  weekStartIso.value = addDays(weekStartIso.value, 7);
  selectFirstAvailableDayInWeek();
}

function selectDay(cell: WeekDayCell) {
  if (!cell.available) return;
  selectedDateIso.value = cell.iso;
}

// Time slot generation
interface GeneratedSlot {
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  label: string; // 09:00 AM
  endLabel: string; // 09:30 AM
}

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function minutesToHhmm(total: number): string {
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function format12Hour(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':').map(Number);
  const h = hRaw || 0;
  const m = mRaw || 0;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

const availableTimeSlots = computed<GeneratedSlot[]>(() => {
  const type = selectedType.value;
  if (!type || !selectedDateIso.value) return [];
  const selectedCell = weekDays.value.find((d) => d.iso === selectedDateIso.value);
  if (!selectedCell || !selectedCell.available) return [];

  const dayAvail = type.availability[selectedCell.dayKey];
  if (!dayAvail?.enabled) return [];

  const duration = Math.max(15, type.durationMinutes || 30);
  const generated: GeneratedSlot[] = [];
  const seen = new Set<string>();

  for (const windowSlot of dayAvail.slots) {
    const startMin = timeToMinutes(windowSlot.start);
    const endMin = timeToMinutes(windowSlot.end);
    for (let cursor = startMin; cursor + duration <= endMin; cursor += duration) {
      const startTime = minutesToHhmm(cursor);
      const endTime = minutesToHhmm(cursor + duration);
      if (seen.has(startTime)) continue;
      seen.add(startTime);
      generated.push({
        startTime,
        endTime,
        label: format12Hour(startTime),
        endLabel: format12Hour(endTime),
      });
    }
  }

  return generated;
});

// Selected slot + Step 2 form state
const selectedSlot = ref<GeneratedSlot | null>(null);

const form = reactive({
  fullName: '',
  email: '',
  countryCode: '+60',
  phone: '',
  notes: '',
});

const formErrors = reactive({
  fullName: '',
  email: '',
  phone: '',
});

function pickTimeSlot(slot: GeneratedSlot) {
  selectedSlot.value = slot;
}

function proceedToDetails() {
  if (!selectedSlot.value) return;
  formErrors.fullName = '';
  formErrors.email = '';
  formErrors.phone = '';
  step.value = 2;
}

function goBackToDatePicker() {
  step.value = 1;
}

// Reset cleanly when switching Appointment Type
watch(selectedTypeId, () => {
  step.value = 1;
  selectedSlot.value = null;
  const currentStillValid = weekDays.value.some(
    (d) => d.iso === selectedDateIso.value && d.available
  );
  if (!currentStillValid) {
    selectFirstAvailableDayInWeek();
  }
});

// Confirmed booking snapshot for Step 3
interface ConfirmedBookingSnapshot {
  appointment: CalendarAppointment;
  typeTitle: string;
  typeColorKey: AppointmentType['color'];
  durationMinutes: number;
  hostName: string;
  hostRole: string;
  guestName: string;
  guestEmail: string;
  dateIso: string;
  startTime: string;
  endTime: string;
  startLabel: string;
  endLabel: string;
  includesMeetingLink: boolean;
  meetingLinkUrl: string;
  location: string;
}

const confirmedBooking = ref<ConfirmedBookingSnapshot | null>(null);
const copyMeetLinkSuccess = ref(false);

function generateMeetingUrl(slug: string): string {
  const code = Math.random().toString(36).slice(2, 6);
  const shortSlug = slug.replace(/[^a-z0-9]/g, '').slice(0, 8) || 'demo';
  const providerId = store.defaultMeetingTool?.id ?? 'google_meet';
  if (providerId === 'ms_teams') {
    return `https://teams.microsoft.com/l/meetup-join/rks-${shortSlug}-${code}`;
  }
  if (providerId === 'zoom') {
    return `https://zoom.us/j/${Math.floor(1000000000 + Math.random() * 9000000000)}`;
  }
  return `https://meet.google.com/rks-${shortSlug.slice(0, 4)}-${code}`;
}

function validateForm(): boolean {
  let valid = true;
  formErrors.fullName = '';
  formErrors.email = '';
  formErrors.phone = '';

  if (!form.fullName.trim()) {
    formErrors.fullName = 'Please enter your full name.';
    valid = false;
  }

  const emailVal = form.email.trim();
  if (!emailVal) {
    formErrors.email = 'Please enter your email address.';
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
    formErrors.email = 'Please enter a valid email address.';
    valid = false;
  }

  if (!form.phone.trim()) {
    formErrors.phone = 'Please enter your phone number.';
    valid = false;
  }

  return valid;
}

function confirmBooking() {
  formErrors.fullName = '';
  formErrors.email = '';
  formErrors.phone = '';
  const type = selectedType.value;
  const slot = selectedSlot.value;
  if (!type || !slot || !selectedDateIso.value) return;

  const guestName = form.fullName.trim() || 'Jordan Lee';
  const guestEmail = form.email.trim() || 'jordan@company.example';
  const guestPhone = form.phone.trim() || '12 345 6789';

  const host = assignedHost.value ?? store.staff[0];
  const includesLink = type.includesMeetingLink;
  const meetingUrl = includesLink ? generateMeetingUrl(type.bookingSlug) : '';
  const location = includesLink
    ? store.defaultMeetingTool?.name ?? 'Google Meet'
    : 'In-person · Demo Studio';

  const noteParts = [
    `Phone: ${form.countryCode} ${guestPhone}`,
    form.notes.trim(),
  ].filter(Boolean);

  const created = store.createAppointment({
    title: `${guestName} — ${type.title}`,
    date: selectedDateIso.value,
    startTime: slot.startTime,
    endTime: slot.endTime,
    durationMinutes: type.durationMinutes,
    status: 'confirmed',
    assigneeId: host?.id ?? 'st-alex',
    appointmentTypeId: type.id,
    toInvitees: [{ name: guestName, email: guestEmail }],
    ccInvitees: [],
    meetingLinkMode: includesLink ? 'auto' : 'none',
    meetingLinkUrl: meetingUrl,
    location,
    notes: noteParts.join('\n'),
    attachments: [],
  });

  store.updateAppointmentType(type.id, {
    bookingsThisMonth: (type.bookingsThisMonth || 0) + 1,
  });

  confirmedBooking.value = {
    appointment: created,
    typeTitle: type.title,
    typeColorKey: type.color,
    durationMinutes: type.durationMinutes,
    hostName: host?.name ?? 'Alex Morgan',
    hostRole: host?.role ?? 'Workspace Admin',
    guestName,
    guestEmail,
    dateIso: selectedDateIso.value,
    startTime: slot.startTime,
    endTime: slot.endTime,
    startLabel: slot.label,
    endLabel: slot.endLabel,
    includesMeetingLink: includesLink,
    meetingLinkUrl: meetingUrl,
    location,
  };

  step.value = 3;
}

async function copyMeetingLink() {
  if (!confirmedBooking.value?.meetingLinkUrl) return;
  try {
    await navigator.clipboard.writeText(confirmedBooking.value.meetingLinkUrl);
  } catch {
    // Ignore clipboard fallback
  }
  copyMeetLinkSuccess.value = true;
  setTimeout(() => {
    copyMeetLinkSuccess.value = false;
  }, 2000);
}

// Calendar export helpers (Google Calendar + .ics)
function toCompactDateTime(dateIso: string, hhmm: string): string {
  const datePart = dateIso.replace(/-/g, '');
  const timePart = hhmm.replace(':', '') + '00';
  return `${datePart}T${timePart}`;
}

const googleCalendarUrl = computed(() => {
  const b = confirmedBooking.value;
  if (!b) return '#';
  const start = toCompactDateTime(b.dateIso, b.startTime);
  const end = toCompactDateTime(b.dateIso, b.endTime);
  const details = [
    `Booked via RakanSales`,
    `Host: ${b.hostName}`,
    b.meetingLinkUrl ? `Meeting Link: ${b.meetingLinkUrl}` : `Location: ${b.location}`,
  ].join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${b.typeTitle} with ${b.hostName}`,
    dates: `${start}/${end}`,
    ctz: 'Asia/Kuala_Lumpur',
    details,
    location: b.meetingLinkUrl || b.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
});

function downloadIcsFile() {
  const b = confirmedBooking.value;
  if (!b) return;
  const start = toCompactDateTime(b.dateIso, b.startTime);
  const end = toCompactDateTime(b.dateIso, b.endTime);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const desc = [
    `Booked via RakanSales`,
    `Host: ${b.hostName}`,
    b.meetingLinkUrl ? `Meeting Link: ${b.meetingLinkUrl}` : `Location: ${b.location}`,
  ].join('\\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RakanSales//Public Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${b.appointment.id}@rakansales.example`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Kuala_Lumpur:${start}`,
    `DTEND;TZID=Asia/Kuala_Lumpur:${end}`,
    `SUMMARY:${b.typeTitle} with ${b.hostName}`,
    `DESCRIPTION:${desc}`,
    `LOCATION:${b.meetingLinkUrl || b.location}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rakansales-booking-${b.dateIso}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function resetBookingFlow() {
  step.value = 1;
  selectedSlot.value = null;
  confirmedBooking.value = null;
  form.fullName = '';
  form.email = '';
  form.phone = '';
  form.notes = '';
  formErrors.fullName = '';
  formErrors.email = '';
  formErrors.phone = '';
}

onMounted(() => {
  syncTypeFromQuery();
  const initialStillValid = weekDays.value.some(
    (d) => d.iso === selectedDateIso.value && d.available
  );
  if (!initialStillValid) {
    selectFirstAvailableDayInWeek();
  }
  updateKlTime();
  clockTimer = setInterval(updateKlTime, 30000);
});

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer);
});
</script>

<template>
  <div class="min-h-full flex flex-col bg-muted/30">
    <!-- Top Preview Bar -->
    <header
      class="bg-card border-b border-border px-5 py-2.5 flex items-center justify-between gap-3 flex-wrap shrink-0"
    >
      <div class="flex items-center gap-2.5 flex-wrap">
        <RouterLink
          to="/appointments/settings"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>Settings</span>
        </RouterLink>

        <span class="h-4 w-px bg-border" aria-hidden="true"></span>

        <span
          class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
          Public Booking Preview
        </span>

        <select
          v-model="selectedTypeId"
          aria-label="Select appointment type to preview"
          class="h-8 pl-2.5 pr-7 text-xs font-medium text-foreground bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer max-w-[240px] truncate"
        >
          <option
            v-for="aptType in store.appointmentTypes"
            :key="aptType.id"
            :value="aptType.id"
          >
            {{ aptType.title }} ({{ aptType.durationMinutes }}m)
          </option>
        </select>
      </div>

      <div class="flex items-center gap-2.5">
        <button
          type="button"
          @click="copyBookingLink"
          class="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-background hover:bg-muted text-xs font-medium text-foreground transition-colors cursor-pointer"
        >
          <Check v-if="copyLinkSuccess" class="w-3.5 h-3.5 text-success" />
          <Copy v-else class="w-3.5 h-3.5 text-muted-foreground" />
          <span>{{ copyLinkSuccess ? 'Copied!' : 'Copy Booking Link' }}</span>
        </button>

        <RouterLink
          to="/appointments/booking-simulation"
          class="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-secondary hover:bg-muted text-xs font-medium text-foreground transition-colors"
        >
          <MessageSquare class="w-3.5 h-3.5 text-primary" />
          <span>AI Chat Simulation</span>
          <ArrowRight class="w-3.5 h-3.5 text-muted-foreground" />
        </RouterLink>
      </div>
    </header>

    <!-- Centered Public Booking Card Canvas -->
    <main class="flex-1 overflow-y-auto px-4 py-6 sm:py-8">
      <div
        class="max-w-xl w-full mx-auto bg-card border border-border rounded-2xl shadow-soft overflow-hidden my-2 sm:my-4"
      >
        <!-- Shared Card Header (Steps 1 & 2) -->
        <div
          v-if="step !== 3 && selectedType"
          class="px-6 py-5 border-b border-border bg-card flex items-center gap-3.5"
        >
          <div
            class="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold border shrink-0"
            :class="[typeColor.bgSoft, typeColor.text, typeColor.border]"
          >
            {{ hostInitials }}
          </div>

          <div class="min-w-0 flex-1">
            <p class="text-[11px] font-medium text-muted-foreground leading-tight">
              Pick a time with:
            </p>
            <h1 class="text-sm font-semibold text-foreground truncate mt-0.5">
              {{ hostDisplayName }}
            </h1>
            <div class="flex items-center gap-2 flex-wrap mt-1">
              <span class="text-xs text-muted-foreground">RakanSales</span>
              <span class="text-muted-foreground/50">·</span>
              <span class="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                <span class="w-2 h-2 rounded-full shrink-0" :class="typeColor.dot"></span>
                <span class="truncate">{{ selectedType.title }}</span>
              </span>
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-muted text-muted-foreground"
              >
                <Clock class="w-3 h-3" />
                {{ selectedType.durationMinutes }} min
              </span>
            </div>
          </div>
        </div>

        <!-- STEP 1: Pick a Date & Time -->
        <div v-if="step === 1 && selectedType" class="p-6 space-y-6">
          <!-- Day Selection -->
          <section class="space-y-3">
            <h2 class="text-base font-bold text-foreground tracking-tight">
              What day works best for you?
            </h2>

            <div class="border border-border rounded-xl overflow-hidden bg-background/50">
              <!-- Week Navigation Header -->
              <div
                class="flex items-center justify-between px-3 py-2.5 border-b border-border bg-card/80"
              >
                <button
                  type="button"
                  @click="prevWeek"
                  aria-label="Previous week"
                  class="w-7 h-7 rounded-lg border border-border bg-background hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <ChevronLeft class="w-4 h-4" />
                </button>

                <span class="text-xs font-semibold text-foreground tracking-tight">
                  {{ weekRangeLabel }}
                </span>

                <button
                  type="button"
                  @click="nextWeek"
                  aria-label="Next week"
                  class="w-7 h-7 rounded-lg border border-border bg-background hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <ChevronRight class="w-4 h-4" />
                </button>
              </div>

              <!-- 7-Day Horizontal Strip -->
              <div class="grid grid-cols-7 gap-1 p-2">
                <button
                  v-for="day in weekDays"
                  :key="day.iso"
                  type="button"
                  :disabled="!day.available"
                  :title="day.available ? formatLongDate(day.iso) : day.unavailableReason"
                  @click="selectDay(day)"
                  class="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl transition-all text-center relative"
                  :class="[
                    !day.available
                      ? 'opacity-35 cursor-not-allowed text-muted-foreground'
                      : selectedDateIso === day.iso
                        ? 'bg-primary text-primary-foreground font-bold shadow-xs cursor-pointer'
                        : 'text-foreground hover:bg-muted cursor-pointer',
                  ]"
                >
                  <span
                    class="text-[10px] font-semibold uppercase tracking-wider"
                    :class="
                      selectedDateIso === day.iso
                        ? 'text-primary-foreground/85'
                        : 'text-muted-foreground'
                    "
                  >
                    {{ day.dayName }}
                  </span>
                  <span class="text-base font-bold leading-tight mt-0.5">
                    {{ day.dayNum }}
                  </span>
                  <span
                    class="text-[10px] font-medium mt-0.5"
                    :class="
                      selectedDateIso === day.iso
                        ? 'text-primary-foreground/80'
                        : 'text-muted-foreground'
                    "
                  >
                    {{ day.monthShort }}
                  </span>
                  <span
                    v-if="day.holidayName"
                    class="w-1.5 h-1.5 rounded-full bg-warning mt-1"
                    :aria-label="day.unavailableReason"
                  ></span>
                </button>
              </div>
            </div>
          </section>

          <!-- Time Slot Selection -->
          <section class="space-y-3">
            <div>
              <h2 class="text-base font-bold text-foreground tracking-tight">
                What time works?
              </h2>
              <p class="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span>{{ selectedType.durationMinutes }} minute meeting</span>
                <span>·</span>
                <span class="inline-flex items-center gap-1">
                  <Globe class="w-3.5 h-3.5" />
                  Asia/Kuala Lumpur ({{ liveKlTime }})
                </span>
              </p>
            </div>

            <div
              v-if="availableTimeSlots.length > 0"
              class="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
            >
              <button
                v-for="slot in availableTimeSlots"
                :key="slot.startTime"
                type="button"
                @click="pickTimeSlot(slot)"
                class="py-2.5 px-3 rounded-lg border text-xs transition-all cursor-pointer text-center"
                :class="
                  selectedSlot?.startTime === slot.startTime
                    ? 'border-primary bg-primary text-primary-foreground font-semibold shadow-xs'
                    : 'border-border/70 bg-background hover:border-primary hover:bg-primary/5 hover:text-primary font-medium text-foreground'
                "
              >
                {{ slot.label }}
              </button>
            </div>

            <!-- Confirm Date & Time Action -->
            <div
              v-if="availableTimeSlots.length > 0"
              class="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div class="text-xs text-muted-foreground">
                <template v-if="selectedSlot">
                  <span class="text-foreground font-semibold">{{ formatLongDate(selectedDateIso) }}</span>
                  <span> · {{ selectedSlot.label }} – {{ selectedSlot.endLabel }}</span>
                </template>
                <span v-else>Select a time slot above to continue</span>
              </div>

              <button
                type="button"
                :disabled="!selectedSlot"
                @click="proceedToDetails"
                class="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors shadow-xs shrink-0"
                :class="
                  selectedSlot
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer'
                    : 'bg-muted text-muted-foreground cursor-not-allowed opacity-60'
                "
              >
                <span>Confirm Date &amp; Time</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </button>
            </div>

            <div
              v-else
              class="rounded-xl border border-border bg-muted/40 p-6 text-center space-y-2.5"
            >
              <p class="text-sm font-medium text-foreground">
                No open slots available on this week.
              </p>
              <p class="text-xs text-muted-foreground">
                Try navigating to another week or picking a different appointment type.
              </p>
              <button
                type="button"
                @click="nextWeek"
                class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <span>Check next week</span>
                <ChevronRight class="w-3.5 h-3.5" />
              </button>
            </div>
          </section>
        </div>

        <!-- STEP 2: Your Details -->
        <div v-else-if="step === 2 && selectedType && selectedSlot" class="p-6 space-y-5">
          <button
            type="button"
            @click="goBackToDatePicker"
            class="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <!-- Selected Slot Summary Card -->
          <div
            class="bg-muted/50 border border-border rounded-xl p-3.5 flex items-center gap-3"
          >
            <div
              class="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-xs"
            >
              <CalendarIcon class="w-5 h-5" />
            </div>

            <div class="min-w-0 flex-1">
              <p class="text-sm font-semibold text-foreground truncate">
                {{ selectedType.title }} · {{ hostDisplayName }}
              </p>
              <p class="text-xs text-muted-foreground mt-0.5">
                {{ selectedDateIso }} at {{ selectedSlot.label }} ({{ selectedType.durationMinutes }} min)
              </p>
            </div>

            <span
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0"
              :class="
                selectedType.includesMeetingLink
                  ? 'bg-info/10 text-info'
                  : 'bg-warning/10 text-warning'
              "
            >
              <Video v-if="selectedType.includesMeetingLink" class="w-3 h-3" />
              <MapPin v-else class="w-3 h-3" />
              <span>{{ meetingProviderLabel }}</span>
            </span>
          </div>

          <!-- Details Form -->
          <form @submit.prevent="confirmBooking" class="space-y-4" novalidate>
            <h2 class="text-base font-bold text-foreground tracking-tight">
              Your Details
            </h2>

            <!-- Full Name -->
            <div class="space-y-1.5">
              <label for="booking-full-name" class="block text-xs font-medium text-foreground">
                Full Name <span class="text-destructive">*</span>
              </label>
              <input
                id="booking-full-name"
                v-model="form.fullName"
                @input="formErrors.fullName = ''"
                type="text"
                placeholder="Jordan Lee"
                class="w-full px-3.5 py-2 text-sm rounded-xl bg-background border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
                :class="formErrors.fullName ? 'border-destructive' : 'border-input'"
              />
              <p v-if="formErrors.fullName" class="text-xs text-destructive">
                {{ formErrors.fullName }}
              </p>
            </div>

            <!-- Email Address -->
            <div class="space-y-1.5">
              <label for="booking-email" class="block text-xs font-medium text-foreground">
                Email Address <span class="text-destructive">*</span>
              </label>
              <input
                id="booking-email"
                v-model="form.email"
                @input="formErrors.email = ''"
                type="email"
                placeholder="jordan@company.example"
                class="w-full px-3.5 py-2 text-sm rounded-xl bg-background border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
                :class="formErrors.email ? 'border-destructive' : 'border-input'"
              />
              <p v-if="formErrors.email" class="text-xs text-destructive">
                {{ formErrors.email }}
              </p>
            </div>

            <!-- Phone Number -->
            <div class="space-y-1.5">
              <label for="booking-phone" class="block text-xs font-medium text-foreground">
                Phone Number <span class="text-destructive">*</span>
              </label>
              <div class="flex gap-2">
                <select
                  v-model="form.countryCode"
                  aria-label="Country calling code"
                  class="w-24 px-2.5 py-2 text-sm rounded-xl bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                >
                  <option value="+60">+60</option>
                  <option value="+65">+65</option>
                  <option value="+62">+62</option>
                  <option value="+63">+63</option>
                </select>
                <input
                  id="booking-phone"
                  v-model="form.phone"
                  @input="formErrors.phone = ''"
                  type="tel"
                  placeholder="12 345 6789"
                  class="flex-1 px-3.5 py-2 text-sm rounded-xl bg-background border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
                  :class="formErrors.phone ? 'border-destructive' : 'border-input'"
                />
              </div>
              <p v-if="formErrors.phone" class="text-xs text-destructive">
                {{ formErrors.phone }}
              </p>
            </div>

            <!-- Additional Notes -->
            <div class="space-y-1.5">
              <label for="booking-notes" class="block text-xs font-medium text-foreground">
                Additional Notes
              </label>
              <textarea
                id="booking-notes"
                v-model="form.notes"
                rows="3"
                placeholder="Anything you'd like us to know..."
                class="w-full px-3.5 py-2 text-sm rounded-xl bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none transition-colors"
              ></textarea>
            </div>

            <button
              type="submit"
              class="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm py-2.5 rounded-xl transition-colors cursor-pointer shadow-xs"
            >
              Confirm Booking
            </button>

            <p class="text-[11px] text-muted-foreground text-center leading-relaxed">
              By booking you agree to receive appointment notifications via email or WhatsApp.
            </p>
          </form>
        </div>

        <!-- STEP 3: Booking Confirmed! -->
        <div
          v-else-if="step === 3 && confirmedBooking"
          class="p-7 sm:p-10 text-center space-y-6"
        >
          <!-- Large Checkmark Hero -->
          <div class="space-y-4">
            <div
              class="w-20 h-20 mx-auto rounded-full bg-success/15 text-success ring-8 ring-success/5 flex items-center justify-center"
              aria-hidden="true"
            >
              <Check class="w-10 h-10 stroke-[2.75]" />
            </div>

            <div class="space-y-1.5">
              <h2 class="text-2xl font-bold text-foreground tracking-tight">
                Booking Confirmed!
              </h2>
              <p class="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
                A calendar invite &amp; WhatsApp confirmation have been sent to
                <span class="font-medium text-foreground">{{ confirmedBooking.guestEmail }}</span>.
              </p>
            </div>
          </div>

          <!-- Date & Time Card -->
          <div class="bg-muted/40 border border-border rounded-xl px-5 py-5 space-y-1">
            <p class="text-sm font-semibold text-foreground">
              {{ formatLongDate(confirmedBooking.dateIso) }}
            </p>
            <p class="text-lg sm:text-xl font-bold text-foreground tracking-tight">
              {{ confirmedBooking.startLabel }} – {{ confirmedBooking.endLabel }}
            </p>
            <p class="text-xs text-muted-foreground pt-0.5">
              Asia/Kuala Lumpur (GMT+8)
            </p>
          </div>

          <!-- Calendar Export Actions -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              :href="googleCalendarUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold transition-colors shadow-xs"
            >
              <CalendarPlus class="w-4 h-4" />
              <span>Add to Google Calendar</span>
            </a>

            <button
              type="button"
              @click="downloadIcsFile"
              class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-foreground text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download class="w-4 h-4 text-muted-foreground" />
              <span>Download .ics</span>
            </button>
          </div>

          <!-- Simple Underlined Copy Meeting Link -->
          <div v-if="confirmedBooking.includesMeetingLink && confirmedBooking.meetingLinkUrl" class="pt-1">
            <button
              type="button"
              @click="copyMeetingLink"
              class="text-xs font-medium text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors cursor-pointer"
            >
              {{ copyMeetLinkSuccess ? 'Meeting link copied!' : 'Copy meeting link' }}
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
