<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="border-b border-border pb-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-xl font-semibold text-foreground tracking-tight">Inboxes</h1>
          <p class="text-xs text-muted-foreground mt-1">
            Manage customer communication channels and configure routing, hours, automation, and widgets per inbox.
          </p>
        </div>
        <button
          type="button"
          @click="emit('add-inbox')"
          class="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs rounded-xl cursor-pointer shadow-xs transition-colors shrink-0"
        >
          <Plus class="w-3.5 h-3.5" />
          Add Inbox
        </button>
      </div>
    </div>

    <!-- Filter & Search Toolbar -->
    <div class="space-y-3">
        <!-- Horizontal Channel Filter Pills with Live Counts -->
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            @click="selectedChannel = 'all'"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors"
            :class="
              selectedChannel === 'all'
                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                : 'bg-card border-border text-muted-foreground hover:bg-muted hover:text-foreground'
            "
          >
            All
            <span
              class="text-[10px] px-1.5 py-0.2 rounded-full"
              :class="selectedChannel === 'all' ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'"
            >
              {{ store.inboxes.length }}
            </span>
          </button>

          <button
            v-for="pill in activeChannelPills"
            :key="pill.type"
            type="button"
            @click="selectedChannel = pill.type"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors"
            :class="
              selectedChannel === pill.type
                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                : 'bg-card border-border text-muted-foreground hover:bg-muted hover:text-foreground'
            "
          >
            <component :is="pill.icon" class="w-3.5 h-3.5" />
            {{ pill.label }}
            <span
              class="text-[10px] px-1.5 py-0.2 rounded-full"
              :class="selectedChannel === pill.type ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'"
            >
              {{ pill.count }}
            </span>
          </button>
        </div>

        <!-- Search + Status Filter + Sort Dropdown -->
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div class="relative flex-1">
            <Search class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search inboxes by name or domain..."
              class="w-full pl-9 pr-8 py-2 text-xs bg-card border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              v-if="searchQuery"
              type="button"
              aria-label="Clear search"
              @click="searchQuery = ''"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <!-- Status Filter -->
            <select
              v-model="statusFilter"
              aria-label="Filter by status"
              class="px-3 py-2 text-xs bg-card border border-input rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
            >
              <option value="all">All statuses</option>
              <option value="connected">Connected</option>
              <option value="auth_failed">Auth Failed</option>
              <option value="disabled">Disabled</option>
            </select>

            <!-- Accessible Sort Dropdown (Escape + Outside Click) -->
            <div class="relative" ref="sortMenuRef">
              <button
                type="button"
                aria-haspopup="menu"
                :aria-expanded="sortMenuOpen"
                @click="sortMenuOpen = !sortMenuOpen"
                class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-card border border-input hover:bg-muted rounded-xl text-foreground cursor-pointer transition-colors"
              >
                <ArrowUpDown class="w-3.5 h-3.5 text-muted-foreground" />
                <span>{{ currentSortLabel }}</span>
                <ChevronDown class="w-3.5 h-3.5 text-muted-foreground" />
              </button>

              <div
                v-if="sortMenuOpen"
                role="menu"
                class="absolute right-0 mt-1.5 w-44 bg-popover border border-border rounded-xl shadow-lg p-1 z-30"
              >
                <button
                  v-for="opt in SORT_OPTIONS"
                  :key="opt.id"
                  type="button"
                  role="menuitem"
                  @click="selectSort(opt.id)"
                  class="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-colors"
                  :class="
                    sortBy === opt.id
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-foreground hover:bg-muted'
                  "
                >
                  <span>{{ opt.label }}</span>
                  <Check v-if="sortBy === opt.id" class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Responsive Full-Width Inboxes Table (No Horizontal Overflow) -->
      <div class="bg-card border border-border rounded-2xl overflow-hidden shadow-xs">
        <div
          v-if="filteredInboxes.length > 0"
          class="divide-y divide-border"
        >
          <!-- Table Header (Desktop) -->
          <div class="hidden md:grid md:grid-cols-[minmax(0,2.5fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.4fr)_72px_132px] gap-3 px-5 py-3 bg-muted/40 text-[10px] font-bold uppercase tracking-wider text-muted-foreground items-center">
            <div>Inbox</div>
            <div>Channel</div>
            <div>Team / AI</div>
            <div>Status</div>
            <div class="text-center">Enabled</div>
            <div class="text-right">Actions</div>
          </div>

          <!-- Inbox Rows -->
          <div
            v-for="inbox in filteredInboxes"
            :key="inbox.id"
            @click="emit('open-inbox', inbox.id)"
            class="px-5 py-3.5 grid grid-cols-1 md:grid-cols-[minmax(0,2.5fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.4fr)_72px_132px] gap-3 items-center hover:bg-muted/35 cursor-pointer transition-colors group"
          >
            <!-- Inbox Identity -->
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border border-border/50"
                :class="[getChannelMeta(inbox.channel).badgeBg, getChannelMeta(inbox.channel).badgeText]"
              >
                <ChannelLogo :channel="inbox.channel" size-class="w-4 h-4" />
              </div>
              <div class="min-w-0">
                <div class="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                  {{ inbox.name }}
                </div>
                <div class="text-[11px] text-muted-foreground truncate mt-0.5">
                  {{ inbox.subtitle }}
                </div>
              </div>
            </div>

            <!-- Channel Pill -->
            <div class="flex items-center min-w-0">
              <span
                class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold truncate"
                :class="[getChannelMeta(inbox.channel).badgeBg, getChannelMeta(inbox.channel).badgeText]"
              >
                {{ getChannelMeta(inbox.channel).label }}
              </span>
            </div>

            <!-- Team / AI -->
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="inline-flex items-center gap-1 text-[11px] text-muted-foreground font-medium">
                <Users class="w-3 h-3" />
                {{ inbox.team.memberIds.length }}
              </span>
              <span
                v-if="inbox.team.aiAssistantConnected"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold"
              >
                <Bot class="w-3 h-3" />
                AI
              </span>
            </div>

            <!-- Status + Quick Reconnect -->
            <div class="flex items-center gap-2 flex-wrap">
              <span
                v-if="inbox.status === 'connected'"
                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success/10 text-success text-[11px] font-semibold"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-success" />
                Connected
              </span>
              <template v-else>
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-destructive/10 text-destructive text-[11px] font-semibold">
                  <AlertTriangle class="w-3 h-3" />
                  Auth Failed
                </span>
                <button
                  type="button"
                  @click.stop="handleQuickReconnect(inbox)"
                  class="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  Reconnect
                </button>
              </template>
            </div>

            <!-- Enabled Switch -->
            <div class="flex md:justify-center" @click.stop>
              <button
                type="button"
                role="switch"
                :aria-checked="inbox.enabled"
                :aria-label="`Toggle ${inbox.name}`"
                @click="toggleEnabled(inbox)"
                class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
                :class="inbox.enabled ? 'bg-primary' : 'bg-muted'"
              >
                <span
                  class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
                  :class="inbox.enabled ? 'translate-x-4' : 'translate-x-0'"
                />
              </button>
            </div>

            <!-- Actions -->
            <div class="flex items-center justify-end gap-1.5 shrink-0" @click.stop>
              <button
                type="button"
                @click="emit('open-inbox', inbox.id)"
                aria-label="Configure inbox"
                title="Configure inbox"
                class="px-2.5 py-1 rounded-lg border border-border bg-card hover:border-primary/50 hover:text-primary text-[11px] font-semibold text-foreground cursor-pointer transition-colors"
              >
                Configure
              </button>
              <button
                type="button"
                :aria-label="`Delete ${inbox.name}`"
                title="Delete inbox"
                @click="deleteTarget = inbox"
                class="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-colors"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <!-- Empty Search/Filter State -->
        <div v-else class="p-12 text-center space-y-2">
          <Inbox class="w-8 h-8 text-muted-foreground mx-auto" />
          <div class="text-xs font-semibold text-foreground">No inboxes match your current filters</div>
          <p class="text-[11px] text-muted-foreground">
            Try clearing your search or switching back to all channels.
          </p>
          <button
            type="button"
            @click="resetFilters"
            class="mt-2 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      </div>

    <!-- Delete Confirmation Modal -->
    <div
      v-if="deleteTarget"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs"
      @click.self="deleteTarget = null"
    >
      <div class="bg-card border border-border rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-xl">
        <div class="space-y-1">
          <h4 class="text-sm font-semibold text-foreground">Delete "{{ deleteTarget.name }}"?</h4>
          <p class="text-xs text-muted-foreground">
            This will disconnect the {{ getChannelMeta(deleteTarget.channel).label }} channel and stop incoming messages.
          </p>
        </div>
        <div class="flex justify-end gap-2">
          <button
            type="button"
            @click="deleteTarget = null"
            class="px-3.5 py-1.5 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            @click="confirmDeleteInbox"
            class="px-3.5 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-semibold cursor-pointer"
          >
            Delete Inbox
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
  AlertTriangle,
  ArrowUpDown,
  Bot,
  Check,
  ChevronDown,
  Inbox,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-vue-next';
