<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from 'vue';
import {
  X,
  FileText,
  Users,
  CalendarClock,
  Globe,
  User,
  Check,
  AlertTriangle,
  Plus,
  Trash2,
  CopyCheck,
  Video,
  MapPin,
  Link2,
} from 'lucide-vue-next';
import {
  useAppointmentsStore,
  APPOINTMENT_COLORS,
  APPOINTMENT_COLOR_LIST,
  DAY_LABELS,
  DURATION_OPTIONS,
  createDefaultAvailability,
  type AppointmentType,
  type AppointmentColorKey,
  type AssignmentScope,
  type RoundRobinStrategy,
  type DayKey,
  type DayAvailability,
} from '@/stores/appointments';

const props = defineProps<{
  open: boolean;
  editingItem: AppointmentType | null;
  defaultScope?: AssignmentScope;
}>();

const emit = defineEmits<{
  close: [];
  saved: [payload: { mode: 'create' | 'edit'; title: string }];
}>();

const store = useAppointmentsStore();

type DrawerTab = 'basics' | 'assignment' | 'availability';
const activeTab = ref<DrawerTab>('basics');
const slugTouched = ref(false);
const titleError = ref('');

const bufferOptions = [0, 5, 10, 15, 30];

const form = ref<{
  title: string;
  description: string;
  durationMinutes: number;
  color: AppointmentColorKey;
  active: boolean;
  scope: AssignmentScope;
  teamId: string;
  staffId: string;
  roundRobinEnabled: boolean;
  roundRobinStrategy: RoundRobinStrategy;
  visibleInPublicBooking: boolean;
  includesMeetingLink: boolean;
  bufferBeforeMinutes: number;
  bufferAfterMinutes: number;
  bookingSlug: string;
  availability: Record<DayKey, DayAvailability>;
}>({
  title: '',
  description: '',
  durationMinutes: 30,
  color: 'blue',
  active: true,
  scope: 'general',
  teamId: store.teams[0]?.id ?? '',
  staffId: store.staff[0]?.id ?? '',
  roundRobinEnabled: true,
  roundRobinStrategy: 'equal',
  visibleInPublicBooking: true,
  includesMeetingLink: true,
  bufferBeforeMinutes: 5,
  bufferAfterMinutes: 10,
  bookingSlug: '',
  availability: createDefaultAvailability('09:00', '17:00'),
});

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

watch(
  () => [props.open, props.editingItem, props.defaultScope] as const,
  ([isOpen]) => {
    if (!isOpen) return;
    activeTab.value = 'basics';
    titleError.value = '';

    if (props.editingItem) {
      slugTouched.value = true;
      form.value = {
        title: props.editingItem.title,
        description: props.editingItem.description,
        durationMinutes: props.editingItem.durationMinutes,
        color: props.editingItem.color,
        active: props.editingItem.active,
        scope: props.editingItem.scope,
        teamId: props.editingItem.teamId ?? store.teams[0]?.id ?? '',
        staffId: props.editingItem.staffId ?? store.staff[0]?.id ?? '',
        roundRobinEnabled: props.editingItem.roundRobinEnabled,
        roundRobinStrategy: props.editingItem.roundRobinStrategy,
        visibleInPublicBooking: props.editingItem.visibleInPublicBooking,
        includesMeetingLink: props.editingItem.includesMeetingLink,
        bufferBeforeMinutes: props.editingItem.bufferBeforeMinutes,
        bufferAfterMinutes: props.editingItem.bufferAfterMinutes,
        bookingSlug: props.editingItem.bookingSlug,
        availability: JSON.parse(JSON.stringify(props.editingItem.availability)),
      };
    } else {
      slugTouched.value = false;
      const initialScope = props.defaultScope ?? 'general';
      form.value = {
        title: '',
        description: '',
        durationMinutes: 30,
        color: 'blue',
        active: true,
        scope: initialScope,
        teamId: store.teams[0]?.id ?? '',
        staffId: store.staff[0]?.id ?? '',
        roundRobinEnabled: initialScope !== 'individual',
        roundRobinStrategy: 'equal',
        visibleInPublicBooking: true,
        includesMeetingLink: true,
        bufferBeforeMinutes: 5,
        bufferAfterMinutes: 10,
        bookingSlug: '',
        availability: createDefaultAvailability('09:00', '17:00'),
      };
    }
  },
  { immediate: true }
);

