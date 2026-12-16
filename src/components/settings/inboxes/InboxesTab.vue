<template>
  <div>
    <!-- Add Inbox Wizard -->
    <AddInboxWizard
      v-if="mode === 'wizard'"
      @cancel="goToList"
      @done="goToList"
      @configure-created="openInbox"
      @toast="(t, m, ty) => emit('toast', t, m, ty)"
    />

    <!-- Inbox Detail Workspace -->
    <InboxDetailView
      v-else-if="mode === 'detail' && activeInboxId"
      :inbox-id="activeInboxId"
      :section="activeSection"
      @back="goToList"
      @update:section="updateSection"
      @toast="(t, m, ty) => emit('toast', t, m, ty)"
    />

    <!-- Inboxes List View -->
    <InboxListView
      v-else
      @add-inbox="openWizard"
      @open-inbox="openInbox"
      @toast="(t, m, ty) => emit('toast', t, m, ty)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useInboxesStore } from '@/stores/inboxes';
import type { InboxDetailTabId } from '@/types/inboxes';
import InboxListView from './InboxListView.vue';
import InboxDetailView from './InboxDetailView.vue';
import AddInboxWizard from './AddInboxWizard.vue';

const emit = defineEmits<{
  (e: 'toast', title: string, message: string, type: 'success' | 'warning' | 'info'): void;
}>();

const route = useRoute();
const router = useRouter();
const store = useInboxesStore();

const mode = ref<'list' | 'detail' | 'wizard'>('list');
const activeInboxId = ref<string | null>(null);
const activeSection = ref<InboxDetailTabId>('general');

const VALID_SECTIONS: InboxDetailTabId[] = [
  'general',
  'team',
  'hours',
  'csat',
  'prechat',
  'widget',
  'guided-flow',
  'email-sync',
  'call-settings',
  'install-security',
];

// Sync URL query params -> local state (/settings?tab=inboxes&inbox=<id>&section=<tabId>)
watch(
  () => [route.query.inbox, route.query.section],
  ([inboxParam, sectionParam]) => {
    if (typeof inboxParam === 'string' && inboxParam) {
      if (inboxParam === 'new') {
        mode.value = 'wizard';
        activeInboxId.value = null;
        return;
      }
      const exists = store.getInboxById(inboxParam);
      if (exists) {
        activeInboxId.value = exists.id;
        activeSection.value =
          typeof sectionParam === 'string' &&
          VALID_SECTIONS.includes(sectionParam as InboxDetailTabId)
            ? (sectionParam as InboxDetailTabId)
            : 'general';
        mode.value = 'detail';
        return;
      }
    }
    if (mode.value !== 'wizard') {
      mode.value = 'list';
      activeInboxId.value = null;
    }
  },
  { immediate: true },
);

const currentTabQuery = computed(() =>
  typeof route.query.tab === 'string' ? route.query.tab : 'inboxes',
);

function goToList() {
  mode.value = 'list';
  activeInboxId.value = null;
  router.replace({
    path: '/settings',
    query: { tab: currentTabQuery.value },
  });
}

function openWizard() {
  mode.value = 'wizard';
  activeInboxId.value = null;
  router.replace({
    path: '/settings',
    query: { tab: currentTabQuery.value, inbox: 'new' },
  });
}

function openInbox(inboxId: string) {
  activeInboxId.value = inboxId;
  activeSection.value = 'general';
  mode.value = 'detail';
  router.replace({
    path: '/settings',
    query: { tab: currentTabQuery.value, inbox: inboxId, section: 'general' },
  });
}

function updateSection(section: InboxDetailTabId) {
  activeSection.value = section;
  if (activeInboxId.value) {
    router.replace({
      path: '/settings',
      query: { tab: currentTabQuery.value, inbox: activeInboxId.value, section },
    });
  }
}
</script>
