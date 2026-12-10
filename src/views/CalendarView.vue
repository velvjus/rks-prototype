<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue';
import { RouterLink } from 'vue-router';
import {
  useAppointmentsStore,
  APPOINTMENT_COLORS,
  SYSTEM_HOLIDAYS,
  type CalendarAppointment,
  type AppointmentStatus,
  type AppointmentColorKey,
  type PublicHoliday,
} from '@/stores/appointments';
import AppointmentModal from '@/components/appointments/calendar/AppointmentModal.vue';
import AppointmentDetailDrawer from '@/components/appointments/calendar/AppointmentDetailDrawer.vue';
import ManageCalendarsModal from '@/components/appointments/calendar/ManageCalendarsModal.vue';
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Calendar as CalendarIcon,
  Clock,
  Video,
  Copy,
  Check,
  X,
  ArrowRight,
  Sparkles,
  ExternalLink,
  SlidersHorizontal,
  MoreVertical,
  Users,
  Filter,
} from 'lucide-vue-next';

const store = useAppointmentsStore();

// Constants
const TODAY_STR = '2026-12-10';
const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 13 }, (_, i) => i + 8); // 08:00 to 20:00
const HOUR_HEIGHT_PX = 64;

type CalendarViewMode = 'month' | 'week' | 'day' | 'agenda';
type StatusFilterKey = AppointmentStatus | 'today' | null;

// UI State
const sidebarOpen = ref(true);
const viewMode = ref<CalendarViewMode>('month');
const anchorDateStr = ref<string>(TODAY_STR);
const searchQuery = ref('');
const searchBarOpen = ref(false);
const selectedTypeFilter = ref<string>('');
const activeStatusFilter = ref<StatusFilterKey>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);
const moreMenuOpen = ref(false);
const moreMenuRef = ref<HTMLElement | null>(null);

// Modals & Drawer
const showAppointmentModal = ref(false);
const editingAppointment = ref<CalendarAppointment | null>(null);
const modalInitialDate = ref<string>(TODAY_STR);
const modalInitialStartTime = ref<string>('10:00');

const showDetailDrawer = ref(false);
const selectedAppointment = ref<CalendarAppointment | null>(null);

const showManageCalendarsModal = ref(false);

// Toast feedback
const toastMessage = ref<string | null>(null);
let toastTimer: number | null = null;

function showToast(msg: string) {
  toastMessage.value = msg;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastMessage.value = null;
  }, 2600);
}

function toggleSearchBar() {
  searchBarOpen.value = !searchBarOpen.value;
  if (searchBarOpen.value) {
    nextTick(() => {
      searchInputRef.value?.focus();
    });
  }
}

// Keyboard shortcut (Cmd+K / Ctrl+K) + click outside for kebab menu
function handleGlobalKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchBarOpen.value = true;
    nextTick(() => {
      searchInputRef.value?.focus();
      searchInputRef.value?.select();
    });
  } else if (e.key === 'Escape') {
    moreMenuOpen.value = false;
  }
}

function handleGlobalClick(e: MouseEvent) {
  if (moreMenuOpen.value && moreMenuRef.value && !moreMenuRef.value.contains(e.target as Node)) {
    moreMenuOpen.value = false;
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown);
  window.addEventListener('click', handleGlobalClick);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
  window.removeEventListener('click', handleGlobalClick);
  if (toastTimer) window.clearTimeout(toastTimer);
});

// Date Utilities
function parseDateStr(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function formatDateStr(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(str: string, days: number): string {
  const dt = parseDateStr(str);
  dt.setDate(dt.getDate() + days);
  return formatDateStr(dt);
}

function addMonths(str: string, months: number): string {
  const dt = parseDateStr(str);
  const day = dt.getDate();
  dt.setDate(1);
  dt.setMonth(dt.getMonth() + months);
  const maxDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
  dt.setDate(Math.min(day, maxDay));
  return formatDateStr(dt);
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
}

function formatHourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

// Navigation
function goPrev() {
  if (viewMode.value === 'month' || viewMode.value === 'agenda') {
    anchorDateStr.value = addMonths(anchorDateStr.value, -1);
  } else if (viewMode.value === 'week') {
    anchorDateStr.value = addDays(anchorDateStr.value, -7);
  } else {
    anchorDateStr.value = addDays(anchorDateStr.value, -1);
  }
}

function goNext() {
  if (viewMode.value === 'month' || viewMode.value === 'agenda') {
    anchorDateStr.value = addMonths(anchorDateStr.value, 1);
  } else if (viewMode.value === 'week') {
    anchorDateStr.value = addDays(anchorDateStr.value, 7);
  } else {
    anchorDateStr.value = addDays(anchorDateStr.value, 1);
  }
}

function goToday() {
  anchorDateStr.value = TODAY_STR;
}

// Period date range helpers
const anchorDate = computed(() => parseDateStr(anchorDateStr.value));
const anchorYear = computed(() => anchorDate.value.getFullYear());
const anchorMonth = computed(() => anchorDate.value.getMonth()); // 0-indexed

const weekDates = computed<string[]>(() => {
  const dt = parseDateStr(anchorDateStr.value);
  const dow = dt.getDay(); // 0=Sun
  const start = new Date(dt);
  start.setDate(dt.getDate() - dow);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return formatDateStr(d);
  });
});

const periodHeading = computed(() => {
  if (viewMode.value === 'month' || viewMode.value === 'agenda') {
    return anchorDate.value.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }
  if (viewMode.value === 'week') {
    const startDt = parseDateStr(weekDates.value[0]);
    const endDt = parseDateStr(weekDates.value[6]);
    const sameMonth = startDt.getMonth() === endDt.getMonth();
    const startMonth = startDt.toLocaleDateString('en-US', { month: 'short' });
    const endMonth = endDt.toLocaleDateString('en-US', { month: 'short' });
    if (sameMonth) {
      return `${startMonth} ${startDt.getDate()} – ${endDt.getDate()}, ${endDt.getFullYear()}`;
    }
    return `${startMonth} ${startDt.getDate()} – ${endMonth} ${endDt.getDate()}, ${endDt.getFullYear()}`;
  }
  return anchorDate.value.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
});

// Active period bounds (used for My Calendars count)
const activePeriodRange = computed<{ start: string; end: string }>(() => {
  if (viewMode.value === 'day') {
    return { start: anchorDateStr.value, end: anchorDateStr.value };
  }
  if (viewMode.value === 'week') {
    return { start: weekDates.value[0], end: weekDates.value[6] };
  }
  const first = new Date(anchorYear.value, anchorMonth.value, 1);
  const last = new Date(anchorYear.value, anchorMonth.value + 1, 0);
  return { start: formatDateStr(first), end: formatDateStr(last) };
});

// Visible calendars set
const visibleStaffIds = computed(
  () => new Set(store.trackedCalendars.filter((c) => c.visible).map((c) => c.staffId))
);

