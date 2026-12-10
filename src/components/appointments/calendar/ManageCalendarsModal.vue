<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import {
  useAppointmentsStore,
  APPOINTMENT_COLORS,
  APPOINTMENT_COLOR_LIST,
  type AppointmentColorKey,
} from '@/stores/appointments';
import {
  X,
  Search,
  Plus,
  Trash2,
  Check,
  Eye,
  EyeOff,
  Users,
  Palette,
} from 'lucide-vue-next';

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const store = useAppointmentsStore();

const searchQuery = ref('');
const selectedStaffId = ref<string>('');
const selectedColor = ref<AppointmentColorKey>('teal');
const editingColorForStaffId = ref<string | null>(null);

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      searchQuery.value = '';
      selectedStaffId.value = '';
      editingColorForStaffId.value = null;
    }
  }
);

const trackedStaffIds = computed(
  () => new Set(store.trackedCalendars.map((c) => c.staffId))
);

const availableStaff = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return store.staff.filter((member) => {
    if (trackedStaffIds.value.has(member.id)) return false;
    if (!q) return true;
    return (
      member.name.toLowerCase().includes(q) ||
      member.role.toLowerCase().includes(q) ||
      member.teamName.toLowerCase().includes(q) ||
      member.email.toLowerCase().includes(q)
    );
  });
});

const selectedStaff = computed(() =>
  selectedStaffId.value ? store.getStaffById(selectedStaffId.value) : undefined
);

const activeCalendars = computed(() =>
  store.trackedCalendars
    .map((cal) => ({
      ...cal,
      staff: store.getStaffById(cal.staffId),
    }))
    .filter((item) => Boolean(item.staff))
);

function selectStaffMember(staffId: string) {
  selectedStaffId.value = staffId;
  const member = store.getStaffById(staffId);
  if (member) {
    selectedColor.value = member.color;
  }
}

function handleAddCalendar() {
  if (!selectedStaffId.value) return;
  store.addTrackedCalendar(selectedStaffId.value, selectedColor.value);
  selectedStaffId.value = '';
  searchQuery.value = '';
}

function toggleColorPicker(staffId: string) {
  editingColorForStaffId.value =
    editingColorForStaffId.value === staffId ? null : staffId;
}