import { useInboxesStore } from '@/stores/inboxes';
import type { ChannelType, InboxItem } from '@/types/inboxes';
import { CHANNEL_LIST, getChannelMeta } from './channelMeta';
import ChannelLogo from './ChannelLogo.vue';

const emit = defineEmits<{
  (e: 'add-inbox'): void;
  (e: 'open-inbox', inboxId: string): void;
  (e: 'toast', title: string, message: string, type: 'success' | 'warning' | 'info'): void;
}>();

const store = useInboxesStore();

const selectedChannel = ref<'all' | ChannelType>('all');
const searchQuery = ref('');
const statusFilter = ref<'all' | 'connected' | 'auth_failed' | 'disabled'>('all');
const sortBy = ref<'name_asc' | 'name_desc' | 'channel' | 'status' | 'newest' | 'oldest'>('newest');
const sortMenuOpen = ref(false);
const sortMenuRef = ref<HTMLElement | null>(null);
const deleteTarget = ref<InboxItem | null>(null);

const SORT_OPTIONS = [
  { id: 'name_asc' as const, label: 'Name A–Z' },
  { id: 'name_desc' as const, label: 'Name Z–A' },
  { id: 'channel' as const, label: 'Channel' },
  { id: 'status' as const, label: 'Status' },
  { id: 'newest' as const, label: 'Newest first' },
  { id: 'oldest' as const, label: 'Oldest first' },
];

