<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import {
  useAppointmentsStore,
  APPOINTMENT_COLORS,
  type CalendarAppointment,
  type AppointmentStatus,
  type AppointmentColorKey,
} from '@/stores/appointments';
import {
  X,
  Calendar as CalendarIcon,
  Clock,
  Video,
  Copy,
  Check,
  ExternalLink,
  MapPin,
  Users,
  FileText,
  Paperclip,
  Pencil,
  Trash2,
  Tag,
} from 'lucide-vue-next';

const props = defineProps<{
  open: boolean;
  appointment: CalendarAppointment | null;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'edit', appointment: CalendarAppointment): void;
  (e: 'delete', appointment: CalendarAppointment): void;
  (e: 'status-change', payload: { id: string; status: AppointmentStatus }): void;
  (e: 'copy-link', url: string): void;
}>();

const store = useAppointmentsStore();

const copiedLink = ref(false);
const confirmingDelete = ref(false);

watch(
  () => [props.open, props.appointment?.id],
  () => {
    copiedLink.value = false;
    confirmingDelete.value = false;
  }
);

// Always read live appointment from store so status/edit updates reflect immediately
const liveAppointment = computed<CalendarAppointment | null>(() => {
  if (!props.appointment) return null;
  return store.appointments.find((a) => a.id === props.appointment!.id) ?? props.appointment;
});

const assignee = computed(() =>
  liveAppointment.value ? store.getStaffById(liveAppointment.value.assigneeId) : undefined
);

const appointmentType = computed(() =>
  liveAppointment.value?.appointmentTypeId
    ? store.getAppointmentTypeById(liveAppointment.value.appointmentTypeId)
    : undefined
);

const accentColorKey = computed<AppointmentColorKey>(() => {
  if (!liveAppointment.value) return 'primary';
  const tracked = store.trackedCalendars.find(
    (c) => c.staffId === liveAppointment.value!.assigneeId
  );
  if (tracked) return tracked.color;
  if (appointmentType.value) return appointmentType.value.color;
  return assignee.value?.color ?? 'primary';
});

const colorMeta = computed(() => APPOINTMENT_COLORS[accentColorKey.value]);

const STATUS_OPTIONS: {
  value: AppointmentStatus;
  label: string;
  activeClass: string;
  dotClass: string;
}[] = [
  {
    value: 'confirmed',
    label: 'Confirmed',
    activeClass: 'bg-success/15 text-success border-success/40',
    dotClass: 'bg-success',
  },
  {
    value: 'scheduled',
    label: 'Scheduled',
    activeClass: 'bg-info/15 text-info border-info/40',
    dotClass: 'bg-info',
  },
  {
    value: 'in_progress',
    label: 'In Progress',
    activeClass: 'bg-warning/15 text-warning border-warning/40',
    dotClass: 'bg-warning',
  },
  {
    value: 'completed',
    label: 'Completed',
    activeClass: 'bg-primary/15 text-primary border-primary/40',
    dotClass: 'bg-primary',
  },
  {
    value: 'no_show',
    label: 'No Show',
    activeClass: 'bg-accent-orange/15 text-accent-orange border-accent-orange/40',
    dotClass: 'bg-accent-orange',
  },
  {
    value: 'cancelled',
    label: 'Cancelled',
    activeClass: 'bg-destructive/15 text-destructive border-destructive/40',
    dotClass: 'bg-destructive',
  },
];

const formattedDate = computed(() => {
  if (!liveAppointment.value) return '';
  const [y, m, d] = liveAppointment.value.date.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
});

