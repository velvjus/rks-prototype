<template>
  <!-- ═══════════════════════════════════════════════════════════════
       VERSION A: SLIDEOUT PANEL (Desktop push >=1280px, Tablet overlay, Mobile sheet)
       ═══════════════════════════════════════════════════════════════ -->
  <aside
    v-if="rakanai.panelMode === 'slideout'"
    id="rakanai-assistant-panel"
    role="complementary"
    aria-label="RakanAI assistant"
    :aria-hidden="!rakanai.isOpen"
    @keydown="handlePanelKeyDown"
    class="bg-card text-foreground border-l border-border flex flex-col shrink-0 overflow-hidden"
    :class="slideoutLayoutClasses"
    :style="slideoutInlineStyle"
  >
    <!-- Desktop Left-Edge Resize Handle (>=1280px) -->
    <div
      v-if="isDesktop && rakanai.isOpen"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize RakanAI panel"
      :aria-valuenow="rakanai.panelWidth"
      :aria-valuemin="PANEL_MIN_WIDTH"
      :aria-valuemax="PANEL_MAX_WIDTH"
      tabindex="0"
      @pointerdown="startResize"
      @keydown="handleResizeKeyDown"
      class="absolute left-0 top-0 bottom-0 w-1.5 -ml-0.5 cursor-col-resize z-20 group focus-visible:outline-none focus-visible:bg-primary/40"
    >
      <div
        class="w-0.5 h-full mx-auto transition-colors"
        :class="rakanai.isResizing ? 'bg-primary' : 'bg-transparent group-hover:bg-primary/50'"
      />
    </div>

    <!-- Inner fixed-width wrapper prevents content squishing during desktop width transition -->
    <div class="flex flex-col h-full min-h-0" :style="slideoutInnerStyle">
      <RakanAIChatContent :is-mobile="isMobile" />
    </div>
  </aside>

  <!-- ═══════════════════════════════════════════════════════════════
       VERSION B: OVERLAPPING DRAGGABLE FLOATING CHATBOX (>=768px) / Full-screen (<768px)
       ═══════════════════════════════════════════════════════════════ -->
  <Transition
    v-else
    enter-active-class="transition-all duration-[220ms] ease-out"
    enter-from-class="opacity-0 scale-95 translate-y-3"
    enter-to-class="opacity-100 scale-100 translate-y-0"
    leave-active-class="transition-all duration-[160ms] ease-in"
    leave-from-class="opacity-100 scale-100 translate-y-0"
    leave-to-class="opacity-0 scale-95 translate-y-2"
  >
    <aside
      v-if="rakanai.isOpen"
      id="rakanai-assistant-panel"
      role="complementary"
      aria-label="RakanAI assistant"
      @keydown="handlePanelKeyDown"
      class="fixed bg-card text-foreground flex flex-col overflow-hidden"
      :class="floatingLayoutClasses"
      :style="floatingInlineStyle"
    >
      <!-- Left-Edge Resize Handle for floating chatbox (>=768px) -->
      <div
        v-if="!isMobile"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize RakanAI chatbox width"
        :aria-valuenow="rakanai.panelWidth"
        :aria-valuemin="PANEL_MIN_WIDTH"
        :aria-valuemax="PANEL_MAX_WIDTH"
        tabindex="0"
        @pointerdown="startResize"
        @keydown="handleResizeKeyDown"
        class="absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize z-20 group focus-visible:outline-none focus-visible:bg-primary/40"
      >
        <div
          class="w-0.5 h-full mx-auto transition-colors"
          :class="rakanai.isResizing ? 'bg-primary' : 'bg-transparent group-hover:bg-primary/50'"
        />
      </div>

      <RakanAIChatContent
        :draggable-header="!isMobile"
        :is-dragging="isDraggingBox"
        :is-mobile="isMobile"
        @header-pointerdown="startFloatingDrag"
      />
    </aside>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { PANEL_MAX_WIDTH, PANEL_MIN_WIDTH } from '../storage';
