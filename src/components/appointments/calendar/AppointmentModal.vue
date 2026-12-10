<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { RouterLink } from 'vue-router';
import {
  useAppointmentsStore,
  type CalendarAppointment,
  type AppointmentInvitee,
  type AppointmentAttachment,
  type AppointmentStatus,
} from '@/stores/appointments';
import {
  X,
  Calendar as CalendarIcon,
  Clock,
  Video,
  Link2,
  MapPin,
  Paperclip,
  Plus,
  Trash2,
  AlertTriangle,
  Users,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Sparkles,
  FileText,
} from 'lucide-vue-next';

const props = defineProps<{
  open: boolean;
  appointment?: CalendarAppointment | null;
  initialDate?: string;
  initialStartTime?: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'saved', payload: { appointment: CalendarAppointment; isEdit: boolean }): void;
}>();

const store = useAppointmentsStore();

const MOCK_CONTACTS: AppointmentInvitee[] = [
  { name: 'Liam Chen', email: 'liam.chen@northstar-auto.example' },
  { name: 'Siti Rahman', email: 'siti.rahman@vervebuild.example' },
  { name: 'Nadia Lim', email: 'nadia.lim@vervebuild.example' },
  { name: 'Dr. Vikram Nair', email: 'vikram.nair@meridianclinic.example' },
  { name: 'Ethan Koh', email: 'ethan.koh@harborfreight.example' },
  { name: 'Maya Yusuf', email: 'maya.yusuf@brightpark.example' },
  { name: 'Owen Tan', email: 'owen.tan@solarisgrid.example' },
  { name: 'Clara Ong', email: 'clara.ong@crestrealty.example' },
];

const SAMPLE_ATTACHMENTS: AppointmentAttachment[] = [
  { name: 'Product_Overview_Deck.pdf', sizeKb: 1840 },
  { name: 'Commercial_Proposal_2026.pdf', sizeKb: 960 },
  { name: 'Onboarding_Checklist.docx', sizeKb: 420 },
];

const isEditMode = computed(() => Boolean(props.appointment));

const defaultAssigneeId = computed(
  () => store.staff.find((s) => s.isCurrentUser)?.id ?? store.staff[0]?.id ?? 'st-alex'
);

// Form state
const title = ref('');
const appointmentTypeId = ref<string>('');
const date = ref('2026-12-10');
const startTime = ref('10:00');
const endTime = ref('10:30');
const durationMinutes = ref(30);
const status = ref<AppointmentStatus>('scheduled');
const assigneeId = ref('st-alex');
const toInvitees = ref<AppointmentInvitee[]>([]);
const ccInvitees = ref<AppointmentInvitee[]>([]);
const showCcSection = ref(false);
const toInput = ref('');
const ccInput = ref('');
const meetingLinkMode = ref<'auto' | 'custom' | 'none'>('auto');
const meetingLinkUrl = ref('');
const location = ref('Google Meet');
const notes = ref('');
const attachments = ref<AppointmentAttachment[]>([]);
const formError = ref('');
const fileInputRef = ref<HTMLInputElement | null>(null);

// Progressive Disclosure accordion state
const notesExpanded = ref(false);
const extrasExpanded = ref(false);

// Helpers
function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
}

function minutesToTime(totalMins: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMins));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function formatDuration(mins: number): string {
  if (mins <= 0) return '0 min';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr${h > 1 ? 's' : ''}`;
  return `${h}h ${m}m`;
}

function formatFileSize(sizeKb: number): string {
  if (sizeKb >= 1024) {
    return `${(sizeKb / 1024).toFixed(1)} MB`;
  }
  return `${sizeKb} KB`;
}

const selectedAssignee = computed(() => store.getStaffById(assigneeId.value));
const selectedType = computed(() =>
  appointmentTypeId.value ? store.getAppointmentTypeById(appointmentTypeId.value) : undefined
);

const assigneeHasMeetingIntegration = computed(
  () => Boolean(selectedAssignee.value?.hasMeetingIntegration)
);

const autoMeetingProviderLabel = computed(() => {
  const provider = selectedAssignee.value?.meetingProvider ?? store.defaultMeetingTool?.id ?? 'google_meet';
  if (provider === 'ms_teams') return 'Microsoft Teams';
  if (provider === 'zoom') return 'Zoom';
  return 'Google Meet';
});

const autoMeetingPreviewUrl = computed(() => {
  const slug =
    (title.value || 'meeting')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 14) || 'sync';
  const provider = selectedAssignee.value?.meetingProvider ?? store.defaultMeetingTool?.id ?? 'google_meet';
  if (provider === 'ms_teams') return `https://teams.microsoft.com/l/meetup-join/demo-${slug}`;
  if (provider === 'zoom') return `https://zoom.us/j/demo-${slug}`;
  return `https://meet.google.com/demo-${slug}`;
});

