<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { RouterLink } from 'vue-router';
import {
  Search,
  Clock,
  Video,
  MapPin,
  Users,
  User,
  Globe,
  AlertTriangle,
  Copy,
  Check,
  ExternalLink,
  Pencil,
  Trash2,
  Files,
  Plus,
  MoreHorizontal,
  CalendarDays,
} from 'lucide-vue-next';
import {
  useAppointmentsStore,
  APPOINTMENT_COLORS,
  DAY_LABELS,
  type AppointmentType,
  type AssignmentScope,
  type DayKey,
} from '@/stores/appointments';

const emit = defineEmits<{
  create: [scope?: AssignmentScope];
  edit: [item: AppointmentType];
  goIntegrations: [];
  notify: [payload: { message: string; type?: 'success' | 'info' | 'warning' }];
}>();

const store = useAppointmentsStore();

const scopeFilter = ref<'all' | AssignmentScope>('all');
const statusFilter = ref<'all' | 'active' | 'paused'>('all');
const searchQuery = ref('');
const copiedId = ref<string | null>(null);
const openMenuId = ref<string | null>(null);
const confirmingDeleteId = ref<string | null>(null);

const scopeCounts = computed(() => {
  const list = store.appointmentTypes;
  return {
    all: list.length,
    general: list.filter((t) => t.scope === 'general').length,
    individual: list.filter((t) => t.scope === 'individual').length,
    team: list.filter((t) => t.scope === 'team').length,
  };
});

const scopeTabs: { id: 'all' | AssignmentScope; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'general', label: 'General' },
  { id: 'individual', label: 'Individual' },
  { id: 'team', label: 'Team' },
];

const filteredTypes = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return store.appointmentTypes.filter((item) => {
    if (scopeFilter.value !== 'all' && item.scope !== scopeFilter.value) return false;
    if (statusFilter.value === 'active' && !item.active) return false;
    if (statusFilter.value === 'paused' && item.active) return false;
    if (!q) return true;

    const staffName = store.getStaffById(item.staffId)?.name.toLowerCase() ?? '';
    const teamName = store.getTeamById(item.teamId)?.name.toLowerCase() ?? '';
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.bookingSlug.toLowerCase().includes(q) ||
      staffName.includes(q) ||
      teamName.includes(q)
    );
  });
});

function getAssignmentLabel(item: AppointmentType): string {
  if (item.scope === 'general') {
    return item.roundRobinEnabled ? 'All Staff (Round-robin)' : 'All Staff';
  }
  if (item.scope === 'individual') {
    return store.getStaffById(item.staffId)?.name ?? 'Unassigned';
  }
  const team = store.getTeamById(item.teamId)?.name ?? 'Team';
  return item.roundRobinEnabled ? `${team} (Round-robin)` : team;
}

function getScopeIcon(scope: AssignmentScope) {
  if (scope === 'general') return Globe;
  if (scope === 'individual') return User;
  return Users;
}

function formatAvailabilitySummary(item: AppointmentType): string {
  const enabledDays = DAY_LABELS.filter((d) => item.availability[d.key as DayKey]?.enabled);
  if (enabledDays.length === 0) return 'No hours set';

  const indices = enabledDays.map((d) => DAY_LABELS.findIndex((x) => x.key === d.key));
  const isContiguous = indices.every((idx, i) => i === 0 || idx === indices[i - 1] + 1);

  let dayPart = '';
  if (enabledDays.length === 1) {
    dayPart = enabledDays[0].short;
  } else if (isContiguous) {
    dayPart = `${enabledDays[0].short}–${enabledDays[enabledDays.length - 1].short}`;
  } else {
    dayPart = enabledDays.map((d) => d.short).join(', ');
  }

  const firstSlots = item.availability[enabledDays[0].key as DayKey]?.slots ?? [];
  const timePart =
    firstSlots.length > 0 ? `${firstSlots[0].start}–${firstSlots[firstSlots.length - 1].end}` : '';

  return timePart ? `${dayPart} · ${timePart}` : dayPart;
}