const currentSortLabel = computed(
  () => SORT_OPTIONS.find((o) => o.id === sortBy.value)?.label || 'Sort',
);

const activeChannelPills = computed(() => {
  return CHANNEL_LIST.map((ch) => ({
    ...ch,
    count: store.inboxes.filter((i) => i.channel === ch.type).length,
  })).filter((p) => p.count > 0);
});

const filteredInboxes = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  const list = store.inboxes.filter((inbox) => {
    if (selectedChannel.value !== 'all' && inbox.channel !== selectedChannel.value) return false;
    if (statusFilter.value === 'connected' && (inbox.status !== 'connected' || !inbox.enabled)) return false;
    if (statusFilter.value === 'auth_failed' && inbox.status !== 'auth_failed') return false;
    if (statusFilter.value === 'disabled' && inbox.enabled) return false;
    if (q) {
      const hay = `${inbox.name} ${inbox.subtitle} ${inbox.channel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return [...list].sort((a, b) => {
    switch (sortBy.value) {
      case 'name_asc':
        return a.name.localeCompare(b.name);
      case 'name_desc':
        return b.name.localeCompare(a.name);
      case 'channel':
        return a.channel.localeCompare(b.channel);
      case 'status':
        return a.status.localeCompare(b.status);
      case 'oldest':
        return a.createdAt.localeCompare(b.createdAt);
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
});

function selectSort(id: typeof sortBy.value) {
  sortBy.value = id;
  sortMenuOpen.value = false;
}

function resetFilters() {
  selectedChannel.value = 'all';
  searchQuery.value = '';
  statusFilter.value = 'all';
}

function toggleEnabled(inbox: InboxItem) {
  store.toggleInboxEnabled(inbox.id);
  emit(
    'toast',
    inbox.enabled ? 'Inbox Enabled' : 'Inbox Disabled',
    `"${inbox.name}" is now ${inbox.enabled ? 'active' : 'paused'}.`,
    inbox.enabled ? 'success' : 'warning',
  );
}

function handleQuickReconnect(inbox: InboxItem) {
  store.reconnectInbox(inbox.id);
  emit('toast', 'Inbox Reconnected', `"${inbox.name}" has been reauthorized successfully.`, 'success');
}

function confirmDeleteInbox() {
  if (!deleteTarget.value) return;
  const name = deleteTarget.value.name;
  store.deleteInbox(deleteTarget.value.id);
  deleteTarget.value = null;
  emit('toast', 'Inbox Deleted', `"${name}" was removed from your workspace.`, 'warning');
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    sortMenuOpen.value = false;
    deleteTarget.value = null;
  }
}

function onClickOutside(e: MouseEvent) {
  if (sortMenuRef.value && !sortMenuRef.value.contains(e.target as Node)) {
    sortMenuOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('click', onClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('keydown', onKeyDown);
  document.removeEventListener('click', onClickOutside);
});
</script>