watch(
  () => form.value.title,
  (val) => {
    if (titleError.value && val.trim()) titleError.value = '';
    if (!slugTouched.value) {
      form.value.bookingSlug = slugify(val);
    }
  }
);

const selectedStaff = computed(() => store.getStaffById(form.value.staffId));
const selectedTeam = computed(() => store.getTeamById(form.value.teamId));

const teamMissingIntegrationStaff = computed(() => {
  if (!selectedTeam.value) return [];
  return selectedTeam.value.memberIds
    .map((id) => store.getStaffById(id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m && !m.hasMeetingIntegration));
});

function addSlot(day: DayKey) {
  const dayData = form.value.availability[day];
  const lastEnd = dayData.slots[dayData.slots.length - 1]?.end ?? '12:00';
  const nextStart = lastEnd < '13:00' ? '14:00' : '17:30';
  const nextEnd = lastEnd < '13:00' ? '18:00' : '19:00';
  dayData.slots.push({ start: nextStart, end: nextEnd });
}

function removeSlot(day: DayKey, index: number) {
  const dayData = form.value.availability[day];
  if (dayData.slots.length > 1) {
    dayData.slots.splice(index, 1);
  }
}

function applyMondayToWeekdays() {
  const mon = form.value.availability.mon;
  const targets: DayKey[] = ['tue', 'wed', 'thu', 'fri'];
  targets.forEach((d) => {
    form.value.availability[d] = {
      enabled: mon.enabled,
      slots: JSON.parse(JSON.stringify(mon.slots)),
    };
  });
}

