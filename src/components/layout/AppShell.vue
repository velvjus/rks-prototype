<template>
  <div v-if="route.meta.standalone" class="h-screen w-full overflow-y-auto bg-background font-sans">
    <slot></slot>
  </div>

  <div v-else class="h-screen w-full flex flex-col bg-background overflow-hidden font-sans">
    <TopNav />

    <div class="flex-1 flex overflow-hidden relative min-w-0">
      <Sidebar />

      <!-- Click-outside backdrop -->
      <div
        v-if="ui.isSecondaryPanelOpen"
        class="fixed inset-0 z-30"
        @click="ui.closeSecondaryPanel"
      ></div>

      <!-- Secondary Panel -->
      <SecondaryPanel
        :is-open="ui.isSecondaryPanelOpen"
        :title="ui.activeParentItem"
        @close="ui.closeSecondaryPanel"
      />

      <!-- Main Content Area (shrinks/reflows cleanly when RakanAI docks on desktop >=1280px) -->
      <main
        :class="[
          'flex-1 min-w-0 bg-background transition-all duration-200 relative',
          route.meta.fullWidth
            ? 'overflow-hidden h-full max-h-full flex flex-col min-h-0'
            : 'overflow-y-auto [scrollbar-gutter:stable]',
        ]"
      >
        <div v-if="!route.meta.fullWidth" class="px-4 sm:px-6 lg:px-8 py-6 md:py-8 max-w-7xl mx-auto w-full">
          <slot></slot>
        </div>
        <slot v-else></slot>

        <!-- Small Simple Partner Track Switcher Tab (Bottom left of content screen) -->
        <PartnerTrackSwitcher v-if="route.path.startsWith('/partner') && route.name !== 'partner-register'" />
      </main>

      <!-- RakanAI Assistant Panel (docked flex sibling >=1280px, overlay 768–1279px, full-screen <768px) -->
      <RakanAIPanel />

      <!-- RakanAI Global Orchestrator (shortcut ?, URL query overrides, tucked launcher, page guide modal) -->
      <RakanAIRoot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useUIStore } from '@/stores/ui';
import { RakanAIPanel, RakanAIRoot } from '@/features/rakanai';
import TopNav from './TopNav.vue';
import Sidebar from './Sidebar.vue';
import SecondaryPanel from './SecondaryPanel.vue';
import PartnerTrackSwitcher from '@/components/partner/PartnerTrackSwitcher.vue';

const ui = useUIStore();
const route = useRoute();

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && ui.isSecondaryPanelOpen) {
    ui.closeSecondaryPanel();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
});
</script>