import { useRakanAIStore } from '../store';
import RakanAIChatContent from './RakanAIChatContent.vue';

const rakanai = useRakanAIStore();

const viewportWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1440);
const viewportHeight = ref(typeof window !== 'undefined' ? window.innerHeight : 900);
const isDraggingBox = ref(false);

const isDesktop = computed(() => viewportWidth.value >= 1280);
const isMobile = computed(() => viewportWidth.value < 768);

const FLOATING_TOP_MIN = 60; // Stay below the 52px top bar
const FLOATING_EDGE_MARGIN = 16;

const floatingWidth = computed(() =>
  Math.min(rakanai.panelWidth, Math.max(PANEL_MIN_WIDTH, viewportWidth.value - FLOATING_EDGE_MARGIN * 2))
);

const floatingHeight = computed(() =>
  Math.min(600, Math.max(420, viewportHeight.value - FLOATING_TOP_MIN - FLOATING_EDGE_MARGIN * 2))
);

const clampedFloatingPos = computed(() => {
  const maxX = Math.max(FLOATING_EDGE_MARGIN, viewportWidth.value - floatingWidth.value - FLOATING_EDGE_MARGIN);
  const maxY = Math.max(FLOATING_TOP_MIN, viewportHeight.value - floatingHeight.value - FLOATING_EDGE_MARGIN);

  if (!rakanai.floatingPos) {
    // Default position: bottom-right corner with breathing room
    return { x: maxX, y: maxY };
  }

  return {
    x: Math.min(maxX, Math.max(FLOATING_EDGE_MARGIN, rakanai.floatingPos.x)),
    y: Math.min(maxY, Math.max(FLOATING_TOP_MIN, rakanai.floatingPos.y)),
  };
});

// --- Slideout classes & inline styles ---
const slideoutLayoutClasses = computed(() => {
  if (isDesktop.value) {
    return [
      'relative h-full z-30',
      rakanai.isResizing ? 'transition-none' : 'transition-[width,opacity] ease-out',
      rakanai.isOpen ? 'duration-200 opacity-100' : 'duration-[180ms] opacity-0 border-l-0 pointer-events-none',
    ];
  }
  if (isMobile.value) {
    return [
      'fixed inset-0 z-[80] w-full h-full border-l-0 transition-transform',
      rakanai.isOpen
        ? 'duration-[250ms] ease-out translate-x-0'
        : 'duration-[180ms] ease-in translate-x-full pointer-events-none',
    ];
  }
  return [
    'fixed top-[52px] right-0 bottom-0 z-[70] shadow-2xl transition-transform',
    rakanai.isOpen
      ? 'duration-[250ms] ease-out translate-x-0'
      : 'duration-[180ms] ease-in translate-x-full pointer-events-none',
  ];
});

const slideoutInlineStyle = computed(() => {
  if (isDesktop.value) {
    return { width: rakanai.isOpen ? `${rakanai.panelWidth}px` : '0px' };
  }
  if (isMobile.value) {
    return { width: '100%' };
  }
  return { width: `${rakanai.panelWidth}px` };
});

const slideoutInnerStyle = computed(() => {
  if (isMobile.value) return { width: '100%' };
  return { width: `${rakanai.panelWidth}px` };
});

// --- Floating chatbox classes & inline styles ---
const floatingLayoutClasses = computed(() => {
  if (isMobile.value) {
    return 'inset-0 z-[80] w-full h-full rounded-none border-0';
  }
  return [
    'z-[75] rounded-2xl border shadow-2xl',
    isDraggingBox.value ? 'border-primary/60 ring-2 ring-primary/20' : 'border-border',
  ];
});

const floatingInlineStyle = computed(() => {
  if (isMobile.value) {
    return { width: '100%', height: '100%' };
  }
  return {
    left: `${clampedFloatingPos.value.x}px`,
    top: `${clampedFloatingPos.value.y}px`,
    width: `${floatingWidth.value}px`,
    height: `${floatingHeight.value}px`,
  };
});

function handlePanelKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && rakanai.isOpen) {
    e.stopPropagation();
    rakanai.minimize();
  }
}

// --- 2D Drag logic for Floating Chatbox ---
let dragStartClientX = 0;
let dragStartClientY = 0;
let dragOriginX = 0;
let dragOriginY = 0;

function startFloatingDrag(e: PointerEvent) {
  if (isMobile.value || e.button !== 0) return;
  e.preventDefault();
  isDraggingBox.value = true;
  dragStartClientX = e.clientX;
  dragStartClientY = e.clientY;
  dragOriginX = clampedFloatingPos.value.x;
  dragOriginY = clampedFloatingPos.value.y;

  document.body.style.userSelect = 'none';
  document.body.style.cursor = 'grabbing';
  window.addEventListener('pointermove', onFloatingDragMove);
  window.addEventListener('pointerup', stopFloatingDrag, { once: true });
}

function onFloatingDragMove(e: PointerEvent) {
  const dx = e.clientX - dragStartClientX;
  const dy = e.clientY - dragStartClientY;

  const maxX = Math.max(FLOATING_EDGE_MARGIN, viewportWidth.value - floatingWidth.value - FLOATING_EDGE_MARGIN);
  const maxY = Math.max(FLOATING_TOP_MIN, viewportHeight.value - floatingHeight.value - FLOATING_EDGE_MARGIN);

  const nextX = Math.min(maxX, Math.max(FLOATING_EDGE_MARGIN, dragOriginX + dx));
  const nextY = Math.min(maxY, Math.max(FLOATING_TOP_MIN, dragOriginY + dy));

  rakanai.setFloatingPos({ x: nextX, y: nextY });
}

function stopFloatingDrag() {
  isDraggingBox.value = false;
  document.body.style.userSelect = '';
  document.body.style.cursor = '';
  window.removeEventListener('pointermove', onFloatingDragMove);
}

// --- Left-Edge Resize Logic (works in both Slideout & Floating modes) ---
let resizeStartX = 0;
let resizeStartWidth = 400;
let resizeStartLeftX = 0;

function startResize(e: PointerEvent) {
  if (isMobile.value) return;
  e.preventDefault();
  rakanai.isResizing = true;
  resizeStartX = e.clientX;
  resizeStartWidth = rakanai.panelWidth;
  resizeStartLeftX = clampedFloatingPos.value.x;
  document.body.style.userSelect = 'none';
  document.body.style.cursor = 'col-resize';
  window.addEventListener('pointermove', onResizeMove);
  window.addEventListener('pointerup', stopResize, { once: true });
}

function onResizeMove(e: PointerEvent) {
  const delta = resizeStartX - e.clientX;
  const prevWidth = rakanai.panelWidth;
  rakanai.setPanelWidth(resizeStartWidth + delta);
  // In floating mode, keep right edge anchored while resizing from the left edge
  if (rakanai.panelMode === 'floating' && rakanai.panelWidth !== prevWidth) {
    const appliedDelta = rakanai.panelWidth - resizeStartWidth;
    const nextX = Math.max(FLOATING_EDGE_MARGIN, resizeStartLeftX - appliedDelta);
    rakanai.setFloatingPos({ x: nextX, y: clampedFloatingPos.value.y });
  }
}

function stopResize() {
  rakanai.isResizing = false;
  document.body.style.userSelect = '';
  document.body.style.cursor = '';
  window.removeEventListener('pointermove', onResizeMove);
}

function handleResizeKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    rakanai.setPanelWidth(rakanai.panelWidth + 20);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    rakanai.setPanelWidth(rakanai.panelWidth - 20);
  }
}

function handleWindowResize() {
  viewportWidth.value = window.innerWidth;
  viewportHeight.value = window.innerHeight;
}

onMounted(() => {
  window.addEventListener('resize', handleWindowResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleWindowResize);
  window.removeEventListener('pointermove', onResizeMove);
  window.removeEventListener('pointermove', onFloatingDragMove);
});
</script>