function handleSubmit() {
  const cleanTitle = form.value.title.trim();
  if (!cleanTitle) {
    titleError.value = 'Please enter a title for this appointment type.';
    activeTab.value = 'basics';
    return;
  }

  const finalSlug = slugify(form.value.bookingSlug) || slugify(cleanTitle) || `booking-${Date.now()}`;

  const payload: Omit<AppointmentType, 'id' | 'bookingsThisMonth'> = {
    title: cleanTitle,
    description: form.value.description.trim(),
    durationMinutes: form.value.durationMinutes,
    color: form.value.color,
    active: form.value.active,
    scope: form.value.scope,
    teamId: form.value.scope === 'team' ? form.value.teamId : undefined,
    staffId: form.value.scope === 'individual' ? form.value.staffId : undefined,
    roundRobinEnabled: form.value.scope === 'individual' ? false : form.value.roundRobinEnabled,
    roundRobinStrategy: form.value.roundRobinStrategy,
    visibleInPublicBooking: form.value.visibleInPublicBooking,
    includesMeetingLink: form.value.includesMeetingLink,
    bufferBeforeMinutes: form.value.bufferBeforeMinutes,
    bufferAfterMinutes: form.value.bufferAfterMinutes,
    bookingSlug: finalSlug,
    availability: JSON.parse(JSON.stringify(form.value.availability)),
  };

  if (props.editingItem) {
    store.updateAppointmentType(props.editingItem.id, payload);
    emit('saved', { mode: 'edit', title: cleanTitle });
  } else {
    store.createAppointmentType(payload);
    emit('saved', { mode: 'create', title: cleanTitle });
  }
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
      v-if="open"
      class="fixed inset-0 z-[90] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apt-type-drawer-title"
    >
      <!-- Backdrop -->
      <div
        class="fixed inset-0 bg-foreground/30 backdrop-blur-[1px] transition-opacity"
        @click="emit('close')"
      />

      <!-- Drawer Panel -->
      <div class="relative z-10 w-full max-w-xl bg-card border-l border-border shadow-2xl flex flex-col h-full">
        <!-- Sticky Top Header -->
        <div class="px-6 py-4 border-b border-border flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2 id="apt-type-drawer-title" class="text-base font-semibold text-foreground">
              {{ editingItem ? 'Edit Appointment Type' : 'Create Appointment Type' }}
            </h2>
            <p class="text-xs text-muted-foreground mt-0.5">
              Configure details, staff assignment, booking behavior, and weekly hours.
            </p>
          </div>
          <button
            type="button"
            class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            @click="emit('close')"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Internal 3-Tab Navigation -->
        <div class="px-6 pt-3 border-b border-border flex items-center gap-1 shrink-0 bg-muted/20">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer -mb-px"
            :class="
              activeTab === 'basics'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            "
            @click="activeTab = 'basics'"
          >
            <FileText class="w-3.5 h-3.5" />
            <span>1. Basics</span>
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer -mb-px"
            :class="
              activeTab === 'assignment'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            "
            @click="activeTab = 'assignment'"
          >
            <Users class="w-3.5 h-3.5" />
            <span>2. Assignment & Booking</span>
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer -mb-px"
            :class="
              activeTab === 'availability'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            "
            @click="activeTab = 'availability'"
          >
            <CalendarClock class="w-3.5 h-3.5" />
            <span>3. Availability</span>
          </button>
        </div>

        <!-- Scrollable Body -->
        <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <!-- TAB 1: BASICS -->
          <template v-if="activeTab === 'basics'">
            <!-- Title -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <label class="text-xs font-medium text-foreground">
                  Appointment Title <span class="text-destructive">*</span>
                </label>
                <span class="text-[11px] text-muted-foreground">
                  {{ form.title.length }}/30
                </span>
              </div>
              <input
                v-model="form.title"
                type="text"
                maxlength="30"
                placeholder="e.g. Product Discovery Demo"
                class="w-full px-3 py-2 text-sm bg-background border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                :class="titleError ? 'border-destructive' : 'border-input'"
              />
              <p v-if="titleError" class="text-xs text-destructive">
                {{ titleError }}
              </p>
            </div>

            <!-- Duration -->
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">Duration</label>
              <select
                v-model.number="form.durationMinutes"
                class="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option v-for="opt in DURATION_OPTIONS" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
            </div>

            <!-- Description -->
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">Description</label>
              <textarea
                v-model="form.description"
                rows="3"
                placeholder="Briefly describe what this session covers for customers..."
                class="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>

            <!-- Semantic Color Picker -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-xs font-medium text-foreground">Color Accent</label>
                <span class="text-xs text-muted-foreground">
                  {{ APPOINTMENT_COLORS[form.color].label }}
                </span>
              </div>
              <div class="flex flex-wrap items-center gap-2.5">
                <button
                  v-for="swatch in APPOINTMENT_COLOR_LIST"
                  :key="swatch.key"
                  type="button"
                  :title="swatch.label"
                  class="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                  :class="[
                    swatch.dot,
                    form.color === swatch.key
                      ? 'ring-2 ring-offset-2 ring-offset-card ring-foreground scale-105'
                      : 'opacity-80 hover:opacity-100',
                  ]"
                  @click="form.color = swatch.key"
                >
                  <Check v-if="form.color === swatch.key" class="w-4 h-4 text-primary-foreground" />
                </button>
              </div>
            </div>

            <!-- Buffers -->
            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1.5">
                <label class="text-xs font-medium text-foreground">Buffer Before</label>
                <select
                  v-model.number="form.bufferBeforeMinutes"
                  class="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option v-for="m in bufferOptions" :key="m" :value="m">
                    {{ m === 0 ? 'No buffer' : `${m} minutes` }}
                  </option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="text-xs font-medium text-foreground">Buffer After</label>
                <select
                  v-model.number="form.bufferAfterMinutes"
                  class="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option v-for="m in bufferOptions" :key="m" :value="m">
                    {{ m === 0 ? 'No buffer' : `${m} minutes` }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Active Status Toggle -->
            <div class="p-3.5 rounded-xl bg-muted/40 border border-border flex items-center justify-between gap-3">
              <div>
                <p class="text-xs font-semibold text-foreground">Active Status</p>
                <p class="text-[11px] text-muted-foreground mt-0.5">
                  {{ form.active ? 'Enabled and ready to accept new bookings.' : 'Paused — customers cannot book this type.' }}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="form.active"
                class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                :class="form.active ? 'bg-primary' : 'bg-muted-foreground/30'"
                @click="form.active = !form.active"
              >
                <span
                  class="inline-block h-3.5 w-3.5 transform rounded-full bg-card shadow-soft transition-transform"
                  :class="form.active ? 'translate-x-4.5' : 'translate-x-1'"
                />
              </button>
            </div>
          </template>

          <!-- TAB 2: ASSIGNMENT & BOOKING -->
          <template v-else-if="activeTab === 'assignment'">
            <!-- Scope Visual Radio Cards -->
            <div class="space-y-2">
              <label class="text-xs font-medium text-foreground">Assignment Scope</label>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  class="p-3 rounded-xl border text-left transition-all cursor-pointer"
                  :class="
                    form.scope === 'general'
                      ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                      : 'border-border bg-background hover:border-primary/40'
                  "
                  @click="form.scope = 'general'"
                >
                  <Globe
                    class="w-4 h-4 mb-2"
                    :class="form.scope === 'general' ? 'text-primary' : 'text-muted-foreground'"
                  />
                  <p class="text-xs font-semibold text-foreground">General</p>
                  <p class="text-[11px] text-muted-foreground mt-0.5">All eligible staff</p>
                </button>

                <button
                  type="button"
                  class="p-3 rounded-xl border text-left transition-all cursor-pointer"
                  :class="
                    form.scope === 'team'
                      ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                      : 'border-border bg-background hover:border-primary/40'
                  "
                  @click="form.scope = 'team'"
                >
                  <Users
                    class="w-4 h-4 mb-2"
                    :class="form.scope === 'team' ? 'text-primary' : 'text-muted-foreground'"
                  />
                  <p class="text-xs font-semibold text-foreground">Team</p>
                  <p class="text-[11px] text-muted-foreground mt-0.5">Dedicated squad</p>
                </button>

                <button
                  type="button"
                  class="p-3 rounded-xl border text-left transition-all cursor-pointer"
                  :class="
                    form.scope === 'individual'
                      ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                      : 'border-border bg-background hover:border-primary/40'
                  "
                  @click="form.scope = 'individual'"
                >
                  <User
                    class="w-4 h-4 mb-2"
                    :class="form.scope === 'individual' ? 'text-primary' : 'text-muted-foreground'"
                  />
                  <p class="text-xs font-semibold text-foreground">Individual</p>
                  <p class="text-[11px] text-muted-foreground mt-0.5">Specific staff</p>
                </button>
              </div>
            </div>

            <!-- Scope-Specific Config -->
            <div v-if="form.scope === 'team'" class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">Select Team</label>
              <select
                v-model="form.teamId"
                class="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option v-for="t in store.teams" :key="t.id" :value="t.id">
                  {{ t.name }} ({{ t.memberIds.length }} members)
                </option>
              </select>
            </div>

            <div v-if="form.scope === 'individual'" class="space-y-2">
              <label class="text-xs font-medium text-foreground">Assigned Staff Member</label>
              <select
                v-model="form.staffId"
                class="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option v-for="member in store.staff" :key="member.id" :value="member.id">
                  {{ member.name }} — {{ member.role }}
                </option>
              </select>

              <div
                v-if="selectedStaff"
                class="flex items-center justify-between px-3 py-2 rounded-lg border text-xs"
                :class="
                  selectedStaff.hasMeetingIntegration
                    ? 'bg-success/10 border-success/20 text-success'
                    : 'bg-warning/10 border-warning/20 text-warning'
                "
              >
                <span class="font-medium">{{ selectedStaff.name }}</span>
                <span class="inline-flex items-center gap-1 font-semibold">
                  <Check v-if="selectedStaff.hasMeetingIntegration" class="w-3.5 h-3.5" />
                  <AlertTriangle v-else class="w-3.5 h-3.5" />
                  {{ selectedStaff.hasMeetingIntegration ? 'Online meeting ready' : 'No meeting tool' }}
                </span>
              </div>
            </div>

            <!-- Round-Robin Routing (General & Team) -->
            <div
              v-if="form.scope === 'general' || form.scope === 'team'"
              class="p-4 rounded-xl bg-muted/40 border border-border space-y-3"
            >
              <div class="flex items-center justify-between gap-3">
                <div>
                  <p class="text-xs font-semibold text-foreground">Round-Robin Assignment</p>
                  <p class="text-[11px] text-muted-foreground mt-0.5">
                    Automatically distribute incoming bookings among eligible staff.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="form.roundRobinEnabled"
                  class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                  :class="form.roundRobinEnabled ? 'bg-primary' : 'bg-muted-foreground/30'"
                  @click="form.roundRobinEnabled = !form.roundRobinEnabled"
                >
                  <span
                    class="inline-block h-3.5 w-3.5 transform rounded-full bg-card shadow-soft transition-transform"
                    :class="form.roundRobinEnabled ? 'translate-x-4.5' : 'translate-x-1'"
                  />
                </button>
              </div>

              <div v-if="form.roundRobinEnabled" class="space-y-1.5 pt-2 border-t border-border/60">
                <label class="text-xs font-medium text-foreground">Routing Strategy</label>
                <select
                  v-model="form.roundRobinStrategy"
                  class="w-full px-3 py-2 text-xs bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="equal">Equal Distribution — balance bookings evenly</option>
                  <option value="availability">By Availability — prioritize open calendars</option>
                  <option value="workload">By Workload — assign to fewest active bookings</option>
                </select>
              </div>
            </div>

            <!-- Integration Warning for General / Team -->
            <div
              v-if="
                form.includesMeetingLink &&
                form.scope === 'general' &&
                store.staffWithoutMeetingIntegration.length > 0
              "
              class="p-3 rounded-lg bg-warning/10 border border-warning/20 text-warning text-xs flex items-start gap-2.5"
            >
              <AlertTriangle class="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p class="font-semibold">
                  {{ store.staffWithoutMeetingIntegration.length }} staff members lack a meeting tool
                </p>
                <p class="text-[11px] opacity-90 mt-0.5">
                  {{ store.staffWithoutMeetingIntegration.map((s) => s.name).join(', ') }} won't receive auto-generated video links until connected in Integrations.
                </p>
              </div>
            </div>

            <div
              v-if="
                form.includesMeetingLink &&
                form.scope === 'team' &&
                teamMissingIntegrationStaff.length > 0
              "
              class="p-3 rounded-lg bg-warning/10 border border-warning/20 text-warning text-xs flex items-start gap-2.5"
            >
              <AlertTriangle class="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p class="font-semibold">
                  {{ teamMissingIntegrationStaff.length }} {{ selectedTeam?.name }}
                  {{ teamMissingIntegrationStaff.length === 1 ? 'member lacks' : 'members lack' }} a meeting tool
                </p>
                <p class="text-[11px] opacity-90 mt-0.5">
                  {{ teamMissingIntegrationStaff.map((s) => s.name).join(', ') }} will need a connected provider to generate links automatically.
                </p>
              </div>
            </div>

            <!-- Booking Toggles -->
            <div class="space-y-2.5">
              <div class="p-3.5 rounded-xl bg-muted/40 border border-border flex items-center justify-between gap-3">
                <div>
                  <p class="text-xs font-semibold text-foreground">Visible in public booking page</p>
                  <p class="text-[11px] text-muted-foreground mt-0.5">
                    Show this type on your public booking directory. Disable for invite-only or internal sessions.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="form.visibleInPublicBooking"
                  class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                  :class="form.visibleInPublicBooking ? 'bg-primary' : 'bg-muted-foreground/30'"
                  @click="form.visibleInPublicBooking = !form.visibleInPublicBooking"
                >
                  <span
                    class="inline-block h-3.5 w-3.5 transform rounded-full bg-card shadow-soft transition-transform"
                    :class="form.visibleInPublicBooking ? 'translate-x-4.5' : 'translate-x-1'"
                  />
                </button>
              </div>

              <div class="p-3.5 rounded-xl bg-muted/40 border border-border flex items-center justify-between gap-3">
                <div class="flex items-start gap-2.5">
                  <component
                    :is="form.includesMeetingLink ? Video : MapPin"
                    class="w-4 h-4 text-primary shrink-0 mt-0.5"
                  />
                  <div>
                    <p class="text-xs font-semibold text-foreground">Includes meeting link</p>
                    <p class="text-[11px] text-muted-foreground mt-0.5">
                      {{
                        form.includesMeetingLink
                          ? 'Automatically generate a video conferencing link on confirmation.'
                          : 'In-person or phone appointment — no video link will be generated.'
                      }}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="form.includesMeetingLink"
                  class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                  :class="form.includesMeetingLink ? 'bg-primary' : 'bg-muted-foreground/30'"
                  @click="form.includesMeetingLink = !form.includesMeetingLink"
                >
                  <span
                    class="inline-block h-3.5 w-3.5 transform rounded-full bg-card shadow-soft transition-transform"
                    :class="form.includesMeetingLink ? 'translate-x-4.5' : 'translate-x-1'"
                  />
                </button>
              </div>
            </div>

            <!-- Booking Slug Preview -->
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground flex items-center gap-1.5">
                <Link2 class="w-3.5 h-3.5 text-muted-foreground" />
                <span>Custom Booking Link</span>
              </label>
              <div class="flex items-center rounded-lg border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                <span class="px-3 py-2 text-xs text-muted-foreground bg-muted/60 border-r border-border shrink-0">
                  demo.rakansales.com/book/
                </span>
                <input
                  v-model="form.bookingSlug"
                  type="text"
                  placeholder="product-discovery-demo"
                  class="flex-1 min-w-0 px-2.5 py-2 text-xs bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
                  @input="slugTouched = true"
                />
              </div>
            </div>
          </template>

          <!-- TAB 3: AVAILABILITY -->
          <template v-else>
            <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-muted/40 border border-border">
              <div>
                <p class="text-xs font-semibold text-foreground">Weekly Hours</p>
                <p class="text-[11px] text-muted-foreground">
                  Set available time windows for each day. Add split shifts as needed.
                </p>
              </div>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-card border border-border text-foreground hover:border-primary/40 hover:text-primary transition-colors shrink-0 cursor-pointer"
                @click="applyMondayToWeekdays"
              >
                <CopyCheck class="w-3.5 h-3.5" />
                <span>Apply Monday to Mon–Fri</span>
              </button>
            </div>

            <div class="space-y-2.5">
              <div
                v-for="day in DAY_LABELS"
                :key="day.key"
                class="p-3 rounded-xl border border-border bg-background/60"
              >
                <div class="flex items-start justify-between gap-3">
                  <!-- Day Toggle -->
                  <div class="flex items-center gap-2.5 pt-1 w-28 shrink-0">
                    <button
                      type="button"
                      role="switch"
                      :aria-checked="form.availability[day.key].enabled"
                      class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                      :class="form.availability[day.key].enabled ? 'bg-primary' : 'bg-muted-foreground/30'"
                      @click="form.availability[day.key].enabled = !form.availability[day.key].enabled"
                    >
                      <span
                        class="inline-block h-3.5 w-3.5 transform rounded-full bg-card shadow-soft transition-transform"
                        :class="form.availability[day.key].enabled ? 'translate-x-4.5' : 'translate-x-1'"
                      />
                    </button>
                    <span
                      class="text-xs font-semibold"
                      :class="form.availability[day.key].enabled ? 'text-foreground' : 'text-muted-foreground'"
                    >
                      {{ day.short }}
                    </span>
                  </div>

                  <!-- Slots or Unavailable -->
                  <div v-if="form.availability[day.key].enabled" class="flex-1 space-y-2">
                    <div
                      v-for="(slot, sIdx) in form.availability[day.key].slots"
                      :key="sIdx"
                      class="flex items-center gap-2"
                    >
                      <input
                        v-model="slot.start"
                        type="time"
                        class="px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <span class="text-xs text-muted-foreground">to</span>
                      <input
                        v-model="slot.end"
                        type="time"
                        class="px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <button
                        v-if="form.availability[day.key].slots.length > 1"
                        type="button"
                        title="Remove slot"
                        class="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                        @click="removeSlot(day.key, sIdx)"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      class="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
                      @click="addSlot(day.key)"
                    >
                      <Plus class="w-3 h-3" />
                      <span>Add slot</span>
                    </button>
                  </div>

                  <div v-else class="flex-1 pt-1.5 text-xs text-muted-foreground">
                    Unavailable
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- Sticky Footer -->
        <div class="px-6 py-4 border-t border-border bg-card flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            class="px-4 py-2 rounded-lg text-xs font-medium border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
            @click="emit('close')"
          >
            Cancel
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
            @click="handleSubmit"
          >
            {{ editingItem ? 'Save Changes' : 'Create Appointment Type' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
