<template>
  <header class="h-[52px] bg-rail border-b border-rail-border flex items-center justify-between px-3 sm:px-4 shrink-0 z-[60]">
    <!-- Left Cluster -->
    <div class="flex items-center gap-2 sm:gap-3 sm:w-[202px] shrink-0">
      <button
        type="button"
        @click="ui.toggleSidebar"
        aria-label="Toggle sidebar"
        class="p-1.5 text-rail-muted-foreground hover:text-rail-foreground rounded-lg hover:bg-rail-active transition-colors outline-none focus-visible:ring-2 focus-visible:ring-rail-muted-foreground cursor-pointer"
      >
        <Menu class="w-4.5 h-4.5" />
      </button>
      <div class="flex items-center gap-2">
        <img :src="logomarkColoredUrl" class="w-6 h-6 flex-shrink-0" alt="RakanSales Logomark" />
        <span class="hidden sm:inline text-rail-foreground font-bold text-base tracking-tight select-none">
          <span class="text-primary">Rakan</span><span class="text-brand-secondary">Sales</span>
        </span>
      </div>
    </div>

    <!-- Center Cluster: Search -->
    <div class="flex-1 max-w-sm mx-2 sm:mx-4 min-w-0">
      <div class="relative group">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search class="h-3.5 w-3.5 text-rail-muted-foreground" />
        </div>
        <input
          ref="searchInput"
          type="text"
          class="block w-full pl-9 pr-3 sm:pr-12 py-1.5 bg-rail-active border border-transparent rounded-full text-xs text-rail-foreground placeholder:text-rail-muted-foreground focus:border-rail-border focus:bg-rail-active/80 outline-none transition-colors"
          placeholder="Search..."
        />
        <div class="hidden sm:flex absolute inset-y-0 right-0 pr-3 items-center pointer-events-none">
          <span class="text-[10px] text-rail-muted-foreground font-medium tracking-widest">{{ isMac ? '⌘K' : 'Ctrl+K' }}</span>
        </div>
      </div>
    </div>

    <!-- Right Cluster -->
    <div class="flex items-center gap-1.5 sm:gap-2 justify-end sm:min-w-[202px] shrink-0">
      <!-- Prominent One-Click RakanAI Help Pill (with Hover Mascot Peek & Daily Wave) -->
      <TopBarHelpButton />

      <!-- Theme Toggle Utility Button -->
      <button
        type="button"
        @click="theme.toggleTheme()"
        class="relative p-1.5 rounded-full text-rail-muted-foreground hover:text-rail-foreground hover:bg-rail-active transition-colors outline-none focus-visible:ring-2 focus-visible:ring-rail-muted-foreground cursor-pointer"
        :title="theme.isDark.value ? 'Switch to light mode' : 'Switch to dark mode'"
        aria-label="Toggle theme"
      >
        <Sun v-if="theme.isDark.value" class="w-[18px] h-[18px]" />
        <Moon v-else class="w-[18px] h-[18px]" />
      </button>

      <!-- Notification Utility -->
      <button
        type="button"
        aria-label="Notifications"
        class="relative p-1.5 text-rail-muted-foreground hover:text-rail-foreground rounded-full hover:bg-rail-active transition-colors outline-none focus-visible:ring-2 focus-visible:ring-rail-muted-foreground cursor-pointer"
      >
        <Bell class="w-[18px] h-[18px]" />
        <span class="absolute top-1 right-1 block w-1.5 h-1.5 rounded-full bg-primary ring-2 ring-rail"></span>
      </button>

      <!-- User Profile -->
      <button
        type="button"
        aria-label="User profile"
        class="flex items-center gap-1.5 pl-1 pr-1 py-1 rounded-full hover:bg-rail-active transition-colors outline-none focus-visible:ring-2 focus-visible:ring-rail-muted-foreground cursor-pointer"
      >
        <div class="relative">
          <div class="w-7 h-7 rounded-full bg-primary/20 text-primary font-medium text-xs flex items-center justify-center">
            J
          </div>
          <span class="absolute bottom-0 right-0 block w-2 h-2 rounded-full bg-primary ring-2 ring-rail"></span>
        </div>
        <ChevronDown class="hidden sm:block w-3.5 h-3.5 text-rail-muted-foreground" />
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  Sun,
  Moon,
} from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import { useUIStore } from '@/stores/ui';
import { TopBarHelpButton } from '@/features/rakanai';
import logomarkColoredUrl from '@/assets/logo/RKS Logomark 01.svg';

const theme = useTheme();
const ui = useUIStore();
const searchInput = ref<HTMLInputElement | null>(null);
const isMac = typeof window !== 'undefined' && window.navigator.platform.toUpperCase().indexOf('MAC') >= 0;

function handleKeyDown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    searchInput.value?.focus();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
});
</script>