// Appointments belonging to currently visible calendars (BEFORE status/search/type filter)
// Status filter counters MUST be computed from this set!
const visibleCalendarAppointments = computed(() =>
  store.appointments.filter((apt) => visibleStaffIds.value.has(apt.assigneeId))
);

const statusCounters = computed(() => {
  const list = visibleCalendarAppointments.value;
  return [
    {
      key: 'today' as const,
      label: 'Today',
      count: list.filter((a) => a.date === TODAY_STR).length,
      dotClass: 'bg-primary',
      activeClass: 'bg-primary/15 text-primary border-primary/40',
    },
    {
      key: 'confirmed' as const,
      label: 'Confirmed',
      count: list.filter((a) => a.status === 'confirmed').length,
      dotClass: 'bg-success',
      activeClass: 'bg-success/15 text-success border-success/40',
    },
    {
      key: 'scheduled' as const,
      label: 'Scheduled',
      count: list.filter((a) => a.status === 'scheduled').length,
      dotClass: 'bg-info',
      activeClass: 'bg-info/15 text-info border-info/40',
    },
    {
      key: 'in_progress' as const,
      label: 'In Progress',
      count: list.filter((a) => a.status === 'in_progress').length,
      dotClass: 'bg-warning',
      activeClass: 'bg-warning/15 text-warning border-warning/40',
    },
    {
      key: 'no_show' as const,
      label: 'No Show',
      count: list.filter((a) => a.status === 'no_show').length,
      dotClass: 'bg-accent-orange',
      activeClass: 'bg-accent-orange/15 text-accent-orange border-accent-orange/40',
    },
    {
      key: 'cancelled' as const,
      label: 'Cancelled',
      count: list.filter((a) => a.status === 'cancelled').length,
      dotClass: 'bg-destructive',
      activeClass: 'bg-destructive/15 text-destructive border-destructive/40',
    },
  ];
});

function toggleStatusFilter(key: Exclude<StatusFilterKey, null>) {
  activeStatusFilter.value = activeStatusFilter.value === key ? null : key;
}

const hasActiveFilters = computed(
  () =>
    Boolean(activeStatusFilter.value) ||
    Boolean(searchQuery.value.trim()) ||
    Boolean(selectedTypeFilter.value)
);

function clearAllFilters() {
  activeStatusFilter.value = null;
  searchQuery.value = '';
  selectedTypeFilter.value = '';
}

// Filtered appointments displayed on the calendar views
const filteredAppointments = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return visibleCalendarAppointments.value.filter((apt) => {
    if (activeStatusFilter.value === 'today') {
      if (apt.date !== TODAY_STR) return false;
    } else if (activeStatusFilter.value) {
      if (apt.status !== activeStatusFilter.value) return false;
    }

    if (selectedTypeFilter.value && apt.appointmentTypeId !== selectedTypeFilter.value) {
      return false;
    }

    if (q) {
      const inTitle = apt.title.toLowerCase().includes(q);
      const inNotes = apt.notes.toLowerCase().includes(q);
      const inLocation = apt.location.toLowerCase().includes(q);
      const inInvitees = [...apt.toInvitees, ...apt.ccInvitees].some(
        (i) =>
          i.email.toLowerCase().includes(q) ||
          (i.name && i.name.toLowerCase().includes(q))
      );
      if (!inTitle && !inNotes && !inLocation && !inInvitees) return false;
    }

    return true;
  });
});

// My Calendars with live count for active period
const trackedCalendarRows = computed(() => {
  const { start, end } = activePeriodRange.value;
  return store.trackedCalendars
    .map((cal) => {
      const staff = store.getStaffById(cal.staffId);
      const count = store.appointments.filter(
        (a) => a.assigneeId === cal.staffId && a.date >= start && a.date <= end
      ).length;
      return {
        ...cal,
        staff,
        count,
      };
    })
    .filter((row) => Boolean(row.staff));
});

// Holiday country label & map
const holidayCountryLabel = computed(() => {
  if (store.generalSettings.holidaySource === 'csv') {
    return store.generalSettings.customCsvFileName || 'Custom CSV';
  }
  return SYSTEM_HOLIDAYS[store.generalSettings.holidayCountry]?.label ?? 'Malaysia';
});

const holidaysByDate = computed<Map<string, PublicHoliday[]>>(() => {
  const map = new Map<string, PublicHoliday[]>();
  if (!store.showHolidaysOnCalendar) return map;
  for (const h of store.activeHolidays) {
    const arr = map.get(h.date) ?? [];
    arr.push(h);
    map.set(h.date, arr);
  }
  return map;
});

function getHolidaysForDate(dateStr: string): PublicHoliday[] {
  return holidaysByDate.value.get(dateStr) ?? [];
}

// Appointments grouped by date
const appointmentsByDate = computed<Map<string, CalendarAppointment[]>>(() => {
  const map = new Map<string, CalendarAppointment[]>();
  for (const apt of filteredAppointments.value) {
    const arr = map.get(apt.date) ?? [];
    arr.push(apt);
    map.set(apt.date, arr);
  }
  for (const arr of map.values()) {
    arr.sort((a, b) => a.startTime.localeCompare(b.startTime));
  }
  return map;
});

function getAppointmentsForDate(dateStr: string): CalendarAppointment[] {
  return appointmentsByDate.value.get(dateStr) ?? [];
}

// Upcoming Today (sidebar widget)
const upcomingTodayAppointments = computed(() =>
  visibleCalendarAppointments.value
    .filter((a) => a.date === TODAY_STR && a.status !== 'cancelled')
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
);

// Color & Status Helpers
function getAppointmentColorKey(apt: CalendarAppointment): AppointmentColorKey {
  const tracked = store.trackedCalendars.find((c) => c.staffId === apt.assigneeId);
  if (tracked) return tracked.color;
  const type = apt.appointmentTypeId ? store.getAppointmentTypeById(apt.appointmentTypeId) : undefined;
  if (type) return type.color;
  return store.getStaffById(apt.assigneeId)?.color ?? 'primary';
}

function getStatusBadgeMeta(status: AppointmentStatus): { label: string; className: string } {
  switch (status) {
    case 'confirmed':
      return { label: 'Confirmed', className: 'bg-success/10 text-success border-success/25' };
    case 'scheduled':
      return { label: 'Scheduled', className: 'bg-info/10 text-info border-info/25' };
    case 'in_progress':
      return { label: 'In Progress', className: 'bg-warning/10 text-warning border-warning/25' };
    case 'completed':
      return { label: 'Completed', className: 'bg-primary/10 text-primary border-primary/25' };
    case 'no_show':
      return { label: 'No Show', className: 'bg-accent-orange/10 text-accent-orange border-accent-orange/25' };
    case 'cancelled':
      return { label: 'Cancelled', className: 'bg-destructive/10 text-destructive border-destructive/25' };
  }
}

