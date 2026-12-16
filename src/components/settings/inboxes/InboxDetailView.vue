<template>
  <div v-if="draft" class="space-y-6 pb-20">
    <!-- Top Header -->
    <div class="space-y-4">
      <!-- Dedicated Back Breadcrumb Row -->
      <div>
        <button
          type="button"
          @click="requestBack"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          Inboxes
        </button>
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <div
            class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-border/50"
            :class="[channelMeta.badgeBg, channelMeta.badgeText]"
          >
            <ChannelLogo :channel="draft.channel" size-class="w-5 h-5" />
          </div>

          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-lg font-semibold text-foreground tracking-tight truncate">
                {{ draft.name }}
              </h1>
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold"
                :class="[channelMeta.badgeBg, channelMeta.badgeText]"
              >
                {{ channelMeta.label }}
              </span>
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                :class="
                  draft.status === 'connected'
                    ? 'bg-success/10 text-success'
                    : 'bg-destructive/10 text-destructive'
                "
              >
                <span
                  class="w-1.5 h-1.5 rounded-full"
                  :class="draft.status === 'connected' ? 'bg-success' : 'bg-destructive'"
                />
                {{ draft.status === 'connected' ? 'Connected' : 'Auth Failed' }}
              </span>
            </div>
            <p class="text-xs text-muted-foreground truncate mt-0.5">{{ draft.subtitle }}</p>
          </div>
        </div>

        <!-- Quick Enabled Toggle -->
        <div class="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          <span class="text-xs font-medium text-muted-foreground">
            {{ draft.enabled ? 'Enabled' : 'Disabled' }}
          </span>
          <button
            type="button"
            role="switch"
            :aria-checked="draft.enabled"
            aria-label="Enable or disable this inbox"
            @click="draft.enabled = !draft.enabled"
            class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
            :class="draft.enabled ? 'bg-primary' : 'bg-muted'"
          >
            <span
              class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
              :class="draft.enabled ? 'translate-x-4' : 'translate-x-0'"
            />
          </button>
        </div>
      </div>

      <!-- Disconnected / Auth Failed Alert Banner -->
      <div
        v-if="draft.status === 'auth_failed'"
        class="p-4 rounded-2xl bg-destructive/10 border border-destructive/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div class="flex items-start gap-3">
          <AlertTriangle class="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <div class="text-xs font-bold text-destructive">Your inbox is disconnected</div>
            <p class="text-xs text-foreground/80 mt-0.5">
              You won't receive new messages until you reauthorize it.
            </p>
          </div>
        </div>
        <button
          type="button"
          :disabled="reconnecting"
          @click="handleReconnect"
          class="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-destructive hover:bg-destructive/90 text-destructive-foreground text-xs font-semibold cursor-pointer shrink-0 disabled:opacity-60 transition-colors"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': reconnecting }" />
          {{ reconnecting ? 'Reauthorizing...' : 'Reconnect Inbox' }}
        </button>
      </div>

      <!-- Channel-Aware Non-Overflowing Tab Bar -->
      <nav
        aria-label="Inbox settings sections"
        class="flex flex-wrap items-center gap-1 border-b border-border"
      >
        <button
          v-for="tab in availableTabs"
          :key="tab.id"
          type="button"
          @click="setActiveSection(tab.id)"
          class="px-3.5 py-2.5 text-xs font-semibold border-b-2 -mb-px cursor-pointer transition-colors whitespace-nowrap"
          :class="
            activeSection === tab.id
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          "
        >
          {{ tab.label }}
        </button>
      </nav>
    </div>

    <!-- Active Tab Content -->
    <div>
      <InboxGeneralTab
        v-if="activeSection === 'general'"
        :draft="draft"
        @navigate-tab="setActiveSection"
      />
      <InboxTeamTab
        v-else-if="activeSection === 'team'"
        :draft="draft"
      />
      <InboxBusinessHoursTab
        v-else-if="activeSection === 'hours'"
        :draft="draft"
        @navigate-tab="setActiveSection"
      />
      <InboxCsatTab
        v-else-if="activeSection === 'csat'"
        :draft="draft"
      />
      <InboxPreChatTab
        v-else-if="activeSection === 'prechat'"
        :draft="draft"
      />
      <InboxWidgetBuilderTab
        v-else-if="activeSection === 'widget'"
        :draft="draft"
      />
      <InboxGuidedFlowTab
        v-else-if="activeSection === 'guided-flow'"
        :draft="draft"
      />
      <InboxInstallSecurityTab
        v-else-if="activeSection === 'install-security'"
        :draft="draft"
      />
      <InboxEmailSyncTab
        v-else-if="activeSection === 'email-sync'"
        :draft="draft"
        @toast="(t, m, ty) => emit('toast', t, m, ty)"
      />
      <InboxCallSettingsTab
        v-else-if="activeSection === 'call-settings'"
        :draft="draft"
      />
    </div>

    <!-- Unified Sticky Unsaved-Changes Save Bar -->
    <div
      v-if="isDirty"
      class="sticky bottom-4 z-30 mx-auto max-w-3xl bg-card border border-primary/40 rounded-2xl px-5 py-3 shadow-lg flex flex-wrap items-center justify-between gap-3"
    >
      <div class="flex items-center gap-2.5">
        <span class="w-2 h-2 rounded-full bg-warning animate-pulse" />
        <span class="text-xs font-semibold text-foreground">You have unsaved changes</span>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="discardChanges"
          class="px-3.5 py-1.5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
        >
          Discard
        </button>
        <button
          type="button"
          @click="saveChanges"
          class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer shadow-xs transition-colors"
        >
          <Check class="w-3.5 h-3.5" />
          Save Changes
        </button>
      </div>
    </div>

    <!-- Leave With Unsaved Changes Modal -->
    <div
      v-if="showLeaveModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs"
      @click.self="showLeaveModal = false"
    >
      <div class="bg-card border border-border rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-xl">
        <div class="space-y-1">
          <h4 class="text-sm font-semibold text-foreground">Unsaved changes</h4>
          <p class="text-xs text-muted-foreground">
            You have unsaved changes on "{{ draft.name }}". Would you like to save before leaving?
          </p>
        </div>
        <div class="flex justify-end gap-2">
          <button
            type="button"
            @click="confirmDiscardAndBack"
            class="px-3.5 py-1.5 rounded-lg border border-border text-xs font-semibold text-muted-foreground hover:bg-muted cursor-pointer"
          >
            Discard
          </button>
          <button
            type="button"
            @click="saveAndBack"
            class="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
          >
            Save &amp; Leave
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { AlertTriangle, ArrowLeft, Check, RefreshCw } from 'lucide-vue-next';
import { useInboxesStore } from '@/stores/inboxes';
import type { InboxDetailTabId, InboxItem } from '@/types/inboxes';
import { getChannelMeta, getTabsForChannel } from './channelMeta';
import ChannelLogo from './ChannelLogo.vue';
import InboxGeneralTab from './tabs/InboxGeneralTab.vue';
import InboxTeamTab from './tabs/InboxTeamTab.vue';
import InboxBusinessHoursTab from './tabs/InboxBusinessHoursTab.vue';
import InboxCsatTab from './tabs/InboxCsatTab.vue';
import InboxPreChatTab from './tabs/InboxPreChatTab.vue';
import InboxWidgetBuilderTab from './tabs/InboxWidgetBuilderTab.vue';
import InboxGuidedFlowTab from './tabs/InboxGuidedFlowTab.vue';
import InboxInstallSecurityTab from './tabs/InboxInstallSecurityTab.vue';
import InboxEmailSyncTab from './tabs/InboxEmailSyncTab.vue';
import InboxCallSettingsTab from './tabs/InboxCallSettingsTab.vue';

