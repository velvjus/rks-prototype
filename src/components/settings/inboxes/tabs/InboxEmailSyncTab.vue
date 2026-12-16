<template>
  <div class="space-y-6">
    <section class="bg-card border border-border rounded-2xl p-6 space-y-6 shadow-xs">
      <div class="border-b border-border pb-4">
        <h3 class="text-sm font-semibold text-foreground">Sync Past Emails</h3>
        <p class="text-xs text-muted-foreground mt-0.5">
          Import historical emails as resolved conversations with their original timestamps. No agent notifications will be triggered.
        </p>
      </div>

      <!-- Sync Range Radio Cards -->
      <div class="space-y-2.5">
        <label class="block text-xs font-semibold text-foreground">Sync Range</label>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            @click="draft.emailSync.syncRange = '3_months'"
            class="p-4 rounded-xl border-2 text-left cursor-pointer transition-all space-y-1.5"
            :class="
              draft.emailSync.syncRange === '3_months'
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:border-primary/40'
            "
          >
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-foreground">Last 3 months</span>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/15 text-primary">
                Recommended
              </span>
            </div>
            <p class="text-[11px] text-muted-foreground">
              Imports recent threads quickly without cluttering your inbox archive.
            </p>
          </button>

          <button
            type="button"
            @click="draft.emailSync.syncRange = 'all'"
            class="p-4 rounded-xl border-2 text-left cursor-pointer transition-all space-y-1.5"
            :class="
              draft.emailSync.syncRange === 'all'
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:border-primary/40'
            "
          >
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-foreground">All emails</span>
              <span class="text-[10px] font-medium text-muted-foreground">Full archive</span>
            </div>
            <p class="text-[11px] text-muted-foreground">
              Imports your entire mailbox history. Larger accounts may take several minutes.
            </p>
          </button>
        </div>
      </div>

      <!-- Simulated Progress Bar -->
      <div v-if="syncing" class="p-4 rounded-xl bg-muted/40 border border-border space-y-2.5">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-foreground flex items-center gap-2">
            <Loader2 class="w-3.5 h-3.5 text-primary animate-spin" />
            {{ syncStatusText }}
          </span>
          <span class="font-semibold text-primary tabular-nums">{{ syncProgress }}%</span>
        </div>
        <div class="w-full h-2 rounded-full bg-muted overflow-hidden">
          <div
            class="h-full bg-primary transition-all duration-200 rounded-full"
            :style="{ width: `${syncProgress}%` }"
          />
        </div>
      </div>

      <!-- Last Synced Summary + Trigger Button -->
      <div class="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
        <div class="text-xs text-muted-foreground">
          <template v-if="draft.emailSync.lastSyncedAt">
            Last synced <strong class="text-foreground">{{ draft.emailSync.lastSyncedAt }}</strong>
            • {{ draft.emailSync.lastSyncedCount }} conversations imported
          </template>
          <template v-else>
            No historical sync has been run yet for {{ draft.emailSync.emailAddress || draft.subtitle }}.
          </template>
        </div>

        <button
          type="button"
          :disabled="syncing"
          @click="runEmailSync"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer shadow-xs disabled:opacity-60 transition-colors"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': syncing }" />
          {{ syncing ? 'Syncing Emails...' : 'Sync Emails' }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Loader2, RefreshCw } from 'lucide-vue-next';
import type { InboxItem } from '@/types/inboxes';

const props = defineProps<{
  draft: InboxItem;
}>();

const emit = defineEmits<{
  (e: 'toast', title: string, message: string, type: 'success' | 'warning' | 'info'): void;
}>();

const syncing = ref(false);
const syncProgress = ref(0);
const syncStatusText = ref('Connecting to mailbox...');

function runEmailSync() {
  if (syncing.value) return;
  syncing.value = true;
  syncProgress.value = 10;
  syncStatusText.value = 'Fetching historical messages...';

  const importedTarget = props.draft.emailSync.syncRange === 'all' ? 418 : 142;

  const timer = window.setInterval(() => {
    if (syncProgress.value < 45) {
      syncProgress.value += 15;
      syncStatusText.value = 'Fetching messages & matching contacts...';
    } else if (syncProgress.value < 85) {
      syncProgress.value += 20;
      syncStatusText.value = 'Importing resolved conversations...';
    } else {
      syncProgress.value = 100;
      syncStatusText.value = `Imported ${importedTarget} conversations`;
      window.clearInterval(timer);
      setTimeout(() => {
        syncing.value = false;
        props.draft.emailSync.lastSyncedAt = 'Just now';
        props.draft.emailSync.lastSyncedCount = importedTarget;
        emit(
          'toast',
          'Email Sync Complete',
          `Imported ${importedTarget} historical conversations into ${props.draft.name}.`,
          'success',
        );
      }, 450);
    }
  }, 420);
}
</script>
