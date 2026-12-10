<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { RouterLink } from 'vue-router';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Calendar as CalendarIcon,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Globe,
  Link2,
  MapPin,
  MessageSquare,
  Phone,
  RefreshCw,
  Settings as SettingsIcon,
  Sparkles,
  User,
  Video,
} from 'lucide-vue-next';
import {
  useAppointmentsStore,
  APPOINTMENT_COLORS,
  DURATION_OPTIONS,
} from '@/stores/appointments';

const store = useAppointmentsStore();

// Current workspace host (100% fictional demo data)
const currentHost = computed(
  () => store.staff.find((s) => s.isCurrentUser) ?? store.staff[0]
);
const hostName = computed(() => currentHost.value?.name ?? 'Alex Morgan');
const hostStaffId = computed(() => currentHost.value?.id ?? 'st-alex');

// Selected Appointment Type & Simulation Controls
type MeetingChannel = 'google_meet' | 'zoom' | 'ms_teams' | 'phone' | 'in_person';
type ChatChannel = 'WhatsApp' | 'Web Chat';

const selectedTypeId = ref<string>(store.appointmentTypes[0]?.id ?? '');
const meetingName = ref('Product Discovery Demo');
const duration = ref(30);
const meetingChannel = ref<MeetingChannel>('google_meet');
const timezone = ref('Asia/Kuala_Lumpur (GMT+8)');
const chatChannel = ref<ChatChannel>('WhatsApp');
const isAiEnabled = ref(true);
const saveToCalendar = ref(true);
const aiSystemPrompt = ref(
  'Greet the prospect warmly, understand their goals for the CRM demo, and offer open slots for next Tuesday or Thursday. Once a slot is picked, collect their name and email to confirm the booking.'
);

const selectedAppointmentType = computed(() =>
  store.getAppointmentTypeById(selectedTypeId.value)
);

const selectedTypeColor = computed(() => {
  const key = selectedAppointmentType.value?.color ?? 'primary';
  return APPOINTMENT_COLORS[key] ?? APPOINTMENT_COLORS.primary;
});

function resolveChannelFromType(includesMeetingLink: boolean): MeetingChannel {
  if (!includesMeetingLink) return 'in_person';
  const defaultTool = store.defaultMeetingTool?.id;
  if (defaultTool === 'zoom') return 'zoom';
  if (defaultTool === 'ms_teams') return 'ms_teams';
  return 'google_meet';
}

function applyAppointmentType(typeId: string) {
  const found = store.getAppointmentTypeById(typeId);
  if (!found) return;
  meetingName.value = found.title;
  duration.value = found.durationMinutes;
  meetingChannel.value = resolveChannelFromType(found.includesMeetingLink);
}

watch(selectedTypeId, (newId) => {
  applyAppointmentType(newId);
});

const CHANNEL_META: Record<MeetingChannel, { label: string; isVideo: boolean }> = {
  google_meet: { label: 'Google Meet', isVideo: true },
  zoom: { label: 'Zoom Video', isVideo: true },
  ms_teams: { label: 'Microsoft Teams', isVideo: true },
  phone: { label: 'Phone Call', isVideo: false },
  in_person: { label: 'In-Person (Demo Studio)', isVideo: false },
};

const TIMEZONE_OPTIONS = [
  'Asia/Kuala_Lumpur (GMT+8)',
  'Asia/Singapore (GMT+8)',
  'Asia/Jakarta (GMT+7)',
  'UTC (GMT+0)',
];

// Shareable link
const copySuccess = ref(false);
let copyTimer: ReturnType<typeof setTimeout> | null = null;

const shareableLink = computed(() => {
  const matched = selectedAppointmentType.value;
  if (matched && matched.title === meetingName.value) {
    return store.getBookingUrl(matched.bookingSlug);
  }
  const slug = meetingName.value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return store.getBookingUrl(slug || 'meeting');
});

function copyLink() {
  navigator.clipboard?.writeText(shareableLink.value);
  copySuccess.value = true;
  if (copyTimer) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copySuccess.value = false;
  }, 2000);
}

// Chat Simulator State
interface BookingConfirmation {
  title: string;
  host: string;
  dateLabel: string;
  timeLabel: string;
  durationMinutes: number;
  channelLabel: string;
  inviteeName: string;
  inviteeEmail: string;
  savedAppointmentId: string | null;
}