function handleChangeColor(staffId: string, color: AppointmentColorKey) {
  store.updateTrackedCalendarColor(staffId, color);
  editingColorForStaffId.value = null;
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
        class="w-full max-w-lg max-h-[85vh] flex flex-col bg-card border border-border rounded-xl shadow-lg overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-calendars-title"
      >
        <!-- Header -->
        <div class="flex items-start justify-between gap-3 px-5 py-4 border-b border-border shrink-0">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Users class="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 id="manage-calendars-title" class="text-base font-semibold text-foreground leading-tight">
                Manage Team Calendars
              </h2>
              <p class="text-xs text-muted-foreground mt-0.5">
                Track colleagues' appointments and customize calendar colors.
              </p>
            </div>
          </div>
          <button
            type="button"
            class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Close modal"
            @click="emit('close')"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Body -->
        <div class="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <!-- Add Team Calendar Section -->
          <div class="rounded-lg border border-border bg-muted/30 p-3.5 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Add Team Calendar
              </h3>
              <span class="text-[11px] text-muted-foreground">
                {{ availableStaff.length }} available
              </span>
            </div>

            <!-- Searchable Staff Selector -->
            <div class="relative">
              <Search class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search team member by name, role, or team..."
                class="w-full h-9 pl-8.5 pr-3 text-xs bg-background border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <!-- Staff Picker List -->
            <div
              v-if="availableStaff.length > 0"
              class="max-h-36 overflow-y-auto rounded-lg border border-border bg-background divide-y divide-border"
            >
              <button
                v-for="member in availableStaff"
                :key="member.id"
                type="button"
                class="w-full flex items-center justify-between gap-2.5 px-3 py-2 text-left transition-colors"
                :class="
                  selectedStaffId === member.id
                    ? 'bg-primary/10'
                    : 'hover:bg-muted/60'
                "
                @click="selectStaffMember(member.id)"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <div
                    class="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
                    :class="[
                      APPOINTMENT_COLORS[member.color].bgSoft,
                      APPOINTMENT_COLORS[member.color].text,
                    ]"
                  >
                    {{ member.initials }}
                  </div>
                  <div class="min-w-0">
                    <div class="text-xs font-medium text-foreground truncate">
                      {{ member.name }}
                    </div>
                    <div class="text-[11px] text-muted-foreground truncate">
                      {{ member.role }} · {{ member.teamName }}
                    </div>
                  </div>
                </div>
                <Check
                  v-if="selectedStaffId === member.id"
                  class="w-4 h-4 text-primary shrink-0"
                />
              </button>
            </div>
            <div
              v-else
              class="rounded-lg border border-dashed border-border bg-background px-3 py-4 text-center text-xs text-muted-foreground"
            >
              {{ searchQuery.trim() ? 'No matching staff members found.' : 'All team members are already tracked.' }}
            </div>

            <!-- Auto-filled Name & Role Preview + Color Picker -->
            <div v-if="selectedStaff" class="space-y-3 pt-1">
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block text-[11px] font-medium text-muted-foreground mb-1">
                    Member Name
                  </label>
                  <input
                    :value="selectedStaff.name"
                    type="text"
                    readonly
                    class="w-full h-8 px-2.5 text-xs bg-muted/60 border border-border rounded-md text-foreground"
                  />
                </div>
                <div>
                  <label class="block text-[11px] font-medium text-muted-foreground mb-1">
                    Role
                  </label>
                  <input
                    :value="selectedStaff.role"
                    type="text"
                    readonly
                    class="w-full h-8 px-2.5 text-xs bg-muted/60 border border-border rounded-md text-foreground"
                  />
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-medium text-muted-foreground mb-1.5">
                  Calendar Color
                </label>
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <button
                      v-for="swatch in APPOINTMENT_COLOR_LIST"
                      :key="swatch.key"
                      type="button"
                      :title="swatch.label"
                      class="w-6 h-6 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                      :class="[
                        swatch.dot,
                        selectedColor === swatch.key
                          ? 'ring-2 ring-offset-2 ring-offset-card ' + swatch.ring
                          : '',
                      ]"
                      @click="selectedColor = swatch.key"
                    >
                      <Check
                        v-if="selectedColor === swatch.key"
                        class="w-3.5 h-3.5 text-primary-foreground"
                      />
                    </button>
                  </div>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity shrink-0"
                    @click="handleAddCalendar"
                  >
                    <Plus class="w-3.5 h-3.5" />
                    Add Calendar
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Active Team Calendars List -->
          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Active Team Calendars ({{ activeCalendars.length }})
              </h3>
              <span class="text-[11px] text-muted-foreground">
                Click color dot to change
              </span>
            </div>

            <div class="space-y-2">
              <div
                v-for="item in activeCalendars"
                :key="item.staffId"
                class="rounded-lg border border-border bg-background p-2.5 transition-colors"
              >
                <div class="flex items-center justify-between gap-2.5">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <!-- Color Swatch Trigger -->
                    <button
                      type="button"
                      class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-105"
                      :class="[
                        APPOINTMENT_COLORS[item.color].dot,
                        editingColorForStaffId === item.staffId
                          ? 'ring-2 ring-offset-2 ring-offset-background ' + APPOINTMENT_COLORS[item.color].ring
                          : '',
                      ]"
                      :title="`Change color (${APPOINTMENT_COLORS[item.color].label})`"
                      @click="toggleColorPicker(item.staffId)"
                    >
                      <Palette class="w-3 h-3 text-primary-foreground" />
                    </button>

                    <!-- Member Info -->
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5">
                        <span class="text-xs font-semibold text-foreground truncate">
                          {{ item.staff?.name }}
                        </span>
                        <span
                          v-if="item.staff?.isCurrentUser"
                          class="px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary shrink-0"
                        >
                          You
                        </span>
                      </div>
                      <div class="text-[11px] text-muted-foreground truncate">
                        {{ item.staff?.role }} · {{ item.staff?.teamName }}
                      </div>
                    </div>
                  </div>

                  <!-- Controls -->
                  <div class="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      class="inline-flex items-center gap-1 h-7 px-2 rounded-md text-[11px] font-medium border transition-colors"
                      :class="
                        item.visible
                          ? 'border-border bg-secondary text-foreground hover:bg-muted'
                          : 'border-border bg-background text-muted-foreground hover:text-foreground'
                      "
                      :title="item.visible ? 'Hide calendar' : 'Show calendar'"
                      @click="store.toggleTrackedCalendar(item.staffId)"
                    >
                      <Eye v-if="item.visible" class="w-3.5 h-3.5" />
                      <EyeOff v-else class="w-3.5 h-3.5" />
                      <span>{{ item.visible ? 'Visible' : 'Hidden' }}</span>
                    </button>

                    <button
                      v-if="!item.staff?.isCurrentUser"
                      type="button"
                      class="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Remove team calendar"
                      @click="store.removeTrackedCalendar(item.staffId)"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                    <span
                      v-else
                      class="w-7 inline-flex items-center justify-center text-[10px] text-muted-foreground"
                      title="Your personal calendar cannot be removed"
                    >
                      —
                    </span>
                  </div>
                </div>

                <!-- Inline Color Picker Row -->
                <div
                  v-if="editingColorForStaffId === item.staffId"
                  class="mt-2.5 pt-2.5 border-t border-border flex items-center justify-between gap-2"
                >
                  <span class="text-[11px] text-muted-foreground">Pick color:</span>
                  <div class="flex items-center gap-1.5">
                    <button
                      v-for="swatch in APPOINTMENT_COLOR_LIST"
                      :key="swatch.key"
                      type="button"
                      :title="swatch.label"
                      class="w-5 h-5 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                      :class="[
                        swatch.dot,
                        item.color === swatch.key
                          ? 'ring-2 ring-offset-2 ring-offset-background ' + swatch.ring
                          : '',
                      ]"
                      @click="handleChangeColor(item.staffId, swatch.key)"
                    >
                      <Check
                        v-if="item.color === swatch.key"
                        class="w-3 h-3 text-primary-foreground"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-end px-5 py-3.5 border-t border-border bg-muted/20 shrink-0">
          <button
            type="button"
            class="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity"
            @click="emit('close')"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