// Month Grid (5 or 6 rows x 7 cols)
interface MonthDayCell {
  dateStr: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

const monthGridCells = computed<MonthDayCell[]>(() => {
  const year = anchorYear.value;
  const month = anchorMonth.value;
  const firstOfMonth = new Date(year, month, 1);
  const startDow = firstOfMonth.getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = startDow + daysInMonth > 35 ? 42 : 35;

  const cells: MonthDayCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const dt = new Date(year, month, 1 - startDow + i);
    const dateStr = formatDateStr(dt);
    cells.push({
      dateStr,
      dayNumber: dt.getDate(),
      inCurrentMonth: dt.getMonth() === month,
      isToday: dateStr === TODAY_STR,
    });
  }
  return cells;
});

const monthRowCount = computed(() => monthGridCells.value.length / 7);

// Week & Day timeline positioning
function getTimelineCardStyle(apt: CalendarAppointment, minHeightPx = 26) {
  const startMins = timeToMinutes(apt.startTime);
  const endMins = Math.max(startMins + 15, timeToMinutes(apt.endTime));
  const gridStartMins = 8 * 60;
  const gridEndMins = 21 * 60;
  const clampedStart = Math.max(gridStartMins, Math.min(gridEndMins - 15, startMins));
  const clampedEnd = Math.max(clampedStart + 15, Math.min(gridEndMins, endMins));
  const topPx = ((clampedStart - gridStartMins) / 60) * HOUR_HEIGHT_PX;
  const rawHeight = ((clampedEnd - clampedStart) / 60) * HOUR_HEIGHT_PX - 2;
  const heightPx = Math.max(minHeightPx, rawHeight);
  return {
    top: `${topPx}px`,
    height: `${heightPx}px`,
  };
}

function isCompactBlock(apt: CalendarAppointment): boolean {
  return apt.durationMinutes <= 30;
}

// Agenda View grouped days
interface AgendaGroup {
  dateStr: string;
  label: string;
  isToday: boolean;
  holidays: PublicHoliday[];
  appointments: CalendarAppointment[];
}

const agendaGroups = computed<AgendaGroup[]>(() => {
  const dateSet = new Set<string>();
  const { start, end } = activePeriodRange.value;
  const showAllDates = Boolean(searchQuery.value.trim()) || Boolean(activeStatusFilter.value);

  for (const apt of filteredAppointments.value) {
    if (showAllDates || (apt.date >= start && apt.date <= end)) {
      dateSet.add(apt.date);
    }
  }

  if (store.showHolidaysOnCalendar && !showAllDates) {
    for (const h of store.activeHolidays) {
      if (h.date >= start && h.date <= end) {
        dateSet.add(h.date);
      }
    }
  }

  const sortedDates = Array.from(dateSet).sort();
  return sortedDates.map((dateStr) => {
    const dt = parseDateStr(dateStr);
    return {
      dateStr,
      label: dt.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      isToday: dateStr === TODAY_STR,
      holidays: getHolidaysForDate(dateStr),
      appointments: getAppointmentsForDate(dateStr),
    };
  });
});

// Actions
function openCreateModal(dateStr?: string, startTime?: string) {
  editingAppointment.value = null;
  modalInitialDate.value = dateStr || anchorDateStr.value || TODAY_STR;
  modalInitialStartTime.value = startTime || '10:00';
  showAppointmentModal.value = true;
}

function openEditModal(apt: CalendarAppointment) {
  showDetailDrawer.value = false;
  editingAppointment.value = apt;
  showAppointmentModal.value = true;
}

function openDetailDrawer(apt: CalendarAppointment) {
  selectedAppointment.value = apt;
  showDetailDrawer.value = true;
}

function jumpToDayView(dateStr: string) {
  anchorDateStr.value = dateStr;
  viewMode.value = 'day';
}

function selectTypeFilter(typeId: string) {
  selectedTypeFilter.value = selectedTypeFilter.value === typeId ? '' : typeId;
  moreMenuOpen.value = false;
}

function handleAppointmentSaved(payload: { appointment: CalendarAppointment; isEdit: boolean }) {
  showToast(
    payload.isEdit
      ? `Updated "${payload.appointment.title}"`
      : `Scheduled "${payload.appointment.title}"`
  );
}

function handleAppointmentDeleted(apt: CalendarAppointment) {
  showToast(`Deleted "${apt.title}"`);
}

function handleStatusChanged(payload: { id: string; status: AppointmentStatus }) {
  const meta = getStatusBadgeMeta(payload.status);
  showToast(`Status updated to ${meta.label}`);
}

async function copyMeetingLink(url: string) {
  if (!url) return;
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    // Clipboard unavailable
  }
  showToast('Meeting link copied to clipboard');
}

function formatDayHeaderShort(dateStr: string) {
  const dt = parseDateStr(dateStr);
  return {
    weekday: WEEKDAY_SHORT[dt.getDay()],
    dayNum: dt.getDate(),
    isToday: dateStr === TODAY_STR,
  };
}
</script>

