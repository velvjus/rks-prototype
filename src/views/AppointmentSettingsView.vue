<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  ArrowLeft,
  Plus,
  LayoutGrid,
  Sliders,
  Plug,
  CheckCircle2,
  Info,
  AlertTriangle,
  X,
} from 'lucide-vue-next';
import {
  useAppointmentsStore,
  type AppointmentType,
  type AssignmentScope,
} from '@/stores/appointments';
import AppointmentTypesTab from '@/components/appointments/settings/AppointmentTypesTab.vue';
import AppointmentTypeDrawer from '@/components/appointments/settings/AppointmentTypeDrawer.vue';
import GeneralSettingsTab from '@/components/appointments/settings/GeneralSettingsTab.vue';
import IntegrationsTab from '@/components/appointments/settings/IntegrationsTab.vue';

type SettingsTab = 'types' | 'general' | 'integrations';

interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'info' | 'warning';
}

const route = useRoute();
const router = useRouter();
const store = useAppointmentsStore();

function normalizeTab(value: unknown): SettingsTab {
  if (value === 'general' || value === 'integrations' || value === 'types') {
    return value;
  }
  return 'types';
}

const activeTab = ref<SettingsTab>(normalizeTab(route.query.tab));

watch(
  () => route.query.tab,
  (qTab) => {
    const normalized = normalizeTab(qTab);
    if (normalized !== activeTab.value) {
      activeTab.value = normalized;
    }
  }
);

function selectTab(tab: SettingsTab) {
  activeTab.value = tab;
  router.replace({ query: { ...route.query, tab } });
}

const connectedIntegrationsCount = computed(() => {
  const calCount = store.calendarIntegrations.filter((c) => c.connected).length;
  const meetCount = store.meetingTools.filter((m) => m.connected).length;
  return calCount + meetCount;
});

// Drawer state
const drawerOpen = ref(false);
const editingItem = ref<AppointmentType | null>(null);
const defaultCreateScope = ref<AssignmentScope>('general');

function openCreateDrawer(scope?: AssignmentScope) {
  editingItem.value = null;
  defaultCreateScope.value = scope ?? 'general';
  drawerOpen.value = true;
}

function openEditDrawer(item: AppointmentType) {
  editingItem.value = item;
  drawerOpen.value = true;
}

function handleDrawerSaved(payload: { mode: 'create' | 'edit'; title: string }) {
  pushToast({
    message:
      payload.mode === 'create'
        ? `Created "${payload.title}"`
        : `Saved changes to "${payload.title}"`,
    type: 'success',
  });
}

// Subtle Toast Stack
const toasts = ref<ToastItem[]>([]);
let toastSeq = 0;

function pushToast(payload: { message: string; type?: 'success' | 'info' | 'warning' }) {
  const id = ++toastSeq;
  toasts.value.push({
    id,
    message: payload.message,
    type: payload.type ?? 'success',
  });
  setTimeout(() => {
    dismissToast(id);
  }, 3200);
}

function dismissToast(id: number) {
  toasts.value = toasts.value.filter((t) => t.id !== id);
}
</script>

<template>
  <div class="h-full overflow-y-auto bg-background">
    <!-- Top Header Bar -->
    <header class="max-w-6xl mx-auto px-6 lg:px-8 pt-6 pb-4">
      <div class="mb-3">
        <RouterLink
          to="/appointments/calendar"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>Calendar</span>
        </RouterLink>
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold text-foreground tracking-tight">
            Appointments Settings
          </h1>
          <p class="text-xs text-muted-foreground mt-1">
            Configure appointment types, booking rules, reminders, public holidays, and calendar sync.
          </p>
        </div>

        <button
          type="button"
          class="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-soft self-start sm:self-auto cursor-pointer"
          @click="openCreateDrawer('general')"
        >
          <Plus class="w-4 h-4" />
          <span>Create Appointment Type</span>
        </button>
      </div>

      <!-- Clean Tab Bar -->
      <nav
        class="mt-6 border-b border-border flex items-center gap-1 overflow-x-auto overflow-y-hidden"
        aria-label="Appointment settings sections"
      >
        <button
          type="button"
          class="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap -mb-px cursor-pointer"
          :class="
            activeTab === 'types'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          "
          @click="selectTab('types')"
        >
          <LayoutGrid class="w-3.5 h-3.5" />
          <span>Appointment Types</span>
          <span
            class="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold"
            :class="
              activeTab === 'types'
                ? 'bg-primary/10 text-primary'
                : 'bg-muted text-muted-foreground'
            "
          >
            {{ store.appointmentTypes.length }}
          </span>
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap -mb-px cursor-pointer"
          :class="
            activeTab === 'general'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          "
          @click="selectTab('general')"
        >
          <Sliders class="w-3.5 h-3.5" />
          <span>General</span>
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap -mb-px cursor-pointer"
          :class="
            activeTab === 'integrations'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          "
          @click="selectTab('integrations')"
        >
          <Plug class="w-3.5 h-3.5" />
          <span>Integrations</span>
          <span
            class="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold"
            :class="
              activeTab === 'integrations'
                ? 'bg-primary/10 text-primary'
                : 'bg-muted text-muted-foreground'
            "
          >
            {{ connectedIntegrationsCount }}
          </span>
        </button>
      </nav>
    </header>

    <!-- Main Tab Content -->
    <main class="max-w-6xl mx-auto px-6 lg:px-8 pb-12 pt-2">
      <AppointmentTypesTab
        v-if="activeTab === 'types'"
        @create="openCreateDrawer"
        @edit="openEditDrawer"
        @go-integrations="selectTab('integrations')"
        @notify="pushToast"
      />
      <GeneralSettingsTab
        v-else-if="activeTab === 'general'"
        @notify="pushToast"
      />
      <IntegrationsTab
        v-else
        @notify="pushToast"
      />
    </main>

    <!-- Slide-over Drawer -->
    <AppointmentTypeDrawer
      :open="drawerOpen"
      :editing-item="editingItem"
      :default-scope="defaultCreateScope"
      @close="drawerOpen = false"
      @saved="handleDrawerSaved"
    />

    <!-- Bottom-Right Toast Stack -->
    <div
      v-if="toasts.length > 0"
      class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      aria-live="polite"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto bg-popover text-popover-foreground border rounded-xl px-3.5 py-2.5 shadow-soft flex items-center justify-between gap-2.5 text-xs"
        :class="
          toast.type === 'success'
            ? 'border-success/30'
            : toast.type === 'warning'
              ? 'border-warning/30'
              : 'border-border'
        "
      >
        <div class="flex items-center gap-2 min-w-0">
          <CheckCircle2 v-if="toast.type === 'success'" class="w-4 h-4 text-success shrink-0" />
          <AlertTriangle v-else-if="toast.type === 'warning'" class="w-4 h-4 text-warning shrink-0" />
          <Info v-else class="w-4 h-4 text-info shrink-0" />
          <span class="font-medium truncate">{{ toast.message }}</span>
        </div>
        <button
          type="button"
          class="p-0.5 rounded text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
          @click="dismissToast(toast.id)"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </div>
</template>