const props = defineProps<{
  inboxId: string;
  section: InboxDetailTabId;
}>();

const emit = defineEmits<{
  (e: 'back'): void;
  (e: 'update:section', section: InboxDetailTabId): void;
  (e: 'toast', title: string, message: string, type: 'success' | 'warning' | 'info'): void;
}>();

const store = useInboxesStore();

const draft = ref<InboxItem | null>(null);
const baselineSnapshot = ref('');
const reconnecting = ref(false);
const showLeaveModal = ref(false);

function loadInboxDraft(id: string) {
  const source = store.getInboxById(id);
  if (!source) {
    draft.value = null;
    baselineSnapshot.value = '';
    return;
  }
  const clone: InboxItem = JSON.parse(JSON.stringify(source));
  draft.value = clone;
  baselineSnapshot.value = JSON.stringify(clone);
}

watch(
  () => props.inboxId,
  (id) => loadInboxDraft(id),
  { immediate: true },
);

const channelMeta = computed(() =>
  getChannelMeta(draft.value ? draft.value.channel : 'website'),
);

const availableTabs = computed(() =>
  getTabsForChannel(draft.value ? draft.value.channel : 'website'),
);

const activeSection = computed<InboxDetailTabId>(() => {
  const validIds = availableTabs.value.map((t) => t.id);
  return validIds.includes(props.section) ? props.section : 'general';
});

const isDirty = computed(() => {
  if (!draft.value) return false;
  return JSON.stringify(draft.value) !== baselineSnapshot.value;
});

function setActiveSection(tabId: InboxDetailTabId) {
  emit('update:section', tabId);
}

function saveChanges() {
  if (!draft.value) return;
  store.updateInbox(draft.value);
  baselineSnapshot.value = JSON.stringify(draft.value);
  emit('toast', 'Changes Saved', `Updated settings for "${draft.value.name}".`, 'success');
}

function discardChanges() {
  if (!draft.value) return;
  draft.value = JSON.parse(baselineSnapshot.value);
  emit('toast', 'Changes Discarded', 'Reverted to last saved configuration.', 'info');
}

function requestBack() {
  if (isDirty.value) {
    showLeaveModal.value = true;
  } else {
    emit('back');
  }
}

function confirmDiscardAndBack() {
  showLeaveModal.value = false;
  emit('back');
}

function saveAndBack() {
  saveChanges();
  showLeaveModal.value = false;
  emit('back');
}

function handleReconnect() {
  if (!draft.value || reconnecting.value) return;
  reconnecting.value = true;
  setTimeout(() => {
    reconnecting.value = false;
    if (!draft.value) return;
    draft.value.status = 'connected';
    store.reconnectInbox(draft.value.id);
    // Keep baseline in sync for status change so reconnecting alone doesn't leave a stale dirty flag
    const parsed = JSON.parse(baselineSnapshot.value) as InboxItem;
    parsed.status = 'connected';
    baselineSnapshot.value = JSON.stringify(parsed);
    emit(
      'toast',
      'Inbox Reconnected',
      `"${draft.value.name}" has been reauthorized and is receiving messages again.`,
      'success',
    );
  }, 900);
}
</script>