function getIntegrationWarning(item: AppointmentType): string | null {
  if (!item.includesMeetingLink) return null;

  if (item.scope === 'individual') {
    const member = store.getStaffById(item.staffId);
    if (member && !member.hasMeetingIntegration) {
      return `${member.name} hasn't connected a video tool. Click to open Integrations.`;
    }
    return null;
  }

  if (item.scope === 'team') {
    const team = store.getTeamById(item.teamId);
    if (!team) return null;
    const missing = team.memberIds
      .map((id) => store.getStaffById(id))
      .filter((m) => m && !m.hasMeetingIntegration);
    if (missing.length > 0) {
      return `${missing.length} of ${team.memberIds.length} ${team.name} members haven't connected a video tool. Click to open Integrations.`;
    }
    return null;
  }

  const missingCount = store.staffWithoutMeetingIntegration.length;
  if (missingCount > 0) {
    return `${missingCount} staff ${missingCount === 1 ? "hasn't" : "haven't"} connected a video tool. Click to open Integrations.`;
  }
  return null;
}

function getExceptionBadge(item: AppointmentType): string | null {
  if (!item.active) return 'Paused';
  if (!item.visibleInPublicBooking) return 'Internal only';
  return null;
}

function toggleMenu(id: string) {
  if (openMenuId.value === id) {
    openMenuId.value = null;
    confirmingDeleteId.value = null;
  } else {
    openMenuId.value = id;
    confirmingDeleteId.value = null;
  }
}

function closeMenus() {
  openMenuId.value = null;
  confirmingDeleteId.value = null;
}

function handleDocumentClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null;
  if (!target?.closest('[data-card-menu]')) {
    closeMenus();
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeMenus();
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick);
  document.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick);
  document.removeEventListener('keydown', handleKeydown);
});

function handleToggleActive(item: AppointmentType) {
  const next = !item.active;
  store.updateAppointmentType(item.id, { active: next });
  emit('notify', {
    message: next ? `"${item.title}" is now active` : `"${item.title}" paused`,
    type: next ? 'success' : 'info',
  });
}

function handleDuplicate(item: AppointmentType) {
  const copy = store.duplicateAppointmentType(item.id);
  closeMenus();
  if (copy) {
    emit('notify', {
      message: `Duplicated as "${copy.title}"`,
      type: 'success',
    });
  }
}

function handleDelete(item: AppointmentType) {
  store.deleteAppointmentType(item.id);
  closeMenus();
  emit('notify', {
    message: `Deleted "${item.title}"`,
    type: 'info',
  });
}

async function handleCopyLink(item: AppointmentType) {
  const url = store.getBookingUrl(item.bookingSlug);
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    // Clipboard fallback in non-HTTPS contexts
  }
  copiedId.value = item.id;
  emit('notify', {
    message: `Booking link copied for "${item.title}"`,
    type: 'success',
  });
  setTimeout(() => {
    if (copiedId.value === item.id) {
      copiedId.value = null;
    }
  }, 2000);
}

function handleCreateForCurrentScope() {
  emit('create', scopeFilter.value === 'all' ? 'general' : scopeFilter.value);
}
</script>