function formatDuration(mins: number): string {
  if (mins <= 0) return '0 min';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr${h > 1 ? 's' : ''}`;
  return `${h}h ${m}m`;
}

function formatFileSize(sizeKb: number): string {
  if (sizeKb >= 1024) return `${(sizeKb / 1024).toFixed(1)} MB`;
  return `${sizeKb} KB`;
}

function handleStatusClick(newStatus: AppointmentStatus) {
  if (!liveAppointment.value || liveAppointment.value.status === newStatus) return;
  store.updateAppointment(liveAppointment.value.id, { status: newStatus });
  emit('status-change', { id: liveAppointment.value.id, status: newStatus });
}

async function handleCopyLink() {
  if (!liveAppointment.value?.meetingLinkUrl) return;
  try {
    await navigator.clipboard.writeText(liveAppointment.value.meetingLinkUrl);
  } catch {
    // Clipboard may be unavailable in non-secure context
  }
  copiedLink.value = true;
  emit('copy-link', liveAppointment.value.meetingLinkUrl);
  window.setTimeout(() => {
    copiedLink.value = false;
  }, 2000);
}

function handleConfirmDelete() {
  if (!liveAppointment.value) return;
  const target = liveAppointment.value;
  store.deleteAppointment(target.id);
  emit('delete', target);
  emit('close');
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) {
    emit('close');
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open && liveAppointment"
      class="fixed inset-0 z-[90] flex justify-end bg-foreground/40 backdrop-blur-[1px]"
      @click.self="emit('close')"
    >
      <aside
        class="w-full max-w-md h-full bg-card border-l border-border shadow-xl flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-appointment-title"
      >
        <!-- Semantic Color Header Stripe -->
        <div class="h-1.5 w-full shrink-0" :class="colorMeta.bar"></div>

        <!-- Drawer Header -->
        <div class="px-5 pt-4 pb-3.5 border-b border-border shrink-0">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 space-y-1.5">
              <div v-if="appointmentType" class="flex items-center gap-1.5">
                <span
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border"
                  :class="[
                    APPOINTMENT_COLORS[appointmentType.color].bgSoft,
                    APPOINTMENT_COLORS[appointmentType.color].text,
                    APPOINTMENT_COLORS[appointmentType.color].border,
                  ]"
                >
                  <Tag class="w-3 h-3" />
                  {{ appointmentType.title }}
                </span>
              </div>
              <h2
                id="drawer-appointment-title"
                class="text-base font-semibold text-foreground leading-snug break-words"
              >
                {{ liveAppointment.title }}
              </h2>
            </div>
            <button
              type="button"
              class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
              aria-label="Close drawer"
              @click="emit('close')"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Date & Time Summary -->
          <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            <span class="inline-flex items-center gap-1.5 text-foreground font-medium">
              <CalendarIcon class="w-3.5 h-3.5 text-muted-foreground" />
              {{ formattedDate }}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <Clock class="w-3.5 h-3.5 text-muted-foreground" />
              <span>{{ liveAppointment.startTime }} – {{ liveAppointment.endTime }}</span>
              <span class="px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground text-[11px] font-medium">
                {{ formatDuration(liveAppointment.durationMinutes) }}
              </span>
            </span>
          </div>
        </div>

        <!-- Scrollable Body -->
        <div class="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <!-- 1-Click Status Switcher -->
          <div class="space-y-2">
            <h3 class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Status
            </h3>
            <div class="grid grid-cols-3 gap-1.5">
              <button
                v-for="opt in STATUS_OPTIONS"
                :key="opt.value"
                type="button"
                class="flex items-center justify-center gap-1.5 h-8 px-2 rounded-lg border text-[11px] font-medium transition-colors"
                :class="
                  liveAppointment.status === opt.value
                    ? opt.activeClass
                    : 'border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted/50'
                "
                @click="handleStatusClick(opt.value)"
              >
                <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="opt.dotClass"></span>
                <span class="truncate">{{ opt.label }}</span>
              </button>
            </div>
          </div>

          <!-- Meeting Link Card -->
          <div
            v-if="liveAppointment.meetingLinkUrl"
            class="rounded-lg border border-border bg-muted/30 p-3 space-y-2.5"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <div class="w-7 h-7 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Video class="w-3.5 h-3.5" />
                </div>
                <div class="min-w-0">
                  <div class="text-xs font-medium text-foreground">Online Meeting</div>
                  <div class="text-[11px] text-muted-foreground truncate">
                    {{ liveAppointment.meetingLinkUrl }}
                  </div>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-background text-xs font-medium text-foreground hover:bg-muted transition-colors"
                @click="handleCopyLink"
              >
                <Check v-if="copiedLink" class="w-3.5 h-3.5 text-success" />
                <Copy v-else class="w-3.5 h-3.5 text-muted-foreground" />
                <span>{{ copiedLink ? 'Copied' : 'Copy Link' }}</span>
              </button>
              <a
                :href="liveAppointment.meetingLinkUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity"
              >
                <span>Join</span>
                <ExternalLink class="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <!-- Location -->
          <div v-if="liveAppointment.location" class="space-y-1.5">
            <h3 class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Location
            </h3>
            <div class="flex items-center gap-2 text-xs text-foreground">
              <MapPin class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span>{{ liveAppointment.location }}</span>
            </div>
          </div>

          <!-- Assignee Card -->
          <div v-if="assignee" class="space-y-1.5">
            <h3 class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Assignee
            </h3>
            <div class="flex items-center gap-3 p-2.5 rounded-lg border border-border bg-background">
              <div
                class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                :class="[colorMeta.bgSoft, colorMeta.text]"
              >
                {{ assignee.initials }}
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5">
                  <span class="text-xs font-semibold text-foreground truncate">
                    {{ assignee.name }}
                  </span>
                  <span
                    v-if="assignee.isCurrentUser"
                    class="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-medium"
                  >
                    You
                  </span>
                </div>
                <div class="text-[11px] text-muted-foreground truncate">
                  {{ assignee.role }} · {{ assignee.teamName }}
                </div>
              </div>
            </div>
          </div>

          <!-- Invitees -->
          <div class="space-y-2">
            <h3 class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Users class="w-3.5 h-3.5" />
              Invitees ({{ liveAppointment.toInvitees.length + liveAppointment.ccInvitees.length }})
            </h3>

            <div
              v-if="liveAppointment.toInvitees.length === 0 && liveAppointment.ccInvitees.length === 0"
              class="text-xs text-muted-foreground"
            >
              No invitees added.
            </div>

            <div v-else class="space-y-2">
              <div v-if="liveAppointment.toInvitees.length > 0" class="space-y-1">
                <div class="text-[11px] font-medium text-muted-foreground">To</div>
                <div class="flex flex-wrap gap-1.5">
                  <span
                    v-for="inv in liveAppointment.toInvitees"
                    :key="inv.email"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground text-[11px]"
                  >
                    <span class="font-medium">{{ inv.name || inv.email }}</span>
                    <span v-if="inv.name" class="text-muted-foreground">· {{ inv.email }}</span>
                  </span>
                </div>
              </div>

              <div v-if="liveAppointment.ccInvitees.length > 0" class="space-y-1">
                <div class="text-[11px] font-medium text-muted-foreground">Cc</div>
                <div class="flex flex-wrap gap-1.5">
                  <span
                    v-for="inv in liveAppointment.ccInvitees"
                    :key="inv.email"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-[11px]"
                  >
                    <span class="font-medium text-foreground">{{ inv.name || inv.email }}</span>
                    <span v-if="inv.name">· {{ inv.email }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Notes -->
          <div class="space-y-1.5">
            <h3 class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <FileText class="w-3.5 h-3.5" />
              Notes
            </h3>
            <div class="rounded-lg border border-border bg-muted/20 p-3 text-xs text-foreground whitespace-pre-wrap leading-relaxed">
              {{ liveAppointment.notes || 'No notes provided.' }}
            </div>
          </div>

          <!-- Attachments -->
          <div v-if="liveAppointment.attachments.length > 0" class="space-y-2">
            <h3 class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Paperclip class="w-3.5 h-3.5" />
              Attachments ({{ liveAppointment.attachments.length }})
            </h3>
            <div class="space-y-1.5">
              <div
                v-for="(file, idx) in liveAppointment.attachments"
                :key="`${file.name}-${idx}`"
                class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-border bg-background text-xs"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <Paperclip class="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span class="text-foreground truncate">{{ file.name }}</span>
                </div>
                <span class="text-[11px] text-muted-foreground shrink-0">
                  {{ formatFileSize(file.sizeKb) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Sticky Footer -->
        <div class="px-5 py-3.5 border-t border-border bg-muted/20 shrink-0">
          <div v-if="!confirmingDelete" class="flex items-center justify-between gap-2.5">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-destructive/40 bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/15 transition-colors"
              @click="confirmingDelete = true"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity"
              @click="emit('edit', liveAppointment)"
            >
              <Pencil class="w-3.5 h-3.5" />
              <span>Edit Appointment</span>
            </button>
          </div>

          <div v-else class="flex items-center justify-between gap-2">
            <span class="text-xs font-medium text-destructive">Delete this appointment?</span>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="h-8 px-3 rounded-lg border border-border bg-background text-xs font-medium text-foreground hover:bg-muted transition-colors"
                @click="confirmingDelete = false"
              >
                Cancel
              </button>
              <button
                type="button"
                class="h-8 px-3 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium hover:opacity-90 transition-opacity"
                @click="handleConfirmDelete"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </Teleport>
</template>