const totalInvitees = computed(() => toInvitees.value.length + ccInvitees.value.length);

const availableQuickContacts = computed(() => {
  const existing = new Set([
    ...toInvitees.value.map((i) => i.email.toLowerCase()),
    ...ccInvitees.value.map((i) => i.email.toLowerCase()),
  ]);
  return MOCK_CONTACTS.filter((c) => !existing.has(c.email.toLowerCase())).slice(0, 3);
});

const computedDurationLabel = computed(() => formatDuration(durationMinutes.value));

const notesSummaryBadge = computed(() => {
  const trimmed = notes.value.trim();
  if (!trimmed) return '';
  return trimmed.length > 26 ? `${trimmed.slice(0, 26)}…` : trimmed;
});

const extrasSummaryBadge = computed(() => {
  const parts: string[] = [];
  if (meetingLinkMode.value !== 'none' && location.value.trim() && location.value.trim() !== autoMeetingProviderLabel.value) {
    parts.push(location.value.trim().slice(0, 18));
  }
  if (attachments.value.length > 0) {
    parts.push(`${attachments.value.length} ${attachments.value.length === 1 ? 'file' : 'files'}`);
  }
  return parts.join(' · ');
});

// Initialize form whenever modal opens
watch(
  () => [props.open, props.appointment, props.initialDate, props.initialStartTime] as const,
  ([isOpen]) => {
    if (!isOpen) return;
    formError.value = '';
    toInput.value = '';
    ccInput.value = '';

    if (props.appointment) {
      const apt = props.appointment;
      title.value = apt.title.slice(0, 30);
      appointmentTypeId.value = apt.appointmentTypeId ?? '';
      date.value = apt.date;
      startTime.value = apt.startTime;
      endTime.value = apt.endTime;
      durationMinutes.value = apt.durationMinutes;
      status.value = apt.status;
      assigneeId.value = apt.assigneeId;
      toInvitees.value = apt.toInvitees.map((i) => ({ ...i }));
      ccInvitees.value = apt.ccInvitees.map((i) => ({ ...i }));
      showCcSection.value = apt.ccInvitees.length > 0;
      meetingLinkMode.value = apt.meetingLinkMode;
      meetingLinkUrl.value = apt.meetingLinkUrl;
      location.value = apt.location;
      notes.value = apt.notes;
      attachments.value = apt.attachments.map((a) => ({ ...a }));

      // Auto-expand accordions on Edit if populated
      notesExpanded.value = Boolean(apt.notes.trim());
      extrasExpanded.value =
        apt.attachments.length > 0 ||
        (apt.meetingLinkMode !== 'none' &&
          Boolean(apt.location.trim()) &&
          apt.location.trim() !== 'Google Meet' &&
          apt.location.trim() !== 'Microsoft Teams' &&
          apt.location.trim() !== 'Zoom');
    } else {
      const defaultDate = props.initialDate || '2026-12-10';
      const defaultStart = props.initialStartTime || '10:00';
      title.value = '';
      appointmentTypeId.value = '';
      date.value = defaultDate;
      startTime.value = defaultStart;
      durationMinutes.value = 30;
      endTime.value = minutesToTime(timeToMinutes(defaultStart) + 30);
      status.value = 'scheduled';
      assigneeId.value = defaultAssigneeId.value;
      toInvitees.value = [];
      ccInvitees.value = [];
      showCcSection.value = false;
      meetingLinkMode.value = 'auto';
      meetingLinkUrl.value = '';
      location.value = 'Google Meet';
      notes.value = '';
      attachments.value = [];

      // Collapsed by default on Create
      notesExpanded.value = false;
      extrasExpanded.value = false;
    }
  },
  { immediate: true }
);