<template>
  <div class="space-y-5">
    <!-- Lightweight Filter & Search Toolbar -->
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      <!-- Segmented Scope Filter -->
      <div
        class="inline-flex items-center p-1 bg-muted rounded-lg border border-border/60 self-start overflow-x-auto max-w-full"
        role="tablist"
        aria-label="Filter by assignment scope"
      >
        <button
          v-for="tab in scopeTabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="scopeFilter === tab.id"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer"
          :class="
            scopeFilter === tab.id
              ? 'bg-card text-foreground shadow-soft'
              : 'text-muted-foreground hover:text-foreground'
          "
          @click="scopeFilter = tab.id"
        >
          <span>{{ tab.label }}</span>
          <span
            class="inline-flex items-center justify-center min-w-[18px] h-4.5 px-1.5 rounded-full text-[11px] font-semibold"
            :class="
              scopeFilter === tab.id
                ? 'bg-primary/10 text-primary'
                : 'bg-background/70 text-muted-foreground'
            "
          >
            {{ scopeCounts[tab.id] }}
          </span>
        </button>
      </div>

      <!-- Search + Status Filter -->
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div class="relative flex-1 sm:w-60">
          <Search class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search types, staff, teams..."
            class="w-full pl-8.5 pr-3 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div class="inline-flex items-center p-0.5 bg-muted rounded-lg border border-border/60 self-start sm:self-auto">
          <button
            v-for="st in (['all', 'active', 'paused'] as const)"
            :key="st"
            type="button"
            class="px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer"
            :class="
              statusFilter === st
                ? 'bg-card text-foreground shadow-soft'
                : 'text-muted-foreground hover:text-foreground'
            "
            @click="statusFilter = st"
          >
            {{ st }}
          </button>
        </div>
      </div>
    </div>

    <!-- Clean Typographic Appointment Type Cards Grid -->
    <div v-if="filteredTypes.length > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <article
        v-for="item in filteredTypes"
        :key="item.id"
        class="bg-card border border-border rounded-xl hover:shadow-md hover:border-primary/50 hover:-translate-y-0.5 transition-all duration-150 flex flex-col relative"
      >
        <!-- Top Semantic Color Accent Bar -->
        <div
          class="h-1 w-full rounded-t-xl transition-opacity"
          :class="[APPOINTMENT_COLORS[item.color].bar, item.active ? 'opacity-100' : 'opacity-30']"
        />

        <!-- Card Body -->
        <div class="px-4 pt-4 pb-3.5 flex-1 flex flex-col gap-2.5">
          <!-- Header Row: Title + Warning Icon + Active Switch + Overflow Menu -->
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <h3
                  class="text-sm font-semibold truncate"
                  :class="item.active ? 'text-foreground' : 'text-muted-foreground'"
                >
                  {{ item.title }}
                </h3>
                <span
                  v-if="getExceptionBadge(item)"
                  class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground border border-border shrink-0"
                >
                  {{ getExceptionBadge(item) }}
                </span>
              </div>

              <!-- Duration Badge + Calm Inline Metadata -->
              <div class="mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-muted-foreground">
                <span
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border"
                  :class="[
                    APPOINTMENT_COLORS[item.color].bgSoft,
                    APPOINTMENT_COLORS[item.color].text,
                    APPOINTMENT_COLORS[item.color].border,
                  ]"
                >
                  {{ item.durationMinutes }} min
                </span>
                <span class="inline-flex items-center gap-1">
                  <component :is="item.includesMeetingLink ? Video : MapPin" class="w-3 h-3 shrink-0" />
                  {{ item.includesMeetingLink ? 'Video' : 'In-person' }}
                </span>
                <span aria-hidden="true">·</span>
                <span class="inline-flex items-center gap-1 truncate">
                  <component :is="getScopeIcon(item.scope)" class="w-3 h-3 shrink-0" />
                  {{ getAssignmentLabel(item) }}
                </span>
              </div>
            </div>

            <!-- Right Controls: Warning Tooltip Button + Active Toggle + Overflow Menu -->
            <div class="flex items-center gap-1.5 shrink-0">
              <div v-if="getIntegrationWarning(item)" class="relative group">
                <button
                  type="button"
                  aria-label="Missing video integration warning — open Integrations"
                  class="p-1 rounded-md text-warning hover:bg-warning/10 transition-colors cursor-pointer flex items-center justify-center"
                  @click="emit('goIntegrations')"
                >
                  <AlertTriangle class="w-4 h-4" />
                </button>
                <div
                  role="tooltip"
                  class="pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-150 absolute right-0 top-full mt-1.5 z-30 w-56 bg-popover text-popover-foreground border border-border shadow-md rounded-lg px-2.5 py-2 text-[11px] leading-relaxed"
                >
                  {{ getIntegrationWarning(item) }}
                </div>
              </div>

              <button
                type="button"
                role="switch"
                :aria-checked="item.active"
                :title="item.active ? 'Pause appointment type' : 'Activate appointment type'"
                class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 focus:ring-offset-card"
                :class="item.active ? 'bg-primary' : 'bg-muted-foreground/30'"
                @click="handleToggleActive(item)"
              >
                <span
                  class="inline-block h-3.5 w-3.5 transform rounded-full bg-card shadow-soft transition-transform"
                  :class="item.active ? 'translate-x-4.5' : 'translate-x-1'"
                />
              </button>

              <!-- Overflow Menu -->
              <div class="relative" data-card-menu>
                <button
                  type="button"
                  title="More actions"
                  aria-haspopup="menu"
                  :aria-expanded="openMenuId === item.id"
                  class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  @click.stop="toggleMenu(item.id)"
                >
                  <MoreHorizontal class="w-4 h-4" />
                </button>

                <div
                  v-if="openMenuId === item.id"
                  role="menu"
                  class="absolute right-0 top-full mt-1 z-20 w-48 bg-popover text-popover-foreground border border-border rounded-lg shadow-soft py-1"
                >
                  <RouterLink
                    :to="{ path: '/appointments/booking-pages', query: { type: item.bookingSlug } }"
                    role="menuitem"
                    class="w-full px-3 py-1.5 text-xs text-foreground hover:bg-muted flex items-center gap-2 transition-colors"
                    @click="closeMenus"
                  >
                    <ExternalLink class="w-3.5 h-3.5 text-muted-foreground" />
                    <span>Preview booking page</span>
                  </RouterLink>

                  <button
                    type="button"
                    role="menuitem"
                    class="w-full px-3 py-1.5 text-xs text-foreground hover:bg-muted flex items-center gap-2 transition-colors cursor-pointer text-left"
                    @click="handleDuplicate(item)"
                  >
                    <Files class="w-3.5 h-3.5 text-muted-foreground" />
                    <span>Duplicate</span>
                  </button>

                  <div class="my-1 border-t border-border" />

                  <div v-if="confirmingDeleteId === item.id" class="px-2.5 py-1.5 space-y-1.5">
                    <p class="text-[11px] font-medium text-destructive">Delete this type?</p>
                    <div class="flex items-center gap-1.5">
                      <button
                        type="button"
                        class="flex-1 px-2 py-1 rounded text-[11px] font-semibold bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
                        @click="handleDelete(item)"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        class="flex-1 px-2 py-1 rounded text-[11px] font-medium bg-muted text-foreground hover:bg-muted/80 cursor-pointer"
                        @click="confirmingDeleteId = null"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                  <button
                    v-else
                    type="button"
                    role="menuitem"
                    class="w-full px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10 flex items-center gap-2 transition-colors cursor-pointer text-left"
                    @click.stop="confirmingDeleteId = item.id"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Clean 1–2 Line Description -->
          <p class="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {{ item.description || 'No description provided.' }}
          </p>

          <!-- Quiet Schedule Line -->
          <div class="mt-auto pt-1">
            <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock class="w-3.5 h-3.5 shrink-0" />
              <span>{{ formatAvailabilitySummary(item) }}</span>
            </div>
          </div>
        </div>

        <!-- Clean 2-Action Footer -->
        <div class="bg-muted/25 border-t border-border rounded-b-xl px-4 py-2.5 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span
              class="text-xs text-muted-foreground truncate max-w-[190px] sm:max-w-[230px]"
              :title="store.getBookingUrl(item.bookingSlug)"
            >
              /book/{{ item.bookingSlug }}
            </span>
            <button
              type="button"
              class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors shrink-0 cursor-pointer"
              :class="
                copiedId === item.id
                  ? 'bg-success/10 text-success border-success/30'
                  : 'bg-card text-foreground border-border hover:bg-muted'
              "
              @click="handleCopyLink(item)"
            >
              <Check v-if="copiedId === item.id" class="w-3 h-3" />
              <Copy v-else class="w-3 h-3" />
              <span>{{ copiedId === item.id ? 'Copied' : 'Copy' }}</span>
            </button>
          </div>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-card border border-border text-foreground hover:border-primary/40 hover:text-primary transition-colors shrink-0 cursor-pointer"
            @click="emit('edit', item)"
          >
            <Pencil class="w-3 h-3" />
            <span>Edit</span>
          </button>
        </div>
      </article>
    </div>

    <!-- Empty State -->
    <div
      v-else
      class="bg-card border border-dashed border-border rounded-xl p-10 text-center flex flex-col items-center justify-center"
    >
      <div class="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
        <CalendarDays class="w-5 h-5" />
      </div>
      <h3 class="text-sm font-semibold text-foreground">
        No appointment types found
      </h3>
      <p class="text-xs text-muted-foreground mt-1 max-w-sm">
        <template v-if="searchQuery.trim() || statusFilter !== 'all'">
          Try adjusting your search or status filter.
        </template>
        <template v-else>
          Create your first {{ scopeFilter === 'all' ? '' : `${scopeFilter} ` }}appointment type to start accepting bookings.
        </template>
      </p>
      <div class="flex items-center gap-2 mt-4">
        <button
          v-if="searchQuery.trim() || statusFilter !== 'all'"
          type="button"
          class="px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
          @click="searchQuery = ''; statusFilter = 'all'"
        >
          Clear Filters
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
          @click="handleCreateForCurrentScope"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Create Appointment Type</span>
        </button>
      </div>
    </div>
  </div>
</template>