<template>
  <div class="h-full flex bg-background overflow-hidden relative">
    <!-- Compact Collapsible Left Calendar Sidebar (w-56) -->
    <aside
      v-if="sidebarOpen"
      class="w-56 shrink-0 bg-card border-r border-border flex flex-col overflow-y-auto"
    >
      <!-- Sidebar Header -->
      <div class="h-12 px-3 border-b border-border flex items-center justify-between shrink-0">
        <div class="flex items-center gap-2 min-w-0">
          <CalendarIcon class="w-4 h-4 text-primary shrink-0" />
          <h1 class="text-sm font-semibold text-foreground tracking-tight truncate">Appointments</h1>
        </div>
        <RouterLink
          to="/appointments/settings"
          class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
          title="Appointments Settings"
        >
          <Settings class="w-3.5 h-3.5" />
        </RouterLink>
      </div>

      <div class="p-3 space-y-3.5 flex-1">
        <!-- Status Filter Counters -->
        <section class="space-y-1.5">
          <div class="flex items-center justify-between">
            <h2 class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Status Filter
            </h2>
            <button
              v-if="activeStatusFilter"
              type="button"
              class="text-[10px] font-medium text-primary hover:underline"
              @click="activeStatusFilter = null"
            >
              Reset
            </button>
          </div>
          <div class="grid grid-cols-2 gap-1">
            <button
              v-for="item in statusCounters"
              :key="item.key"
              type="button"
              class="flex items-center justify-between gap-1 px-1.5 py-1 rounded-md border text-[11px] transition-colors"
              :class="
                activeStatusFilter === item.key
                  ? item.activeClass
                  : 'border-border bg-background text-foreground hover:bg-muted/60'
              "
              @click="toggleStatusFilter(item.key)"
            >
              <span class="flex items-center gap-1 min-w-0">
                <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="item.dotClass"></span>
                <span class="whitespace-nowrap font-medium leading-none">{{ item.label }}</span>
              </span>
              <span class="text-[10px] font-semibold tabular-nums shrink-0 leading-none">
                {{ item.count }}
              </span>
            </button>
          </div>
        </section>

        <!-- My Calendars -->
        <section class="space-y-1.5">
          <div class="flex items-center justify-between">
            <h2 class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              My Calendars
            </h2>
            <button
              type="button"
              class="inline-flex items-center gap-1 text-[10px] font-medium text-primary hover:underline"
              @click="showManageCalendarsModal = true"
            >
              <SlidersHorizontal class="w-2.5 h-2.5" />
              Manage
            </button>
          </div>

          <div class="space-y-0.5">
            <button
              v-for="cal in trackedCalendarRows"
              :key="cal.staffId"
              type="button"
              class="w-full flex items-center justify-between gap-1.5 px-1.5 py-1 rounded-md hover:bg-muted/60 transition-colors text-left"
              @click="store.toggleTrackedCalendar(cal.staffId)"
            >
              <div class="flex items-center gap-2 min-w-0">
                <span
                  class="w-3.5 h-3.5 rounded flex items-center justify-center border shrink-0 transition-colors"
                  :class="
                    cal.visible
                      ? [APPOINTMENT_COLORS[cal.color].dot, 'border-transparent']
                      : 'border-input bg-background'
                  "
                >
                  <Check v-if="cal.visible" class="w-2.5 h-2.5 text-primary-foreground" />
                </span>
                <span
                  class="text-xs truncate"
                  :class="cal.visible ? 'text-foreground font-medium' : 'text-muted-foreground'"
                >
                  {{ cal.staff?.name }}<span v-if="cal.staff?.isCurrentUser" class="text-muted-foreground font-normal"> (you)</span>
                </span>
              </div>
              <span class="text-[10px] font-medium text-muted-foreground tabular-nums shrink-0">
                {{ cal.count }}
              </span>
            </button>
          </div>
        </section>

        <!-- Other Calendars -->
        <section class="space-y-1.5">
          <h2 class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Other Calendars
          </h2>

          <!-- Public Holidays Toggle -->
          <button
            type="button"
            class="w-full flex items-center justify-between gap-1.5 px-1.5 py-1 rounded-md hover:bg-muted/60 transition-colors text-left"
            @click="store.showHolidaysOnCalendar = !store.showHolidaysOnCalendar"
          >
            <div class="flex items-center gap-2 min-w-0">
              <span
                class="w-3.5 h-3.5 rounded flex items-center justify-center border shrink-0 transition-colors"
                :class="
                  store.showHolidaysOnCalendar
                    ? 'bg-success border-transparent'
                    : 'border-input bg-background'
                "
              >
                <Check v-if="store.showHolidaysOnCalendar" class="w-2.5 h-2.5 text-primary-foreground" />
              </span>
              <span class="text-xs text-foreground truncate">
                Holidays in {{ holidayCountryLabel }}
              </span>
            </div>
          </button>

          <!-- External Calendar Integrations -->
          <div class="space-y-1 pt-0.5">
            <div
              v-for="integ in store.calendarIntegrations"
              :key="integ.id"
              class="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md bg-muted/30 text-xs"
            >
              <div class="flex items-center gap-1.5 min-w-0">
                <span
                  class="w-1.5 h-1.5 rounded-full shrink-0"
                  :class="integ.connected ? 'bg-success' : 'bg-muted-foreground/40'"
                ></span>
                <span class="text-foreground truncate text-[11px] font-medium">
                  {{ integ.name }}
                </span>
              </div>
              <span
                v-if="integ.connected"
                class="text-[10px] font-medium text-success shrink-0"
              >
                Synced
              </span>
              <RouterLink
                v-else
                to="/appointments/settings?tab=integrations"
                class="text-[10px] font-medium text-primary hover:underline shrink-0"
              >
                Connect
              </RouterLink>
            </div>
          </div>
        </section>

        <!-- Upcoming Today -->
        <section class="space-y-1.5">
          <div class="flex items-center justify-between">
            <h2 class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Upcoming Today
            </h2>
            <span class="text-[10px] font-medium text-muted-foreground">10 Dec</span>
          </div>

          <div v-if="upcomingTodayAppointments.length > 0" class="space-y-1">
            <button
              v-for="apt in upcomingTodayAppointments"
              :key="apt.id"
              type="button"
              class="w-full text-left p-1.5 rounded-lg border border-border bg-background hover:bg-muted/50 transition-colors flex items-start gap-1.5"
              @click="openDetailDrawer(apt)"
            >
              <span
                class="w-1 self-stretch rounded-full shrink-0"
                :class="APPOINTMENT_COLORS[getAppointmentColorKey(apt)].bar"
              ></span>
              <div class="min-w-0 flex-1">
                <div class="text-[11px] font-semibold text-foreground truncate">
                  {{ apt.title }}
                </div>
                <div class="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                  <span class="tabular-nums">{{ apt.startTime }}</span>
                  <span>·</span>
                  <span class="truncate">{{ store.getStaffById(apt.assigneeId)?.name }}</span>
                </div>
              </div>
            </button>
          </div>
          <div
            v-else
            class="rounded-lg border border-dashed border-border p-2.5 text-center text-[11px] text-muted-foreground"
          >
            No active appointments today.
          </div>

          <button
            type="button"
            class="w-full inline-flex items-center justify-center gap-1 py-1 rounded-md text-[11px] font-medium text-primary hover:bg-primary/10 transition-colors"
            @click="viewMode = 'agenda'"
          >
            <span>View full agenda</span>
            <ArrowRight class="w-3 h-3" />
          </button>
        </section>
      </div>
    </aside>

    <!-- Main Calendar Area -->
    <div class="flex-1 min-w-0 flex flex-col overflow-hidden">
      <!-- Strictly Single-Row Header Toolbar -->
      <header class="h-12 px-3 bg-card border-b border-border flex flex-nowrap items-center justify-between gap-2 shrink-0 min-w-0">
        <!-- Left Cluster -->
        <div class="flex items-center gap-1.5 min-w-0 shrink-0">
          <button
            type="button"
            class="h-8 w-8 rounded-lg border border-border bg-background flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
            :title="sidebarOpen ? 'Hide sidebar' : 'Show sidebar'"
            @click="sidebarOpen = !sidebarOpen"
          >
            <PanelLeftClose v-if="sidebarOpen" class="w-4 h-4" />
            <PanelLeftOpen v-else class="w-4 h-4" />
          </button>

          <div class="inline-flex items-center rounded-lg border border-border bg-background overflow-hidden shrink-0">
            <button
              type="button"
              class="h-8 w-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Previous period"
              @click="goPrev"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>
            <button
              type="button"
              class="h-8 px-2.5 text-xs font-medium text-foreground hover:bg-muted border-x border-border transition-colors whitespace-nowrap"
              @click="goToday"
            >
              Today
            </button>
            <button
              type="button"
              class="h-8 w-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Next period"
              @click="goNext"
            >
              <ChevronRight class="w-4 h-4" />
            </button>
          </div>

          <h2 class="text-sm font-semibold text-foreground whitespace-nowrap ml-1">
            {{ periodHeading }}
          </h2>
        </div>

        <!-- Right Cluster -->
        <div class="flex items-center gap-1.5 shrink-0">
          <!-- Expandable Search Button (⌘K) -->
          <button
            type="button"
            class="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs transition-colors shrink-0"
            :class="
              searchBarOpen || searchQuery.trim()
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted'
            "
            title="Search appointments (⌘K)"
            @click="toggleSearchBar"
          >
            <Search class="w-3.5 h-3.5 shrink-0" />
            <span class="hidden lg:inline text-[11px] font-medium">Search</span>
            <kbd class="hidden xl:inline px-1 py-0.5 text-[10px] font-medium bg-muted text-muted-foreground rounded border border-border leading-none">
              ⌘K
            </kbd>
          </button>

          <!-- Compact Segmented View Switcher -->
          <div class="inline-flex items-center p-0.5 rounded-lg bg-muted border border-border shrink-0">
            <button
              v-for="mode in (['month', 'week', 'day', 'agenda'] as CalendarViewMode[])"
              :key="mode"
              type="button"
              class="h-7 px-2 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap"
              :class="
                viewMode === mode
                  ? 'bg-card text-foreground shadow-soft'
                  : 'text-muted-foreground hover:text-foreground'
              "
              @click="viewMode = mode"
            >
              {{ mode }}
            </button>
          </div>

          <!-- Kebab / Filter Dropdown Menu -->
          <div ref="moreMenuRef" class="relative shrink-0">
            <button
              type="button"
              class="relative h-8 w-8 rounded-lg border flex items-center justify-center transition-colors"
              :class="
                moreMenuOpen || selectedTypeFilter
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted'
              "
              title="Filters & Calendar Options"
              aria-label="Filters and calendar options"
              @click.stop="moreMenuOpen = !moreMenuOpen"
            >
              <MoreVertical class="w-4 h-4" />
              <span
                v-if="selectedTypeFilter"
                class="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-primary ring-2 ring-card"
              ></span>
            </button>

            <!-- Dropdown Panel -->
            <div
              v-if="moreMenuOpen"
              class="absolute right-0 mt-1.5 w-60 rounded-xl bg-popover border border-border shadow-lg py-1.5 z-40"
            >
              <div class="px-3 py-1.5 flex items-center justify-between">
                <span class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Filter class="w-3 h-3" />
                  Filter by Type
                </span>
                <button
                  v-if="selectedTypeFilter"
                  type="button"
                  class="text-[10px] font-medium text-primary hover:underline"
                  @click="selectedTypeFilter = ''"
                >
                  Clear
                </button>
              </div>

              <div class="max-h-44 overflow-y-auto px-1">
                <button
                  type="button"
                  class="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-left transition-colors"
                  :class="
                    !selectedTypeFilter
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-popover-foreground hover:bg-muted'
                  "
                  @click="selectedTypeFilter = ''; moreMenuOpen = false"
                >
                  <span>All Appointment Types</span>
                  <Check v-if="!selectedTypeFilter" class="w-3.5 h-3.5 shrink-0" />
                </button>

                <button
                  v-for="type in store.appointmentTypes"
                  :key="type.id"
                  type="button"
                  class="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-left transition-colors"
                  :class="
                    selectedTypeFilter === type.id
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-popover-foreground hover:bg-muted'
                  "
                  @click="selectTypeFilter(type.id)"
                >
                  <span class="flex items-center gap-2 min-w-0">
                    <span
                      class="w-2 h-2 rounded-full shrink-0"
                      :class="APPOINTMENT_COLORS[type.color].dot"
                    ></span>
                    <span class="truncate">{{ type.title }}</span>
                  </span>
                  <Check v-if="selectedTypeFilter === type.id" class="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>

              <div class="my-1.5 border-t border-border"></div>

              <div class="px-1 space-y-0.5">
                <button
                  type="button"
                  class="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-popover-foreground hover:bg-muted transition-colors"
                  @click="store.showHolidaysOnCalendar = !store.showHolidaysOnCalendar"
                >
                  <span class="flex items-center gap-2 truncate">
                    <Sparkles class="w-3.5 h-3.5 text-success shrink-0" />
                    <span class="truncate">Holidays in {{ holidayCountryLabel }}</span>
                  </span>
                  <Check
                    v-if="store.showHolidaysOnCalendar"
                    class="w-3.5 h-3.5 text-primary shrink-0"
                  />
                </button>

                <button
                  type="button"
                  class="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-popover-foreground hover:bg-muted transition-colors"
                  @click="moreMenuOpen = false; showManageCalendarsModal = true"
                >
                  <Users class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span>Manage Team Calendars</span>
                </button>

                <RouterLink
                  to="/appointments/settings"
                  class="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-popover-foreground hover:bg-muted transition-colors"
                  @click="moreMenuOpen = false"
                >
                  <Settings class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span>Appointments Settings</span>
                </RouterLink>
              </div>
            </div>
          </div>

          <!-- Primary CTA -->
          <button
            type="button"
            class="inline-flex items-center gap-1.5 h-8 px-2.5 xl:px-3 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            @click="openCreateModal()"
          >
            <Plus class="w-3.5 h-3.5 shrink-0" />
            <span class="hidden xl:inline">New Appointment</span>
            <span class="xl:hidden">New</span>
          </button>
        </div>
      </header>

      <!-- Expandable Inline Search Bar -->
      <div
        v-if="searchBarOpen"
        class="px-3 py-2 bg-muted/30 border-b border-border flex items-center gap-2 shrink-0"
      >
        <div class="relative flex-1 max-w-md">
          <Search class="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref="searchInputRef"
            v-model="searchQuery"
            type="text"
            placeholder="Search by title, invitee, location, or notes..."
            class="w-full h-8 pl-8 pr-8 text-xs bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            @keydown.escape="searchBarOpen = false"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            @click="searchQuery = ''"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
        <span class="text-[11px] text-muted-foreground whitespace-nowrap">
          {{ filteredAppointments.length }} shown
        </span>
        <button
          type="button"
          class="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Close search bar"
          @click="searchBarOpen = false"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>

      <!-- Active Filter Indicator Bar -->
      <div
        v-if="hasActiveFilters"
        class="px-3 py-1.5 bg-muted/40 border-b border-border flex flex-wrap items-center justify-between gap-2 text-xs shrink-0"
      >
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[11px] text-muted-foreground font-medium">Active filters:</span>
          <span
            v-if="activeStatusFilter"
            class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-card border border-border text-[11px] font-medium text-foreground capitalize"
          >
            Status: {{ activeStatusFilter.replace('_', ' ') }}
            <button type="button" class="text-muted-foreground hover:text-foreground" @click="activeStatusFilter = null">
              <X class="w-3 h-3" />
            </button>
          </span>
          <span
            v-if="selectedTypeFilter"
            class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-card border border-border text-[11px] font-medium text-foreground"
          >
            Type: {{ store.getAppointmentTypeById(selectedTypeFilter)?.title }}
            <button type="button" class="text-muted-foreground hover:text-foreground" @click="selectedTypeFilter = ''">
              <X class="w-3 h-3" />
            </button>
          </span>
          <span
            v-if="searchQuery.trim()"
            class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-card border border-border text-[11px] font-medium text-foreground"
          >
            Search: "{{ searchQuery.trim() }}"
            <button type="button" class="text-muted-foreground hover:text-foreground" @click="searchQuery = ''">
              <X class="w-3 h-3" />
            </button>
          </span>
          <span class="text-[11px] text-muted-foreground">
            ({{ filteredAppointments.length }} matching)
          </span>
        </div>
        <button
          type="button"
          class="text-[11px] font-medium text-primary hover:underline"
          @click="clearAllFilters"
        >
          Clear filters
        </button>
      </div>

      <!-- ==================== MONTH VIEW ==================== -->
      <div v-if="viewMode === 'month'" class="flex-1 min-h-0 flex flex-col overflow-hidden">
        <!-- Weekday Headers -->
        <div class="grid grid-cols-7 border-b border-border bg-card shrink-0">
          <div
            v-for="day in WEEKDAY_SHORT"
            :key="day"
            class="py-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground border-r last:border-r-0 border-border"
          >
            {{ day }}
          </div>
        </div>

        <!-- Day Grid -->
        <div
          class="flex-1 min-h-0 grid grid-cols-7 overflow-y-auto"
          :class="monthRowCount === 6 ? 'grid-rows-6' : 'grid-rows-5'"
        >
          <div
            v-for="cell in monthGridCells"
            :key="cell.dateStr"
            class="min-h-[104px] p-1.5 border-r border-b border-border flex flex-col gap-1 transition-colors cursor-pointer group"
            :class="
              cell.inCurrentMonth
                ? 'bg-card hover:bg-muted/30'
                : 'bg-muted/20 text-muted-foreground hover:bg-muted/40'
            "
            @click="openCreateModal(cell.dateStr)"
          >
            <!-- Day Number Row -->
            <div class="flex items-center justify-between gap-1">
              <span
                class="w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-semibold shrink-0"
                :class="
                  cell.isToday
                    ? 'bg-primary text-primary-foreground'
                    : cell.inCurrentMonth
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                "
              >
                {{ cell.dayNumber }}
              </span>
              <span
                class="opacity-0 group-hover:opacity-100 text-[10px] font-medium text-primary transition-opacity pr-0.5"
              >
                + Add
              </span>
            </div>

            <!-- Public Holiday Badges -->
            <div
              v-for="holiday in getHolidaysForDate(cell.dateStr)"
              :key="`${cell.dateStr}-${holiday.name}`"
              class="px-1.5 py-0.5 rounded bg-success/10 text-success text-[10px] font-medium truncate flex items-center gap-1"
              :title="holiday.name"
              @click.stop
            >
              <Sparkles class="w-2.5 h-2.5 shrink-0" />
              <span class="truncate">{{ holiday.name }}</span>
            </div>

            <!-- Appointment Chips (up to 3) -->
            <div class="space-y-1 flex-1 min-h-0">
              <button
                v-for="apt in getAppointmentsForDate(cell.dateStr).slice(0, 3)"
                :key="apt.id"
                type="button"
                class="w-full text-left px-1.5 py-1 rounded text-[11px] leading-tight border flex items-center gap-1.5 transition-opacity hover:opacity-85"
                :class="[
                  APPOINTMENT_COLORS[getAppointmentColorKey(apt)].bgSoft,
                  APPOINTMENT_COLORS[getAppointmentColorKey(apt)].border,
                  apt.status === 'cancelled' ? 'opacity-55 line-through' : '',
                ]"
                @click.stop="openDetailDrawer(apt)"
              >
                <span
                  class="w-1.5 h-1.5 rounded-full shrink-0"
                  :class="APPOINTMENT_COLORS[getAppointmentColorKey(apt)].dot"
                ></span>
                <span class="font-semibold shrink-0 text-foreground tabular-nums">
                  {{ apt.startTime }}
                </span>
                <span class="truncate text-foreground">
                  {{ apt.title }}
                </span>
              </button>

              <!-- +X more indicator -->
              <button
                v-if="getAppointmentsForDate(cell.dateStr).length > 3"
                type="button"
                class="w-full text-left px-1.5 py-0.5 text-[10px] font-semibold text-primary hover:underline"
                @click.stop="jumpToDayView(cell.dateStr)"
              >
                +{{ getAppointmentsForDate(cell.dateStr).length - 3 }} more
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================== WEEK VIEW ==================== -->
      <div v-else-if="viewMode === 'week'" class="flex-1 min-h-0 flex flex-col overflow-hidden">
        <!-- Week Day Headers -->
        <div class="flex border-b border-border bg-card shrink-0">
          <div class="w-16 shrink-0 border-r border-border"></div>
          <div class="flex-1 grid grid-cols-7">
            <div
              v-for="dateStr in weekDates"
              :key="dateStr"
              class="px-2 py-2 border-r last:border-r-0 border-border space-y-1"
            >
              <div class="flex items-center justify-between gap-1">
                <span class="text-[11px] font-semibold uppercase text-muted-foreground">
                  {{ formatDayHeaderShort(dateStr).weekday }}
                </span>
                <button
                  type="button"
                  class="w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-semibold transition-colors"
                  :class="
                    formatDayHeaderShort(dateStr).isToday
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-muted'
                  "
                  @click="jumpToDayView(dateStr)"
                >
                  {{ formatDayHeaderShort(dateStr).dayNum }}
                </button>
              </div>
              <div
                v-for="holiday in getHolidaysForDate(dateStr)"
                :key="`${dateStr}-${holiday.name}`"
                class="px-1.5 py-0.5 rounded bg-success/10 text-success text-[10px] font-medium truncate"
                :title="holiday.name"
              >
                {{ holiday.name }}
              </div>
            </div>
          </div>
        </div>

        <!-- Scrollable Hourly Grid -->
        <div class="flex-1 min-h-0 overflow-y-auto">
          <div class="flex relative" :style="{ height: `${HOURS.length * HOUR_HEIGHT_PX}px` }">
            <!-- Time Axis -->
            <div class="w-16 shrink-0 border-r border-border bg-card">
              <div
                v-for="hour in HOURS"
                :key="hour"
                class="border-b border-border/60 pr-2 pt-1 text-right text-[10px] font-medium text-muted-foreground tabular-nums"
                :style="{ height: `${HOUR_HEIGHT_PX}px` }"
              >
                {{ formatHourLabel(hour) }}
              </div>
            </div>

            <!-- 7 Day Columns -->
            <div class="flex-1 grid grid-cols-7 relative">
              <div
                v-for="dateStr in weekDates"
                :key="dateStr"
                class="relative border-r last:border-r-0 border-border bg-card"
              >
                <!-- Clickable Hour Slots -->
                <div
                  v-for="hour in HOURS"
                  :key="hour"
                  class="border-b border-border/60 hover:bg-primary/5 transition-colors cursor-pointer"
                  :style="{ height: `${HOUR_HEIGHT_PX}px` }"
                  @click="openCreateModal(dateStr, formatHourLabel(hour))"
                ></div>

                <!-- Positioned Appointments (Compact 1-line for <=30m, 2-line for >30m) -->
                <button
                  v-for="apt in getAppointmentsForDate(dateStr)"
                  :key="apt.id"
                  type="button"
                  class="absolute left-1 right-1 rounded-md border px-1.5 text-left overflow-hidden shadow-soft transition-opacity hover:opacity-90 z-10"
                  :class="[
                    APPOINTMENT_COLORS[getAppointmentColorKey(apt)].bgSoft,
                    APPOINTMENT_COLORS[getAppointmentColorKey(apt)].border,
                    apt.status === 'cancelled' ? 'opacity-55 line-through' : '',
                    isCompactBlock(apt) ? 'flex items-center gap-1 py-0.5' : 'py-1',
                  ]"
                  :style="getTimelineCardStyle(apt, 24)"
                  @click.stop="openDetailDrawer(apt)"
                >
                  <template v-if="isCompactBlock(apt)">
                    <span
                      class="w-1.5 h-1.5 rounded-full shrink-0"
                      :class="APPOINTMENT_COLORS[getAppointmentColorKey(apt)].dot"
                    ></span>
                    <span
                      class="text-[10px] font-semibold tabular-nums shrink-0"
                      :class="APPOINTMENT_COLORS[getAppointmentColorKey(apt)].text"
                    >
                      {{ apt.startTime }}
                    </span>
                    <span class="text-[10px] font-semibold text-foreground truncate">
                      {{ apt.title }}
                    </span>
                  </template>
                  <template v-else>
                    <div class="flex items-center justify-between gap-1">
                      <span
                        class="text-[10px] font-semibold tabular-nums"
                        :class="APPOINTMENT_COLORS[getAppointmentColorKey(apt)].text"
                      >
                        {{ apt.startTime }} – {{ apt.endTime }}
                      </span>
                      <span class="text-[9px] font-semibold text-muted-foreground">
                        {{ store.getStaffById(apt.assigneeId)?.initials }}
                      </span>
                    </div>
                    <div class="text-[11px] font-semibold text-foreground truncate leading-snug mt-0.5">
                      {{ apt.title }}
                    </div>
                  </template>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================== DAY VIEW ==================== -->
      <div v-else-if="viewMode === 'day'" class="flex-1 min-h-0 flex flex-col overflow-hidden">
        <!-- Day Holiday Banner (if any) -->
        <div
          v-if="getHolidaysForDate(anchorDateStr).length > 0"
          class="px-4 py-2 bg-success/10 border-b border-success/25 flex items-center gap-2 text-xs text-success font-medium shrink-0"
        >
          <Sparkles class="w-3.5 h-3.5 shrink-0" />
          <span>
            Public Holiday: {{ getHolidaysForDate(anchorDateStr).map((h) => h.name).join(' · ') }}
          </span>
        </div>

        <!-- Scrollable Single-Day Timeline -->
        <div class="flex-1 min-h-0 overflow-y-auto">
          <div class="flex relative" :style="{ height: `${HOURS.length * HOUR_HEIGHT_PX}px` }">
            <!-- Time Axis -->
            <div class="w-20 shrink-0 border-r border-border bg-card">
              <div
                v-for="hour in HOURS"
                :key="hour"
                class="border-b border-border/60 pr-3 pt-1.5 text-right text-xs font-medium text-muted-foreground tabular-nums"
                :style="{ height: `${HOUR_HEIGHT_PX}px` }"
              >
                {{ formatHourLabel(hour) }}
              </div>
            </div>

            <!-- Timeline Canvas -->
            <div class="flex-1 relative bg-card">
              <div
                v-for="hour in HOURS"
                :key="hour"
                class="border-b border-border/60 hover:bg-primary/5 transition-colors cursor-pointer px-3 flex items-center"
                :style="{ height: `${HOUR_HEIGHT_PX}px` }"
                @click="openCreateModal(anchorDateStr, formatHourLabel(hour))"
              >
                <span class="text-[11px] text-muted-foreground/0 hover:text-muted-foreground transition-colors">
                  Click to schedule at {{ formatHourLabel(hour) }}
                </span>
              </div>

              <!-- Positioned Appointment Cards (Clean 1-line for <=30m, spacious for >30m) -->
              <button
                v-for="apt in getAppointmentsForDate(anchorDateStr)"
                :key="apt.id"
                type="button"
                class="absolute left-3 right-3 rounded-lg border px-3 text-left overflow-hidden shadow-soft flex justify-between gap-3 transition-opacity hover:opacity-95 z-10"
                :class="[
                  APPOINTMENT_COLORS[getAppointmentColorKey(apt)].bgSoft,
                  APPOINTMENT_COLORS[getAppointmentColorKey(apt)].border,
                  apt.status === 'cancelled' ? 'opacity-60' : '',
                  isCompactBlock(apt) ? 'items-center py-1' : 'items-start py-2',
                ]"
                :style="getTimelineCardStyle(apt, 30)"
                @click.stop="openDetailDrawer(apt)"
              >
                <template v-if="isCompactBlock(apt)">
                  <div class="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      class="w-2 h-2 rounded-full shrink-0"
                      :class="APPOINTMENT_COLORS[getAppointmentColorKey(apt)].dot"
                    ></span>
                    <span class="text-xs font-semibold text-foreground truncate">
                      {{ apt.title }}
                    </span>
                    <span class="text-[11px] text-muted-foreground tabular-nums shrink-0">
                      {{ apt.startTime }} – {{ apt.endTime }}
                    </span>
                    <span
                      v-if="apt.toInvitees.length > 0"
                      class="hidden sm:inline text-[11px] text-muted-foreground truncate"
                    >
                      · {{ apt.toInvitees[0].name || apt.toInvitees[0].email }}
                    </span>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span
                      class="px-1.5 py-0.5 rounded-full text-[10px] font-medium border shrink-0"
                      :class="getStatusBadgeMeta(apt.status).className"
                    >
                      {{ getStatusBadgeMeta(apt.status).label }}
                    </span>
                    <div
                      class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0"
                      :class="[
                        APPOINTMENT_COLORS[getAppointmentColorKey(apt)].dot,
                        'text-primary-foreground',
                      ]"
                      :title="store.getStaffById(apt.assigneeId)?.name"
                    >
                      {{ store.getStaffById(apt.assigneeId)?.initials }}
                    </div>
                  </div>
                </template>

                <template v-else>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-2">
                      <span
                        class="w-2 h-2 rounded-full shrink-0"
                        :class="APPOINTMENT_COLORS[getAppointmentColorKey(apt)].dot"
                      ></span>
                      <span class="text-xs font-semibold text-foreground truncate">
                        {{ apt.title }}
                      </span>
                      <span
                        class="px-1.5 py-0.5 rounded-full text-[10px] font-medium border shrink-0"
                        :class="getStatusBadgeMeta(apt.status).className"
                      >
                        {{ getStatusBadgeMeta(apt.status).label }}
                      </span>
                    </div>
                    <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
                      <span class="inline-flex items-center gap-1 tabular-nums">
                        <Clock class="w-3 h-3" />
                        {{ apt.startTime }} – {{ apt.endTime }}
                      </span>
                      <span v-if="apt.toInvitees.length > 0" class="truncate">
                        with {{ apt.toInvitees[0].name || apt.toInvitees[0].email }}
                        <span v-if="apt.toInvitees.length > 1">+{{ apt.toInvitees.length - 1 }}</span>
                      </span>
                      <span v-if="apt.meetingLinkUrl" class="inline-flex items-center gap-1 text-primary font-medium">
                        <Video class="w-3 h-3" />
                        Online meeting
                      </span>
                    </div>
                  </div>

                  <div
                    class="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
                    :class="[
                      APPOINTMENT_COLORS[getAppointmentColorKey(apt)].dot,
                      'text-primary-foreground',
                    ]"
                    :title="store.getStaffById(apt.assigneeId)?.name"
                  >
                    {{ store.getStaffById(apt.assigneeId)?.initials }}
                  </div>
                </template>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================== AGENDA VIEW ==================== -->
      <div v-else class="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
        <div v-if="agendaGroups.length === 0" class="max-w-lg mx-auto my-12 text-center space-y-3">
          <div class="w-12 h-12 rounded-xl bg-muted mx-auto flex items-center justify-center text-muted-foreground">
            <CalendarIcon class="w-6 h-6" />
          </div>
          <h3 class="text-sm font-semibold text-foreground">No appointments found</h3>
          <p class="text-xs text-muted-foreground">
            Try adjusting your filters or visible calendars, or schedule a new appointment.
          </p>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity"
            @click="openCreateModal()"
          >
            <Plus class="w-3.5 h-3.5" />
            New Appointment
          </button>
        </div>

        <div v-else class="max-w-4xl mx-auto space-y-5">
          <div
            v-for="group in agendaGroups"
            :key="group.dateStr"
            class="space-y-2"
          >
            <!-- Date Header -->
            <div class="flex items-center gap-2">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {{ group.label }}
              </h3>
              <span
                v-if="group.isToday"
                class="px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] font-semibold"
              >
                Today
              </span>
            </div>

            <!-- Holiday Banners -->
            <div
              v-for="holiday in group.holidays"
              :key="`${group.dateStr}-${holiday.name}`"
              class="px-3 py-2 rounded-lg bg-success/10 border border-success/25 text-xs font-medium text-success flex items-center gap-2"
            >
              <Sparkles class="w-3.5 h-3.5 shrink-0" />
              <span>{{ holiday.name }}</span>
            </div>

            <!-- Appointment Rows -->
            <div class="space-y-2">
              <div
                v-for="apt in group.appointments"
                :key="apt.id"
                class="group rounded-xl border border-border bg-card hover:border-primary/40 transition-colors p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 cursor-pointer"
                @click="openDetailDrawer(apt)"
              >
                <div class="flex items-center gap-3 min-w-0 flex-1">
                  <!-- Color Bar -->
                  <span
                    class="w-1 h-10 rounded-full shrink-0"
                    :class="APPOINTMENT_COLORS[getAppointmentColorKey(apt)].bar"
                  ></span>

                  <!-- Time Column -->
                  <div class="w-24 shrink-0">
                    <div class="text-xs font-semibold text-foreground tabular-nums">
                      {{ apt.startTime }} – {{ apt.endTime }}
                    </div>
                    <div class="text-[11px] text-muted-foreground">
                      {{ apt.durationMinutes }} min
                    </div>
                  </div>

                  <!-- Details -->
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span
                        class="text-sm font-semibold text-foreground truncate"
                        :class="apt.status === 'cancelled' ? 'line-through text-muted-foreground' : ''"
                      >
                        {{ apt.title }}
                      </span>
                      <span
                        class="px-2 py-0.5 rounded-full text-[10px] font-medium border shrink-0"
                        :class="getStatusBadgeMeta(apt.status).className"
                      >
                        {{ getStatusBadgeMeta(apt.status).label }}
                      </span>
                    </div>

                    <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span v-if="apt.toInvitees.length > 0" class="truncate">
                        {{ apt.toInvitees.map((i) => i.name || i.email).join(', ') }}
                      </span>
                      <span v-if="apt.location" class="truncate">
                        · {{ apt.location }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- Right Actions & Assignee -->
                <div class="flex items-center gap-2 shrink-0">
                  <button
                    v-if="apt.meetingLinkUrl"
                    type="button"
                    class="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border border-border bg-background text-[11px] font-medium text-foreground hover:bg-muted transition-colors"
                    title="Copy meeting link"
                    @click.stop="copyMeetingLink(apt.meetingLinkUrl)"
                  >
                    <Copy class="w-3 h-3 text-muted-foreground" />
                    <span>Copy Link</span>
                  </button>

                  <a
                    v-if="apt.meetingLinkUrl"
                    :href="apt.meetingLinkUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-primary/10 text-primary text-[11px] font-medium hover:bg-primary/20 transition-colors"
                    @click.stop
                  >
                    <span>Join</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>

                  <div
                    class="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
                    :class="[
                      APPOINTMENT_COLORS[getAppointmentColorKey(apt)].bgSoft,
                      APPOINTMENT_COLORS[getAppointmentColorKey(apt)].text,
                    ]"
                    :title="store.getStaffById(apt.assigneeId)?.name"
                  >
                    {{ store.getStaffById(apt.assigneeId)?.initials }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals & Slide-Over Drawer -->
    <AppointmentModal
      :open="showAppointmentModal"
      :appointment="editingAppointment"
      :initial-date="modalInitialDate"
      :initial-start-time="modalInitialStartTime"
      @close="showAppointmentModal = false"
      @saved="handleAppointmentSaved"
    />

    <AppointmentDetailDrawer
      :open="showDetailDrawer"
      :appointment="selectedAppointment"
      @close="showDetailDrawer = false"
      @edit="openEditModal"
      @delete="handleAppointmentDeleted"
      @status-change="handleStatusChanged"
      @copy-link="() => showToast('Meeting link copied to clipboard')"
    />

    <ManageCalendarsModal
      :open="showManageCalendarsModal"
      @close="showManageCalendarsModal = false"
    />

    <!-- Subtle Bottom-Right Toast Feedback -->
    <div
      v-if="toastMessage"
      class="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-popover border border-border shadow-lg text-xs font-medium text-popover-foreground"
      role="status"
      aria-live="polite"
    >
      <Check class="w-4 h-4 text-success shrink-0" />
      <span>{{ toastMessage }}</span>
    </div>
  </div>
</template>