// Smart Sync when user changes Appointment Type
function handleTypeChange() {
  const type = selectedType.value;
  if (!type) return;

  // 1. Sync duration & endTime
  durationMinutes.value = type.durationMinutes;
  endTime.value = minutesToTime(timeToMinutes(startTime.value) + type.durationMinutes);

  // 2. Sync assigneeId if individual or team scope
  if (type.scope === 'individual' && type.staffId) {
    assigneeId.value = type.staffId;
  } else if (type.scope === 'team' && type.teamId) {
    const team = store.getTeamById(type.teamId);
    if (team && !team.memberIds.includes(assigneeId.value) && team.memberIds.length > 0) {
      assigneeId.value = team.memberIds[0];
    }
  }

  // 3. Sync meetingLinkMode based on type.includesMeetingLink & assignee integration
  const assignee = store.getStaffById(assigneeId.value);
  if (!type.includesMeetingLink) {
    meetingLinkMode.value = 'none';
    meetingLinkUrl.value = '';
    if (location.value === 'Google Meet' || location.value === 'Microsoft Teams' || location.value === 'Zoom') {
      location.value = '';
    }
  } else if (assignee?.hasMeetingIntegration) {
    meetingLinkMode.value = 'auto';
    meetingLinkUrl.value = '';
    if (!location.value || location.value === 'Google Meet' || location.value === 'Microsoft Teams' || location.value === 'Zoom') {
      location.value = autoMeetingProviderLabel.value;
    }
  } else {
    meetingLinkMode.value = 'custom';
    if (location.value === 'Google Meet' || location.value === 'Microsoft Teams' || location.value === 'Zoom') {
      location.value = '';
    }
  }
}

// Smart Sync when user changes Assignee
function handleAssigneeChange() {
  const assignee = selectedAssignee.value;
  if (!assignee) return;
  if (meetingLinkMode.value === 'auto' && !assignee.hasMeetingIntegration) {
    meetingLinkMode.value = 'custom';
    if (location.value === 'Google Meet' || location.value === 'Microsoft Teams' || location.value === 'Zoom') {
      location.value = '';
    }
  } else if (meetingLinkMode.value === 'auto' && assignee.hasMeetingIntegration) {
    if (!location.value || location.value === 'Google Meet' || location.value === 'Microsoft Teams' || location.value === 'Zoom') {
      location.value = autoMeetingProviderLabel.value;
    }
  }
}

function handleStartTimeChange() {
  const startMins = timeToMinutes(startTime.value);
  endTime.value = minutesToTime(startMins + Math.max(15, durationMinutes.value));
}

function handleEndTimeChange() {
  const startMins = timeToMinutes(startTime.value);
  const endMins = timeToMinutes(endTime.value);
  if (endMins > startMins) {
    durationMinutes.value = endMins - startMins;
  } else {
    durationMinutes.value = 15;
    endTime.value = minutesToTime(startMins + 15);
  }
}

function setMeetingMode(mode: 'auto' | 'custom' | 'none') {
  if (mode === 'auto' && !assigneeHasMeetingIntegration.value) {
    meetingLinkMode.value = 'custom';
    return;
  }
  meetingLinkMode.value = mode;
  if (mode === 'auto') {
    if (!location.value || location.value === 'Google Meet' || location.value === 'Microsoft Teams' || location.value === 'Zoom') {
      location.value = autoMeetingProviderLabel.value;
    }
  } else if (mode === 'none') {
    meetingLinkUrl.value = '';
    if (location.value === 'Google Meet' || location.value === 'Microsoft Teams' || location.value === 'Zoom') {
      location.value = '';
    }
  }
}

function addInvitee(target: 'to' | 'cc', rawValue?: string, name?: string) {
  if (totalInvitees.value >= 20) return;
  const val = (rawValue ?? (target === 'to' ? toInput.value : ccInput.value)).trim();
  if (!val) return;

  const email = val.includes('@') ? val : `${val.toLowerCase().replace(/\s+/g, '.')}@client.example`;
  const list = target === 'to' ? toInvitees.value : ccInvitees.value;
  if (list.some((i) => i.email.toLowerCase() === email.toLowerCase())) {
    if (target === 'to') toInput.value = '';
    else ccInput.value = '';
    return;
  }

  list.push({
    name: name || (val.includes('@') ? undefined : val),
    email,
  });

  if (!rawValue) {
    if (target === 'to') toInput.value = '';
    else ccInput.value = '';
  }
}