interface ChatMessage {
  id: string;
  sender: 'agent' | 'client';
  type: 'text' | 'slots' | 'form' | 'success';
  text: string;
  timestamp: string;
  options?: string[];
  slots?: string[];
  confirmation?: BookingConfirmation;
}

const chatContainerRef = ref<HTMLElement | null>(null);
const chatMessages = ref<ChatMessage[]>([]);
const isTyping = ref(false);
const simStep = ref(0);
const selectedDayOption = ref({ label: 'Tuesday, Dec 15, 2026', isoDate: '2026-12-15' });
const selectedTimeSlot = ref('');
const clientForm = ref({ name: '', email: '' });
const isSimComplete = ref(false);
const pendingTimers: ReturnType<typeof setTimeout>[] = [];

const availableSlots = computed(() => [
  '09:30 AM',
  '10:00 AM',
  '11:30 AM',
  '02:00 PM',
  '03:30 PM',
  '04:30 PM',
]);

function formatNowTime(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function clearPendingTimers() {
  while (pendingTimers.length) {
    const t = pendingTimers.pop();
    if (t) clearTimeout(t);
  }
}

function scheduleReply(fn: () => void, delayMs = 750) {
  const timer = setTimeout(() => {
    fn();
    scrollToBottom();
  }, delayMs);
  pendingTimers.push(timer);
}

function scrollToBottom() {
  nextTick(() => {
    const el = chatContainerRef.value;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  });
}

function initSimulation() {
  clearPendingTimers();
  isTyping.value = false;
  simStep.value = 0;
  isSimComplete.value = false;
  clientForm.value = { name: '', email: '' };
  selectedTimeSlot.value = '';
  selectedDayOption.value = { label: 'Tuesday, Dec 15, 2026', isoDate: '2026-12-15' };

  const greetingOptions = isAiEnabled.value
    ? ['Book an Appointment', 'Make an Enquiry']
    : ['Open Public Booking Link', 'Make an Enquiry'];

  chatMessages.value = [
    {
      id: `m-${Date.now()}`,
      sender: 'agent',
      type: 'text',
      text: isAiEnabled.value
        ? `Hello! Welcome to RakanSales. I'm ${hostName.value}'s AI assistant — how can I help you today?`
        : `Hello! Welcome to RakanSales. AI auto-booking is currently paused, so I can share our booking link or answer questions.`,
      timestamp: formatNowTime(),
      options: greetingOptions,
    },
  ];
  scrollToBottom();
}

function clearPreviousAgentOptions() {
  for (let i = chatMessages.value.length - 1; i >= 0; i--) {
    const msg = chatMessages.value[i];
    if (msg.sender === 'agent' && msg.options?.length) {
      msg.options = [];
      break;
    }
  }
}

function selectOption(optionText: string) {
  if (isTyping.value) return;

  clearPreviousAgentOptions();
  chatMessages.value.push({
    id: `c-${Date.now()}`,
    sender: 'client',
    type: 'text',
    text: optionText,
    timestamp: formatNowTime(),
  });
  scrollToBottom();

  isTyping.value = true;

  scheduleReply(() => {
    isTyping.value = false;

    if (optionText === 'Open Public Booking Link') {
      chatMessages.value.push({
        id: `a-${Date.now()}`,
        sender: 'agent',
        type: 'text',
        text: `Here is the direct scheduling link for ${meetingName.value} (${duration.value} mins):\n${shareableLink.value}\n\nEnable AI Auto-Booking on the left to let me qualify and book directly in chat.`,
        timestamp: formatNowTime(),
        options: ['Make an Enquiry'],
      });
      return;
    }

    if (
      optionText.includes('Book an Appointment') ||
      optionText.includes('Yes, book a demo') ||
      optionText.includes('Book an appointment instead')
    ) {
      simStep.value = 10;
      chatMessages.value.push({
        id: `a-${Date.now()}`,
        sender: 'agent',
        type: 'text',
        text: `I'd be happy to schedule your ${meetingName.value} (${duration.value} mins via ${CHANNEL_META[meetingChannel.value].label}) with ${hostName.value}. Which day works best for you?`,
        timestamp: formatNowTime(),
        options: [
          'Tuesday, Dec 15 (Morning)',
          'Thursday, Dec 17 (Afternoon)',
          'Next available day',
        ],
      });
      return;
    }

    if (optionText.includes('Make an Enquiry') || optionText.includes('Back to enquiries')) {
      simStep.value = 20;
      chatMessages.value.push({
        id: `a-${Date.now()}`,
        sender: 'agent',
        type: 'text',
        text: `Certainly! What would you like to know about RakanSales?`,
        timestamp: formatNowTime(),
        options: [
          'What are your pricing plans?',
          'Which channels do you integrate with?',
          'Book an appointment instead',
        ],
      });
      return;
    }

    if (optionText.includes('pricing plans')) {
      chatMessages.value.push({
        id: `a-${Date.now()}`,
        sender: 'agent',
        type: 'text',
        text: `RakanSales offers three flexible tiers:\n• Starter: $49/mo (up to 3 seats, core pipeline)\n• Professional: $129/mo (unlimited contacts, AI routing)\n• Enterprise: Custom pricing (dedicated SLA & multi-branch)\n\nWould you like to book a live walkthrough?`,
        timestamp: formatNowTime(),
        options: ['Yes, book a demo', 'Back to enquiries'],
      });
      return;
    }

    if (optionText.includes('integrate with')) {
      chatMessages.value.push({
        id: `a-${Date.now()}`,
        sender: 'agent',
        type: 'text',
        text: `Out of the box, RakanSales connects with WhatsApp Business, Web Chat, Google Calendar, Outlook, Google Meet, and Zoom — plus REST webhooks for custom CRM workflows.\n\nShall we schedule a quick session with ${hostName.value}?`,
        timestamp: formatNowTime(),
        options: ['Yes, book a demo', 'Back to enquiries'],
      });
      return;
    }

    if (simStep.value === 10) {
      const isThursday = optionText.includes('Thursday');
      selectedDayOption.value = isThursday
        ? { label: 'Thursday, Dec 17, 2026', isoDate: '2026-12-17' }
        : { label: 'Tuesday, Dec 15, 2026', isoDate: '2026-12-15' };
      simStep.value = 11;
      const tzShort = timezone.value.split(' ')[0];
      chatMessages.value.push({
        id: `a-${Date.now()}`,
        sender: 'agent',
        type: 'slots',
        text: `Great choice! Here are ${hostName.value}'s open ${duration.value}-minute slots for ${selectedDayOption.value.label} (${tzShort}):`,
        timestamp: formatNowTime(),
        slots: availableSlots.value,
      });
    }
  }, 750);
}

function pickSlot(slot: string) {
  if (isTyping.value) return;
  selectedTimeSlot.value = slot;

  chatMessages.value.push({
    id: `c-${Date.now()}`,
    sender: 'client',
    type: 'text',
    text: `Let's book ${slot} on ${selectedDayOption.value.label}.`,
    timestamp: formatNowTime(),
  });
  scrollToBottom();

  isTyping.value = true;
  simStep.value = 12;

  scheduleReply(() => {
    isTyping.value = false;
    chatMessages.value.push({
      id: `a-${Date.now()}`,
      sender: 'agent',
      type: 'form',
      text: `Holding ${selectedDayOption.value.label} at ${slot} for you. Please enter your name and email so I can send the calendar invitation.`,
      timestamp: formatNowTime(),
    });
  }, 700);
}

function fillDemoContact() {
  clientForm.value = {
    name: 'Jordan Lee',
    email: 'jordan@company.example',
  };
}

function parseSlotTo24Hour(slot: string): { startTime: string; endTime: string } {
  const match = slot.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return { startTime: '10:00', endTime: '10:30' };
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  const startTotal = hours * 60 + mins;
  const endTotal = startTotal + duration.value;
  const fmt = (total: number) => {
    const h = Math.floor(total / 60) % 24;
    const m = total % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };
  return { startTime: fmt(startTotal), endTime: fmt(endTotal) };
}

function confirmBooking() {
  const trimmedName = clientForm.value.name.trim();
  const trimmedEmail = clientForm.value.email.trim();
  if (!trimmedName || !trimmedEmail || isTyping.value) return;

  chatMessages.value.push({
    id: `c-${Date.now()}`,
    sender: 'client',
    type: 'text',
    text: `${trimmedName} — ${trimmedEmail}`,
    timestamp: formatNowTime(),
  });
  scrollToBottom();

  isTyping.value = true;

  scheduleReply(() => {
    isTyping.value = false;
    isSimComplete.value = true;

    const channelInfo = CHANNEL_META[meetingChannel.value];
    let savedId: string | null = null;

    if (saveToCalendar.value) {
      const { startTime, endTime } = parseSlotTo24Hour(selectedTimeSlot.value);
      const slug = meetingName.value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const meetingLinkUrl =
        meetingChannel.value === 'google_meet'
          ? `https://meet.google.com/demo-${slug || 'booking'}`
          : meetingChannel.value === 'zoom'
            ? `https://zoom.us/j/demo-${slug || 'booking'}`
            : meetingChannel.value === 'ms_teams'
              ? `https://teams.microsoft.com/l/meetup-join/demo-${slug || 'booking'}`
              : '';

      const created = store.createAppointment({
        title: `${trimmedName} — ${meetingName.value}`,
        date: selectedDayOption.value.isoDate,
        startTime,
        endTime,
        durationMinutes: duration.value,
        status: 'confirmed',
        assigneeId: hostStaffId.value,
        appointmentTypeId: selectedAppointmentType.value?.id ?? null,
        toInvitees: [{ name: trimmedName, email: trimmedEmail }],
        ccInvitees: [],
        meetingLinkMode: channelInfo.isVideo ? 'auto' : 'none',
        meetingLinkUrl,
        location: channelInfo.label,
        notes: `Booked via AI Booking Simulator (${chatChannel.value}).`,
        attachments: [],
      });
      savedId = created.id;
    }

    chatMessages.value.push({
      id: `a-${Date.now()}`,
      sender: 'agent',
      type: 'success',
      text: `You're all set, ${trimmedName}! Your ${meetingName.value} with ${hostName.value} is confirmed and an invite has been sent to ${trimmedEmail}.`,
      timestamp: formatNowTime(),
      confirmation: {
        title: meetingName.value,
        host: hostName.value,
        dateLabel: selectedDayOption.value.label,
        timeLabel: selectedTimeSlot.value,
        durationMinutes: duration.value,
        channelLabel: channelInfo.label,
        inviteeName: trimmedName,
        inviteeEmail: trimmedEmail,
        savedAppointmentId: savedId,
      },
    });
  }, 850);
}

watch([meetingName, duration, isAiEnabled], () => {
  initSimulation();
});

onMounted(() => {
  if (selectedTypeId.value) {
    applyAppointmentType(selectedTypeId.value);
  }
  initSimulation();
});

onBeforeUnmount(() => {
  clearPendingTimers();
  if (copyTimer) clearTimeout(copyTimer);
});
</script>

<template>
  <div class="h-full overflow-y-auto bg-background">
    <!-- Page Header -->
    <header class="max-w-6xl mx-auto px-6 lg:px-8 pt-6 pb-4">
      <nav
        class="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground"
        aria-label="Breadcrumb"
      >
        <RouterLink
          to="/appointments/booking-pages"
          class="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>Public Booking Page</span>
        </RouterLink>
        <span class="text-border" aria-hidden="true">/</span>
        <RouterLink
          to="/appointments/settings"
          class="hover:text-foreground transition-colors"
        >
          Appointments Settings
        </RouterLink>
      </nav>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold text-foreground tracking-tight">
            AI Booking Simulator
          </h1>
          <p class="text-xs text-muted-foreground mt-1">
            Test how your AI assistant qualifies leads and books appointments directly inside chat.
          </p>
        </div>

        <div class="flex items-center gap-2 self-start sm:self-auto">
          <RouterLink
            to="/appointments/calendar"
            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-border bg-card text-foreground hover:bg-muted transition-colors"
          >
            <CalendarIcon class="w-3.5 h-3.5 text-muted-foreground" />
            <span>Open Calendar</span>
          </RouterLink>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
            @click="initSimulation"
          >
            <RefreshCw class="w-3.5 h-3.5 text-muted-foreground" />
            <span>Reset Simulation</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Two-Column Split -->
    <main class="max-w-6xl mx-auto px-6 lg:px-8 pb-8">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- LEFT COLUMN (5 cols): Simulation Controls Card -->
        <section class="lg:col-span-5 bg-card border border-border rounded-xl p-5 shadow-soft space-y-5">
          <div class="flex items-center justify-between pb-3.5 border-b border-border">
            <div class="flex items-center gap-2">
              <div class="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <SettingsIcon class="w-4 h-4" />
              </div>
              <div>
                <h2 class="text-sm font-semibold text-foreground">Simulation Controls</h2>
                <p class="text-[11px] text-muted-foreground">Host: {{ hostName }}</p>
              </div>
            </div>
            <span
              class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium"
              :class="isAiEnabled ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'"
            >
              <span
                class="w-1.5 h-1.5 rounded-full"
                :class="isAiEnabled ? 'bg-success' : 'bg-muted-foreground'"
              />
              {{ isAiEnabled ? 'AI Active' : 'Paused' }}
            </span>
          </div>

          <!-- Appointment Type Picker -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <label
                for="sim-apt-type"
                class="text-xs font-medium text-foreground"
              >
                Appointment Type
              </label>
              <span
                v-if="selectedAppointmentType"
                class="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full"
                :class="[selectedTypeColor.bgSoft, selectedTypeColor.text]"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="selectedTypeColor.dot" />
                {{ selectedAppointmentType.durationMinutes }}m
              </span>
            </div>
            <select
              id="sim-apt-type"
              v-model="selectedTypeId"
              class="w-full px-3 py-2 text-xs font-medium rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
            >
              <option
                v-for="aptType in store.appointmentTypes"
                :key="aptType.id"
                :value="aptType.id"
              >
                {{ aptType.title }} ({{ aptType.durationMinutes }} mins)
              </option>
            </select>
          </div>

          <!-- Editable Title Override -->
          <div class="space-y-1.5">
            <label
              for="sim-meeting-name"
              class="text-xs font-medium text-foreground block"
            >
              Session Title
            </label>
            <input
              id="sim-meeting-name"
              v-model="meetingName"
              type="text"
              class="w-full px-3 py-2 text-xs font-medium rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
            />
          </div>

          <!-- Quick Overrides Grid: Duration & Channel -->
          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-1.5">
              <label
                for="sim-duration"
                class="text-xs font-medium text-foreground block"
              >
                Duration
              </label>
              <select
                id="sim-duration"
                v-model="duration"
                class="w-full px-3 py-2 text-xs font-medium rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
              >
                <option
                  v-for="opt in DURATION_OPTIONS"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label
                for="sim-channel"
                class="text-xs font-medium text-foreground block"
              >
                Meeting Channel
              </label>
              <select
                id="sim-channel"
                v-model="meetingChannel"
                class="w-full px-3 py-2 text-xs font-medium rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
              >
                <option value="google_meet">Google Meet</option>
                <option value="zoom">Zoom Video</option>
                <option value="ms_teams">Microsoft Teams</option>
                <option value="phone">Phone Call</option>
                <option value="in_person">In-Person</option>
              </select>
            </div>
          </div>

          <!-- Timezone & Chat Surface -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1.5">
              <label
                for="sim-timezone"
                class="text-xs font-medium text-foreground flex items-center gap-1.5"
              >
                <Globe class="w-3.5 h-3.5 text-muted-foreground" />
                <span>Timezone</span>
              </label>
              <select
                id="sim-timezone"
                v-model="timezone"
                class="w-full px-3 py-2 text-xs font-medium rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
              >
                <option v-for="tz in TIMEZONE_OPTIONS" :key="tz" :value="tz">
                  {{ tz }}
                </option>
              </select>
            </div>

            <div class="space-y-1.5">
              <span class="text-xs font-medium text-foreground flex items-center gap-1.5">
                <MessageSquare class="w-3.5 h-3.5 text-muted-foreground" />
                <span>Chat Channel</span>
              </span>
              <div class="grid grid-cols-2 gap-1 p-1 rounded-lg bg-muted border border-border">
                <button
                  v-for="ch in (['WhatsApp', 'Web Chat'] as ChatChannel[])"
                  :key="ch"
                  type="button"
                  class="px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer"
                  :class="
                    chatChannel === ch
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  "
                  @click="chatChannel = ch"
                >
                  {{ ch }}
                </button>
              </div>
            </div>
          </div>

          <!-- AI Auto-Booking Toggle & System Prompt -->
          <div class="pt-3 border-t border-border space-y-3">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <Sparkles class="w-4 h-4 text-primary shrink-0" />
                <div>
                  <div class="text-xs font-semibold text-foreground">AI Auto-Booking</div>
                  <p class="text-[11px] text-muted-foreground">
                    Qualify leads and reserve slots directly in chat
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="isAiEnabled"
                aria-label="Toggle AI Auto-Booking"
                class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
                :class="isAiEnabled ? 'bg-primary' : 'bg-input'"
                @click="isAiEnabled = !isAiEnabled"
              >
                <span
                  class="inline-block h-4 w-4 rounded-full bg-card border border-border transition-transform"
                  :class="isAiEnabled ? 'translate-x-4' : 'translate-x-0.5'"
                />
              </button>
            </div>

            <div v-if="isAiEnabled" class="space-y-1.5">
              <label
                for="sim-prompt"
                class="text-xs font-medium text-foreground block"
              >
                AI System Prompt
              </label>
              <textarea
                id="sim-prompt"
                v-model="aiSystemPrompt"
                rows="3"
                class="w-full px-3 py-2 text-xs rounded-lg border border-input bg-background text-foreground leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring resize-none transition-colors"
              />
            </div>

            <!-- Save to calendar option -->
            <label class="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
              <input
                v-model="saveToCalendar"
                type="checkbox"
                class="rounded border-input accent-primary cursor-pointer"
              />
              <span>Create booking in workspace Calendar on confirmation</span>
            </label>
          </div>

          <!-- Shareable Booking Link -->
          <div class="pt-3 border-t border-border space-y-2">
            <label
              for="sim-share-link"
              class="text-xs font-medium text-foreground flex items-center gap-1.5"
            >
              <Link2 class="w-3.5 h-3.5 text-muted-foreground" />
              <span>Shareable Booking Link</span>
            </label>
            <div class="flex items-center gap-2">
              <input
                id="sim-share-link"
                type="text"
                readonly
                :value="shareableLink"
                class="flex-1 min-w-0 px-3 py-2 text-xs rounded-lg border border-border bg-muted/50 text-muted-foreground font-mono truncate focus:outline-none select-all"
              />
              <button
                type="button"
                class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
                @click="copyLink"
              >
                <Check v-if="copySuccess" class="w-3.5 h-3.5 text-success" />
                <Copy v-else class="w-3.5 h-3.5 text-muted-foreground" />
                <span>{{ copySuccess ? 'Copied' : 'Copy' }}</span>
              </button>
            </div>
          </div>

          <!-- Reset Action -->
          <button
            type="button"
            class="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-border bg-muted/40 text-foreground hover:bg-muted transition-colors cursor-pointer"
            @click="initSimulation"
          >
            <RefreshCw class="w-3.5 h-3.5 text-muted-foreground" />
            <span>Reset Simulation</span>
          </button>
        </section>

        <!-- RIGHT COLUMN (7 cols): Interactive AI Chat Simulator -->
        <section
          class="lg:col-span-7 bg-card border border-border rounded-xl shadow-soft overflow-hidden flex flex-col min-h-[600px] lg:h-[680px]"
        >
          <!-- Chat Header -->
          <div class="px-5 py-3.5 border-b border-border bg-card flex items-center justify-between gap-3 shrink-0">
            <div class="flex items-center gap-3 min-w-0">
              <div class="relative shrink-0">
                <div class="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                  <Bot class="w-4 h-4" />
                </div>
                <span
                  class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-card"
                  :class="isAiEnabled ? 'bg-success' : 'bg-muted-foreground'"
                />
              </div>
              <div class="min-w-0">
                <div class="text-sm font-semibold text-foreground truncate">
                  RakanSales AI
                </div>
                <div class="text-[11px] text-muted-foreground truncate">
                  {{ isAiEnabled ? 'Online · Auto-booking enabled' : 'Online · Manual handoff mode' }}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <span class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-muted text-muted-foreground border border-border">
                <MessageSquare class="w-3 h-3" />
                <span>{{ chatChannel }}</span>
              </span>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-border bg-background text-foreground hover:bg-muted transition-colors cursor-pointer"
                @click="initSimulation"
              >
                <RefreshCw class="w-3 h-3 text-muted-foreground" />
                <span>Restart</span>
              </button>
            </div>
          </div>

          <!-- Chat Thread -->
          <div
            ref="chatContainerRef"
            class="flex-1 p-5 overflow-y-auto bg-muted/20 space-y-4 custom-scrollbar"
          >
            <!-- Session Context Pill -->
            <div class="flex justify-center">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border text-[11px] text-muted-foreground">
                <span class="w-1.5 h-1.5 rounded-full" :class="selectedTypeColor.dot" />
                <span class="font-medium text-foreground">{{ meetingName }}</span>
                <span>·</span>
                <span>{{ duration }}m</span>
                <span>·</span>
                <span>{{ CHANNEL_META[meetingChannel].label }}</span>
              </div>
            </div>

            <div v-for="msg in chatMessages" :key="msg.id" class="space-y-2.5">
              <!-- Message Row -->
              <div
                class="flex items-end gap-2.5"
                :class="msg.sender === 'client' ? 'justify-end' : 'justify-start'"
              >
                <div
                  v-if="msg.sender === 'agent'"
                  class="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0"
                >
                  <Bot class="w-3.5 h-3.5" />
                </div>

                <div
                  class="max-w-[82%] space-y-1"
                  :class="msg.sender === 'client' ? 'items-end flex flex-col' : 'items-start flex flex-col'"
                >
                  <div
                    class="rounded-2xl px-4 py-2.5 text-xs leading-relaxed"
                    :class="
                      msg.sender === 'agent'
                        ? 'bg-muted text-foreground border border-border/60 rounded-bl-sm'
                        : 'bg-primary text-primary-foreground rounded-br-sm font-medium'
                    "
                  >
                    <p class="whitespace-pre-line">{{ msg.text }}</p>
                  </div>
                  <span class="text-[10px] text-muted-foreground px-1">
                    {{ msg.sender === 'agent' ? 'RakanSales AI' : 'Prospect' }} · {{ msg.timestamp }}
                  </span>
                </div>

                <div
                  v-if="msg.sender === 'client'"
                  class="w-7 h-7 rounded-full bg-info/10 border border-info/20 text-info flex items-center justify-center shrink-0"
                >
                  <User class="w-3.5 h-3.5" />
                </div>
              </div>

              <!-- Quick Reply Pills -->
              <div
                v-if="msg.options && msg.options.length"
                class="flex flex-wrap justify-end gap-2 pl-9"
              >
                <button
                  v-for="opt in msg.options"
                  :key="opt"
                  type="button"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-card text-primary border border-primary/30 hover:bg-primary/10 transition-colors cursor-pointer"
                  @click="selectOption(opt)"
                >
                  <span>{{ opt }}</span>
                  <ArrowRight class="w-3 h-3" />
                </button>
              </div>

              <!-- Selectable Time Slot Grid -->
              <div
                v-if="msg.slots && msg.slots.length && !selectedTimeSlot"
                class="flex justify-end pl-9"
              >
                <div class="w-full max-w-sm bg-card border border-border rounded-xl p-4 shadow-soft space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-semibold text-foreground">
                      Select a time slot
                    </span>
                    <span class="text-[11px] text-muted-foreground">
                      {{ selectedDayOption.label }}
                    </span>
                  </div>
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      v-for="slot in msg.slots"
                      :key="slot"
                      type="button"
                      class="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium border border-border bg-background text-foreground hover:border-primary hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
                      @click="pickSlot(slot)"
                    >
                      <Clock class="w-3 h-3 text-muted-foreground" />
                      <span>{{ slot }}</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Inline Contact Capture Form -->
              <div
                v-if="msg.type === 'form' && !isSimComplete"
                class="flex justify-end pl-9"
              >
                <form
                  class="w-full max-w-sm bg-card border border-border rounded-xl p-4 shadow-soft space-y-3"
                  @submit.prevent="confirmBooking"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-semibold text-foreground">
                      Contact Details
                    </span>
                    <button
                      type="button"
                      class="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                      @click="fillDemoContact"
                    >
                      Fill demo details
                    </button>
                  </div>

                  <div class="space-y-2.5">
                    <div class="space-y-1">
                      <label class="text-[11px] font-medium text-muted-foreground block">
                        Full Name
                      </label>
                      <input
                        v-model="clientForm.name"
                        type="text"
                        placeholder="Jordan Lee"
                        autocomplete="off"
                        class="w-full px-3 py-1.5 text-xs rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                    <div class="space-y-1">
                      <label class="text-[11px] font-medium text-muted-foreground block">
                        Work Email
                      </label>
                      <input
                        v-model="clientForm.email"
                        type="email"
                        placeholder="jordan@company.example"
                        autocomplete="off"
                        class="w-full px-3 py-1.5 text-xs rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    :disabled="!clientForm.name.trim() || !clientForm.email.trim()"
                    class="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                  >
                    <CalendarCheck2 class="w-3.5 h-3.5" />
                    <span>Confirm Appointment</span>
                  </button>
                </form>
              </div>

              <!-- Confirmation Card -->
              <div
                v-if="msg.type === 'success' && msg.confirmation"
                class="pl-9"
              >
                <div class="max-w-md bg-card border border-success/30 rounded-xl overflow-hidden shadow-soft">
                  <div class="px-4 py-2.5 bg-success/10 border-b border-success/20 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 text-success">
                      <CheckCircle2 class="w-4 h-4 shrink-0" />
                      <span class="text-xs font-semibold">Appointment Confirmed</span>
                    </div>
                    <span
                      v-if="msg.confirmation.savedAppointmentId"
                      class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-card text-success border border-success/20"
                    >
                      Synced to Calendar
                    </span>
                  </div>

                  <div class="p-4 space-y-2.5 text-xs">
                    <div class="font-semibold text-foreground">
                      {{ msg.confirmation.title }}
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
                      <div class="flex items-center gap-1.5">
                        <CalendarIcon class="w-3.5 h-3.5 shrink-0" />
                        <span>{{ msg.confirmation.dateLabel }}</span>
                      </div>
                      <div class="flex items-center gap-1.5">
                        <Clock class="w-3.5 h-3.5 shrink-0" />
                        <span>{{ msg.confirmation.timeLabel }} ({{ msg.confirmation.durationMinutes }}m)</span>
                      </div>
                      <div class="flex items-center gap-1.5">
                        <Video v-if="CHANNEL_META[meetingChannel].isVideo" class="w-3.5 h-3.5 shrink-0" />
                        <Phone v-else-if="meetingChannel === 'phone'" class="w-3.5 h-3.5 shrink-0" />
                        <MapPin v-else class="w-3.5 h-3.5 shrink-0" />
                        <span>{{ msg.confirmation.channelLabel }}</span>
                      </div>
                      <div class="flex items-center gap-1.5">
                        <User class="w-3.5 h-3.5 shrink-0" />
                        <span>Host: {{ msg.confirmation.host }}</span>
                      </div>
                    </div>

                    <div class="pt-2.5 border-t border-border flex items-center justify-between gap-2">
                      <span class="text-[11px] text-muted-foreground truncate">
                        Invite sent to {{ msg.confirmation.inviteeEmail }}
                      </span>
                      <RouterLink
                        to="/appointments/calendar"
                        class="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline shrink-0"
                      >
                        <span>View in Calendar</span>
                        <ArrowRight class="w-3 h-3" />
                      </RouterLink>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Typing Indicator -->
            <div v-if="isTyping" class="flex items-end gap-2.5">
              <div class="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                <Bot class="w-3.5 h-3.5" />
              </div>
              <div class="bg-muted border border-border/60 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" />
                <span class="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:0.15s]" />
                <span class="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:0.3s]" />
              </div>
            </div>
          </div>

          <!-- Chat Footer -->
          <div class="px-5 py-3 border-t border-border bg-card flex items-center justify-between gap-3 text-xs text-muted-foreground shrink-0">
            <span class="truncate">
              Simulated prospect view — use quick replies above to test the flow.
            </span>
            <button
              type="button"
              class="inline-flex items-center gap-1 text-primary hover:underline font-medium shrink-0 cursor-pointer"
              @click="initSimulation"
            >
              <RefreshCw class="w-3 h-3" />
              <span>Restart</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 9999px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: var(--muted-foreground);
}
</style>
