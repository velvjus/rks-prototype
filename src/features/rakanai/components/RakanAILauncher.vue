<template>
  <Transition
    enter-active-class="transition-all duration-200 ease-out"
    enter-from-class="opacity-0 translate-x-6"
    enter-to-class="opacity-100 translate-x-0"
    leave-active-class="transition-all duration-150 ease-in"
    leave-from-class="opacity-100 translate-x-0"
    leave-to-class="opacity-0 translate-x-6"
  >
    <div
      v-if="isVisible"
      ref="launcherWrapperRef"
      class="fixed right-0 z-[65] select-none touch-none"
      :style="{ top: `${clampedTopPx}px` }"
    >
      <!-- Tucked right-edge tab: exposes 54px at rest so the full mascot icon clears the scrollbar cleanly; slides out on hover/focus -->
      <div
        class="group/launcher relative flex items-center bg-card border border-r-0 border-border hover:border-primary/50 shadow-lg rounded-l-2xl transition-transform duration-200 ease-out"
        :class="
          isDragging
            ? 'translate-x-0 border-primary shadow-xl cursor-grabbing'
            : 'translate-x-[calc(100%-54px)] hover:translate-x-0 focus-within:translate-x-0'
        "
      >
        <!-- Primary interactive launcher button (drag vertically or click/Enter/Space to open) -->
        <button
          ref="launcherBtnRef"
          type="button"
          role="button"
          aria-label="Ask RakanAI — open help assistant (drag vertically to reposition)"
          @pointerdown="handlePointerDown"
          @keydown="handleKeyDown"
          class="relative flex items-center gap-2.5 pl-2.5 pr-2 py-2.5 min-h-[56px] min-w-[54px] text-left outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-l-2xl cursor-pointer"
        >
          <!-- Unread green dot when RakanAI replied while minimized -->
          <span
            v-if="rakanai.hasUnreadWhileMinimized"
            class="absolute left-1.5 top-2 w-2 h-2 rounded-full bg-primary ring-2 ring-card"
            aria-label="Unread reply from RakanAI"
          />

          <RakanMascot
            variant="avatar"
            :size="28"
            alt=""
            wrapper-class="ring-1 ring-primary/40 shrink-0"
          />

          <span class="text-xs font-semibold text-foreground whitespace-nowrap pr-0.5">
            Ask RakanAI
          </span>
        </button>

        <!-- Small ✕ hide button revealed when tab slides out -->
        <button
          type="button"
          @click.stop="handleHideLauncher"
          aria-label="Hide floating RakanAI button"
          title="Hide floating button"
          class="mr-1.5 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { X } from 'lucide-vue-next';
import { toast } from 'vue-sonner';
import { useRakanAIStore } from '../store';
import RakanMascot from './RakanMascot.vue';

const rakanai = useRakanAIStore();

const launcherWrapperRef = ref<HTMLElement | null>(null);
const launcherBtnRef = ref<HTMLButtonElement | null>(null);

const viewportHeight = ref(typeof window !== 'undefined' ? window.innerHeight : 900);
const viewportWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1440);
const isDragging = ref(false);

const TAB_HEIGHT = 56;
const TOP_SAFE_MARGIN = 68; // Stay clear of the 52px top bar

const bottomSafeMargin = computed(() => (viewportWidth.value < 768 ? 96 : 24));

const defaultTopPx = computed(() => {
  // On mobile, sit higher above bottom navigation & form action bars
  if (viewportWidth.value < 768) {
    return Math.round(viewportHeight.value * 0.56);
  }
  return Math.round(viewportHeight.value * 0.68);
});

const clampedTopPx = computed(() => {
  const minY = TOP_SAFE_MARGIN;
  const maxY = Math.max(minY, viewportHeight.value - TAB_HEIGHT - bottomSafeMargin.value);
  const target = rakanai.launcherY ?? defaultTopPx.value;
  return Math.min(maxY, Math.max(minY, target));
});

const isVisible = computed(() => !rakanai.isOpen && !rakanai.isLauncherHidden);

// Vertical-only drag with 4px deadzone so clicks always work reliably
let startClientY = 0;
let startTopY = 0;
let hasMovedBeyondThreshold = false;

function handlePointerDown(e: PointerEvent) {
  if (e.button !== 0) return;
  startClientY = e.clientY;
  startTopY = clampedTopPx.value;
  hasMovedBeyondThreshold = false;

  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp, { once: true });
}

function handlePointerMove(e: PointerEvent) {
  const deltaY = e.clientY - startClientY;
  if (!hasMovedBeyondThreshold && Math.abs(deltaY) < 4) {
    return;
  }

  hasMovedBeyondThreshold = true;
  isDragging.value = true;

  const minY = TOP_SAFE_MARGIN;
  const maxY = Math.max(minY, viewportHeight.value - TAB_HEIGHT - bottomSafeMargin.value);
  const nextY = Math.min(maxY, Math.max(minY, startTopY + deltaY));
  rakanai.setLauncherY(nextY);
}

function handlePointerUp() {
  window.removeEventListener('pointermove', handlePointerMove);
  isDragging.value = false;

  if (!hasMovedBeyondThreshold) {
    rakanai.open('launcher', launcherBtnRef.value);
  }
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    rakanai.open('launcher', launcherBtnRef.value);
  }
}

function handleHideLauncher() {
  rakanai.hideLauncher();
  toast('RakanAI hidden — open it anytime from Help in the top bar or press ?', {
    action: {
      label: 'Undo',
      onClick: () => {
        rakanai.showLauncher();
      },
    },
  });
}

function handleResize() {
  viewportHeight.value = window.innerHeight;
  viewportWidth.value = window.innerWidth;
}

onMounted(() => {
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  window.removeEventListener('pointermove', handlePointerMove);
});
</script>