function removeInvitee(target: 'to' | 'cc', email: string) {
  if (target === 'to') {
    toInvitees.value = toInvitees.value.filter((i) => i.email !== email);
  } else {
    ccInvitees.value = ccInvitees.value.filter((i) => i.email !== email);
  }
}

function triggerFilePicker() {
  fileInputRef.value?.click();
}

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  if (!input.files) return;
  for (const file of Array.from(input.files)) {
    if (attachments.value.length >= 10) break;
    attachments.value.push({
      name: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
    });
  }
  input.value = '';
}

function addSampleAttachment() {
  if (attachments.value.length >= 10) return;
  const existingNames = new Set(attachments.value.map((a) => a.name));
  const nextSample =
    SAMPLE_ATTACHMENTS.find((s) => !existingNames.has(s.name)) ?? {
      name: `Meeting_Brief_${attachments.value.length + 1}.pdf`,
      sizeKb: 640,
    };
  attachments.value.push({ ...nextSample });
}

function removeAttachment(idx: number) {
  attachments.value.splice(idx, 1);
}

function handleSubmit() {
  const trimmedTitle = title.value.trim();
  if (!trimmedTitle) {
    formError.value = 'Please enter an appointment title.';
    return;
  }
  if (!date.value) {
    formError.value = 'Please select a date.';
    return;
  }
  if (
    meetingLinkMode.value === 'custom' &&
    meetingLinkUrl.value.trim() &&
    !/^https?:\/\//i.test(meetingLinkUrl.value.trim())
  ) {
    formError.value = 'Custom meeting URL must start with http:// or https://';
    return;
  }

  if (toInput.value.trim()) addInvitee('to');
  if (ccInput.value.trim()) addInvitee('cc');

  const finalMeetingUrl =
    meetingLinkMode.value === 'auto'
      ? autoMeetingPreviewUrl.value
      : meetingLinkMode.value === 'custom'
        ? meetingLinkUrl.value.trim()
        : '';

  const payload: Omit<CalendarAppointment, 'id'> = {
    title: trimmedTitle.slice(0, 30),
    date: date.value,
    startTime: startTime.value,
    endTime: endTime.value,
    durationMinutes: durationMinutes.value,
    status: status.value,
    assigneeId: assigneeId.value,
    appointmentTypeId: appointmentTypeId.value || null,
    toInvitees: toInvitees.value.map((i) => ({ ...i })),
    ccInvitees: ccInvitees.value.map((i) => ({ ...i })),
    meetingLinkMode: meetingLinkMode.value,
    meetingLinkUrl: finalMeetingUrl,
    location: location.value.trim(),
    notes: notes.value.trim(),
    attachments: attachments.value.map((a) => ({ ...a })),
  };

  if (props.appointment) {
    store.updateAppointment(props.appointment.id, payload);
    emit('saved', {
      appointment: { ...payload, id: props.appointment.id },
      isEdit: true,
    });
  } else {
    const created = store.createAppointment(payload);
    emit('saved', { appointment: created, isEdit: false });
  }
  emit('close');
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-[1px] p-4"
      @click.self="emit('close')"
    >
      <div
        class="w-full max-w-lg max-h-[90vh] flex flex-col bg-card border border-border rounded-xl shadow-lg overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="appointment-modal-title"
      >
        <!-- Header -->
        <div class="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border shrink-0">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <CalendarIcon class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <h2 id="appointment-modal-title" class="text-sm font-semibold text-foreground leading-tight">
                {{ isEditMode ? 'Edit Appointment' : 'Schedule New Appointment' }}
              </h2>
              <p class="text-[11px] text-muted-foreground mt-0.5 truncate">
                {{ isEditMode ? 'Update schedule essentials or optional details.' : 'Fill the essentials below — optional details can be added anytime.' }}
              </p>
            </div>
          </div>
          <button
            type="button"
            class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
            aria-label="Close modal"
            @click="emit('close')"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Body -->
        <form class="flex-1 overflow-y-auto px-5 py-4 space-y-4" @submit.prevent="handleSubmit">
          <!-- Validation error -->
          <div
            v-if="formError"
            class="flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/30 text-xs text-destructive"
          >
            <AlertTriangle class="w-4 h-4 shrink-0" />
            <span>{{ formError }}</span>
          </div>

          <!-- ==================== SECTION 1: CORE ESSENTIALS ==================== -->
          <div class="space-y-3.5">
            <!-- 1. Hero Title Input -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label for="apt-title" class="text-xs font-medium text-foreground">
                  Appointment Title <span class="text-destructive">*</span>
                </label>
                <span
                  class="text-[11px] tabular-nums"
                  :class="title.length >= 28 ? 'text-warning font-medium' : 'text-muted-foreground'"
                >
                  {{ title.length }}/30
                </span>
              </div>
              <input
                id="apt-title"
                v-model="title"
                type="text"
                maxlength="30"
                required
                placeholder="e.g. Northstar Auto — CRM Demo"
                class="w-full h-10 px-3 text-sm font-medium bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <!-- 2. Appointment Type | Assignee (2-col) -->
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="apt-type" class="block text-xs font-medium text-foreground mb-1">
                  Appointment Type
                </label>
                <select
                  id="apt-type"
                  v-model="appointmentTypeId"
                  class="w-full h-9 px-2.5 text-xs bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  @change="handleTypeChange"
                >
                  <option value="">Custom</option>
                  <option
                    v-for="type in store.appointmentTypes"
                    :key="type.id"
                    :value="type.id"
                  >
                    {{ type.title }} ({{ type.durationMinutes }}m)
                  </option>
                </select>
              </div>

              <div>
                <div class="flex items-center justify-between mb-1">
                  <label for="apt-assignee" class="text-xs font-medium text-foreground">
                    Assignee
                  </label>
                  <span
                    class="inline-flex items-center gap-1 text-[10px] font-medium"
                    :class="assigneeHasMeetingIntegration ? 'text-success' : 'text-muted-foreground'"
                    :title="assigneeHasMeetingIntegration ? 'Video meeting integration connected' : 'No video integration connected'"
                  >
                    <span
                      class="w-1.5 h-1.5 rounded-full"
                      :class="assigneeHasMeetingIntegration ? 'bg-success' : 'bg-warning'"
                    ></span>
                    {{ assigneeHasMeetingIntegration ? 'Video ready' : 'No video' }}
                  </span>
                </div>
                <select
                  id="apt-assignee"
                  v-model="assigneeId"
                  class="w-full h-9 px-2.5 text-xs bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  @change="handleAssigneeChange"
                >
                  <option
                    v-for="member in store.staff"
                    :key="member.id"
                    :value="member.id"
                  >
                    {{ member.name }}{{ member.isCurrentUser ? ' (you)' : '' }}
                  </option>
                </select>
              </div>
            </div>

            <!-- 3. Unified "When" Strip -->
            <div class="bg-muted/40 border border-border rounded-lg p-2.5 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Clock class="w-3 h-3" />
                  When
                </span>
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-card border border-border text-[11px] font-semibold text-foreground tabular-nums">
                  {{ computedDurationLabel }}
                </span>
              </div>
              <div class="grid grid-cols-12 gap-2">
                <div class="col-span-5">
                  <input
                    id="apt-date"
                    v-model="date"
                    type="date"
                    required
                    aria-label="Appointment date"
                    class="w-full h-8 px-2 text-xs bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div class="col-span-3">
                  <input
                    id="apt-start"
                    v-model="startTime"
                    type="time"
                    aria-label="Start time"
                    class="w-full h-8 px-2 text-xs bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    @change="handleStartTimeChange"
                  />
                </div>
                <div class="col-span-1 flex items-center justify-center text-xs text-muted-foreground">
                  –
                </div>
                <div class="col-span-3">
                  <input
                    id="apt-end"
                    v-model="endTime"
                    type="time"
                    aria-label="End time"
                    class="w-full h-8 px-2 text-xs bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    @change="handleEndTimeChange"
                  />
                </div>
              </div>
            </div>

            <!-- 4. Attendees (To + inline + Cc toggle) -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-xs font-medium text-foreground flex items-center gap-1.5">
                  <Users class="w-3.5 h-3.5 text-muted-foreground" />
                  Attendees
                  <span class="text-[11px] font-normal text-muted-foreground">({{ totalInvitees }}/20)</span>
                </label>
                <button
                  type="button"
                  class="text-[11px] font-medium text-primary hover:underline"
                  @click="showCcSection = !showCcSection"
                >
                  {{ showCcSection ? 'Hide Cc' : '+ Cc' }}
                </button>
              </div>

              <!-- To Input -->
              <div class="flex gap-1.5">
                <input
                  v-model="toInput"
                  type="text"
                  placeholder="Add attendee email or name..."
                  :disabled="totalInvitees >= 20"
                  class="flex-1 h-8 px-2.5 text-xs bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  @keydown.enter.prevent="addInvitee('to')"
                />
                <button
                  type="button"
                  :disabled="!toInput.trim() || totalInvitees >= 20"
                  class="h-8 px-3 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium hover:bg-muted disabled:opacity-50 transition-colors"
                  @click="addInvitee('to')"
                >
                  Add
                </button>
              </div>

              <!-- To Chips -->
              <div v-if="toInvitees.length > 0" class="flex flex-wrap gap-1.5">
                <span
                  v-for="inv in toInvitees"
                  :key="inv.email"
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-[11px]"
                >
                  <span class="font-medium">{{ inv.name || inv.email }}</span>
                  <button
                    type="button"
                    class="text-muted-foreground hover:text-destructive"
                    @click="removeInvitee('to', inv.email)"
                  >
                    <X class="w-3 h-3" />
                  </button>
                </span>
              </div>

              <!-- Quick-pick demo contacts -->
              <div v-if="availableQuickContacts.length > 0 && totalInvitees < 20" class="flex items-center gap-1.5 flex-wrap">
                <span class="text-[10px] text-muted-foreground">Quick add:</span>
                <button
                  v-for="contact in availableQuickContacts"
                  :key="contact.email"
                  type="button"
                  class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-muted/50 border border-border text-[10px] text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
                  @click="addInvitee('to', contact.email, contact.name)"
                >
                  <Plus class="w-2.5 h-2.5" />
                  {{ contact.name }}
                </button>
              </div>

              <!-- Conditional Cc Row -->
              <div v-if="showCcSection" class="pt-1.5 space-y-1.5">
                <div class="flex gap-1.5">
                  <input
                    v-model="ccInput"
                    type="text"
                    placeholder="Cc email or colleague..."
                    :disabled="totalInvitees >= 20"
                    class="flex-1 h-8 px-2.5 text-xs bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    @keydown.enter.prevent="addInvitee('cc')"
                  />
                  <button
                    type="button"
                    :disabled="!ccInput.trim() || totalInvitees >= 20"
                    class="h-8 px-3 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium hover:bg-muted disabled:opacity-50 transition-colors"
                    @click="addInvitee('cc')"
                  >
                    Add Cc
                  </button>
                </div>

                <div v-if="ccInvitees.length > 0" class="flex flex-wrap gap-1.5">
                  <span
                    v-for="inv in ccInvitees"
                    :key="inv.email"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[11px]"
                  >
                    <span>Cc: {{ inv.name || inv.email }}</span>
                    <button
                      type="button"
                      class="hover:text-destructive"
                      @click="removeInvitee('cc', inv.email)"
                    >
                      <X class="w-3 h-3" />
                    </button>
                  </span>
                </div>
              </div>
            </div>

            <!-- 5. Meeting Mode Compact Segmented Strip -->
            <div class="space-y-2">
              <label class="block text-xs font-medium text-foreground">
                Meeting Mode
              </label>
              <div class="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-muted border border-border">
                <button
                  type="button"
                  class="flex items-center justify-center gap-1.5 h-7 px-2 rounded-md text-xs font-medium transition-colors"
                  :class="
                    meetingLinkMode === 'auto'
                      ? 'bg-card text-primary shadow-soft'
                      : !assigneeHasMeetingIntegration
                        ? 'text-muted-foreground opacity-50 cursor-not-allowed'
                        : 'text-muted-foreground hover:text-foreground'
                  "
                  :disabled="!assigneeHasMeetingIntegration"
                  @click="setMeetingMode('auto')"
                >
                  <Sparkles class="w-3.5 h-3.5 shrink-0" />
                  <span class="truncate">Auto Video</span>
                </button>

                <button
                  type="button"
                  class="flex items-center justify-center gap-1.5 h-7 px-2 rounded-md text-xs font-medium transition-colors"
                  :class="
                    meetingLinkMode === 'custom'
                      ? 'bg-card text-primary shadow-soft'
                      : 'text-muted-foreground hover:text-foreground'
                  "
                  @click="setMeetingMode('custom')"
                >
                  <Link2 class="w-3.5 h-3.5 shrink-0" />
                  <span class="truncate">Custom Link</span>
                </button>

                <button
                  type="button"
                  class="flex items-center justify-center gap-1.5 h-7 px-2 rounded-md text-xs font-medium transition-colors"
                  :class="
                    meetingLinkMode === 'none'
                      ? 'bg-card text-primary shadow-soft'
                      : 'text-muted-foreground hover:text-foreground'
                  "
                  @click="setMeetingMode('none')"
                >
                  <MapPin class="w-3.5 h-3.5 shrink-0" />
                  <span class="truncate">In-Person</span>
                </button>
              </div>

              <!-- Auto Video Preview Badge -->
              <div
                v-if="meetingLinkMode === 'auto' && assigneeHasMeetingIntegration"
                class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-success/10 border border-success/25 text-[11px]"
              >
                <div class="flex items-center gap-1.5 min-w-0">
                  <Video class="w-3.5 h-3.5 text-success shrink-0" />
                  <span class="text-foreground font-medium shrink-0">{{ autoMeetingProviderLabel }}</span>
                  <span class="text-muted-foreground truncate">{{ autoMeetingPreviewUrl }}</span>
                </div>
                <span class="text-[10px] font-semibold uppercase text-success shrink-0">Auto</span>
              </div>

              <!-- Warning when assignee lacks video integration -->
              <div
                v-if="!assigneeHasMeetingIntegration && meetingLinkMode !== 'none'"
                class="flex items-start gap-2 p-2.5 rounded-lg bg-warning/10 border border-warning/30 text-[11px]"
              >
                <AlertTriangle class="w-3.5 h-3.5 text-warning shrink-0 mt-0.5" />
                <p class="text-muted-foreground leading-snug">
                  <span class="font-medium text-foreground">{{ selectedAssignee?.name }}</span> has no connected video app. Paste a custom link below or connect one in
                  <RouterLink
                    to="/appointments/settings?tab=integrations"
                    class="inline-flex items-center gap-0.5 text-primary font-medium hover:underline"
                    @click="emit('close')"
                  >
                    Settings
                    <ExternalLink class="w-2.5 h-2.5" />
                  </RouterLink>.
                </p>
              </div>

              <!-- Custom URL Input (ONLY when Custom Link selected) -->
              <div v-if="meetingLinkMode === 'custom'">
                <input
                  v-model="meetingLinkUrl"
                  type="url"
                  placeholder="https://meet.google.com/... or https://zoom.us/j/..."
                  class="w-full h-8 px-2.5 text-xs bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <!-- Inline Location Input (ONLY when In-Person selected) -->
              <div v-if="meetingLinkMode === 'none'" class="relative">
                <MapPin class="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  v-model="location"
                  type="text"
                  placeholder="Enter office address, meeting room, or venue..."
                  class="w-full h-8 pl-8 pr-2.5 text-xs bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
          </div>

          <!-- ==================== SECTION 2: OPTIONAL DETAILS ACCORDIONS ==================== -->
          <div class="pt-1 space-y-2 border-t border-border">
            <div class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground pt-1">
              Optional Details
            </div>

            <!-- Accordion 1: Notes & Agenda -->
            <div class="rounded-lg border border-border bg-background overflow-hidden">
              <button
                type="button"
                class="w-full flex items-center justify-between gap-2 px-3 py-2 text-left hover:bg-muted/40 transition-colors"
                @click="notesExpanded = !notesExpanded"
              >
                <span class="flex items-center gap-2 min-w-0">
                  <ChevronDown v-if="notesExpanded" class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <ChevronRight v-else class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <FileText class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span class="text-xs font-medium text-foreground">Notes & Agenda</span>
                </span>
                <span
                  v-if="notesSummaryBadge && !notesExpanded"
                  class="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium truncate max-w-[180px]"
                >
                  {{ notesSummaryBadge }}
                </span>
                <span v-else-if="!notesExpanded" class="text-[11px] text-muted-foreground">
                  Optional
                </span>
              </button>

              <div v-if="notesExpanded" class="px-3 pb-3 pt-1 border-t border-border/60">
                <textarea
                  id="apt-notes"
                  v-model="notes"
                  rows="3"
                  placeholder="Add meeting agenda, deal context, or preparation notes..."
                  class="w-full px-2.5 py-2 text-xs bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                ></textarea>
              </div>
            </div>

            <!-- Accordion 2: Location & Attachments -->
            <div class="rounded-lg border border-border bg-background overflow-hidden">
              <button
                type="button"
                class="w-full flex items-center justify-between gap-2 px-3 py-2 text-left hover:bg-muted/40 transition-colors"
                @click="extrasExpanded = !extrasExpanded"
              >
                <span class="flex items-center gap-2 min-w-0">
                  <ChevronDown v-if="extrasExpanded" class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <ChevronRight v-else class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <Paperclip class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span class="text-xs font-medium text-foreground">
                    {{ meetingLinkMode === 'none' ? 'Attachments' : 'Location & Attachments' }}
                  </span>
                </span>
                <span
                  v-if="extrasSummaryBadge && !extrasExpanded"
                  class="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium truncate max-w-[180px]"
                >
                  {{ extrasSummaryBadge }}
                </span>
                <span v-else-if="!extrasExpanded" class="text-[11px] text-muted-foreground">
                  Optional
                </span>
              </button>

              <div v-if="extrasExpanded" class="px-3 pb-3 pt-2 border-t border-border/60 space-y-3">
                <!-- Location (when not In-Person, since In-Person shows Location inline above) -->
                <div v-if="meetingLinkMode !== 'none'">
                  <label for="apt-location" class="block text-[11px] font-medium text-muted-foreground mb-1">
                    Location Label
                  </label>
                  <div class="relative">
                    <MapPin class="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="apt-location"
                      v-model="location"
                      type="text"
                      placeholder="e.g. Google Meet, Conference Room B"
                      class="w-full h-8 pl-8 pr-2.5 text-xs bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>

                <!-- Attachments -->
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-medium text-muted-foreground">
                      Attachments ({{ attachments.length }}/10)
                    </span>
                    <div class="flex items-center gap-2">
                      <input
                        ref="fileInputRef"
                        type="file"
                        multiple
                        class="hidden"
                        @change="handleFileSelect"
                      />
                      <button
                        type="button"
                        :disabled="attachments.length >= 10"
                        class="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline disabled:opacity-50"
                        @click="triggerFilePicker"
                      >
                        <Plus class="w-3 h-3" />
                        Upload
                      </button>
                      <span class="text-border">|</span>
                      <button
                        type="button"
                        :disabled="attachments.length >= 10"
                        class="text-[11px] font-medium text-muted-foreground hover:text-foreground disabled:opacity-50"
                        @click="addSampleAttachment"
                      >
                        + Sample file
                      </button>
                    </div>
                  </div>

                  <div v-if="attachments.length > 0" class="space-y-1.5">
                    <div
                      v-for="(file, idx) in attachments"
                      :key="`${file.name}-${idx}`"
                      class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-muted/40 border border-border text-xs"
                    >
                      <div class="flex items-center gap-2 min-w-0">
                        <Paperclip class="w-3 h-3 text-muted-foreground shrink-0" />
                        <span class="text-foreground truncate">{{ file.name }}</span>
                        <span class="text-[10px] text-muted-foreground shrink-0">{{ formatFileSize(file.sizeKb) }}</span>
                      </div>
                      <button
                        type="button"
                        class="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
                        title="Remove attachment"
                        @click="removeAttachment(idx)"
                      >
                        <Trash2 class="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>

        <!-- Footer -->
        <div class="flex items-center justify-end gap-2 px-5 py-3 border-t border-border bg-muted/20 shrink-0">
          <button
            type="button"
            class="h-8 px-3.5 rounded-lg border border-border bg-background text-xs font-medium text-foreground hover:bg-muted transition-colors"
            @click="emit('close')"
          >
            Cancel
          </button>
          <button
            type="button"
            class="h-8 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity"
            @click="handleSubmit"
          >
            {{ isEditMode ? 'Save Changes' : 'Create Appointment' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
