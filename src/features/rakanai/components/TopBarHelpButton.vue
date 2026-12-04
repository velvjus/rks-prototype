<template>
  <div ref="containerRef" class="relative flex items-center">
    <!-- Primary Top-Bar Help Pill (One Click -> RakanAI Panel) -->
    <button
      ref="buttonRef"
      type="button"
      @click="handleHelpClick"
      @mouseenter="handlePointerEnter"
      @mouseleave="handlePointerLeave"
      @focus="handleFocusIn"
      @blur="handleFocusOut"
      aria-label="Help — Ask RakanAI"
      :aria-expanded="rakanai.isOpen"
      aria-controls="rakanai-assistant-panel"
      class="relative z-10 inline-flex items-center gap-1.5 pl-1.5 pr-3 py-1 rounded-full text-xs font-semibold transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-rail cursor-pointer border select-none"
      :class="
        rakanai.isOpen
          ? 'bg-primary text-primary-foreground border-primary shadow-sm'
          : 'bg-primary/15 text-rail-foreground border-primary/55 hover:bg-primary/25 hover:border-primary shadow-xs'
      "
    >
      <RakanMascot
        variant="avatar"
        :size="20"
        alt=""
        wrapper-class="ring-1 ring-primary/40"
      />
      <span class="tracking-tight">Help</span>
      <span
        v-if="rakanai.hasUnreadWhileMinimized && !rakanai.isOpen"
        class="w-1.5 h-1.5 rounded-full bg-brand-secondary shrink-0"
        aria-hidden="true"
      />
    </button>

    <!-- HOVER / FOCUS: Mascot Peek + Tooltip (strictly pointer-events-none so clicks never block) -->
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-3"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="isHoverPeekVisible && !rakanai.isOpen && !rakanai.isWaveVisible"
        role="tooltip"
        class="pointer-events-none absolute top-[calc(100%+4px)] right-0 z-[75] flex items-start gap-2.5"
      >
        <!-- Tooltip Card beside peeking mascot -->
        <div class="w-64 rounded-xl bg-popover text-popover-foreground border border-border shadow-xl p-3 mt-1.5">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-xs font-bold text-foreground">Ask RakanAI</span>
            <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
              AI Help
            </span>
          </div>
          <p class="text-[11px] text-muted-foreground leading-relaxed">
            The fastest way to learn RakanSales. Ask anything about this page and get step-by-step answers.
          </p>
          <div class="mt-2 pt-2 border-t border-border flex items-center justify-between text-[10px] text-muted-foreground">
            <span>Press <kbd class="px-1.5 py-0.5 rounded bg-muted border border-border font-semibold text-foreground">?</kbd> anytime</span>
            <span class="text-primary font-semibold">Click to open</span>
          </div>
        </div>

        <!-- Mascot peeking down ~24px beneath the Help button -->
        <div class="shrink-0 mr-2 pt-0.5 rakanai-mascot-wiggle-once">
          <RakanMascot variant="wave" :size="56" alt="RakanAI waving" />
        </div>
      </div>
    </Transition>

    <!-- DAILY ATTENTION WAVE (Once per calendar day, or ?rakanai=wave) -->
    <Transition
      enter-active-class="transition-opacity duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-250 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="rakanai.isWaveVisible && !rakanai.isOpen"
        class="absolute top-[calc(100%+6px)] right-0 z-[78] flex items-start gap-2"
        role="status"
        aria-live="polite"
      >
        <!-- Clickable Speech Bubble -->
        <button
          type="button"
          @click="handleWaveClick"
          class="group relative w-64 text-left rounded-xl bg-popover text-popover-foreground border border-primary/40 shadow-xl p-3 mt-2 cursor-pointer hover:border-primary transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div class="flex items-start gap-2">
            <div class="flex-1 min-w-0">
              <p class="text-xs font-semibold text-foreground leading-snug">
                Hi! Stuck on something? Ask me — I know this page.
              </p>
              <p class="text-[10px] text-primary font-semibold mt-1 group-hover:underline">
                Open RakanAI →
              </p>
            </div>
          </div>
          <!-- Speech bubble tail pointing right toward mascot -->
          <span
            class="absolute -right-1.5 top-4 w-3 h-3 rotate-45 bg-popover border-t border-r border-primary/40"
            aria-hidden="true"
          />
        </button>

        <!-- Popping / Waving Mascot beneath Help button -->
        <button
          type="button"
          @click="handleWaveClick"
          aria-label="Open RakanAI assistant"
          class="shrink-0 mr-1 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl rakanai-mascot-wave-daily"
        >
          <RakanMascot variant="wave" :size="64" alt="RakanAI waving hello" />
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { useUIStore } from '@/stores/ui';
import { useRakanAIStore } from '../store';
import RakanMascot from './RakanMascot.vue';

const ui = useUIStore();
const rakanai = useRakanAIStore();

const containerRef = ref<HTMLElement | null>(null);
const buttonRef = ref<HTMLButtonElement | null>(null);

const isHoverPeekVisible = ref(false);
let hoverTimer: number | null = null;
let waveTriggerTimer: number | null = null;
let waveAutoRetractTimer: number | null = null;

function clearHoverTimer() {
  if (hoverTimer !== null) {
    window.clearTimeout(hoverTimer);
    hoverTimer = null;
  }
}

function handlePointerEnter() {
  if (rakanai.isOpen || rakanai.isWaveVisible) return;
  clearHoverTimer();
  hoverTimer = window.setTimeout(() => {
    isHoverPeekVisible.value = true;
  }, 150);
}

function handlePointerLeave() {
  clearHoverTimer();
  isHoverPeekVisible.value = false;
}

function handleFocusIn() {
  if (rakanai.isOpen || rakanai.isWaveVisible) return;
  // Only trigger focus peek for keyboard focus (:focus-visible), not programmatic focus restore on minimize
  if (!buttonRef.value?.matches(':focus-visible')) return;
  clearHoverTimer();
  hoverTimer = window.setTimeout(() => {
    isHoverPeekVisible.value = true;
  }, 150);
}

function handleFocusOut() {
  clearHoverTimer();
  isHoverPeekVisible.value = false;
}

function handleHelpClick() {
  clearHoverTimer();
  isHoverPeekVisible.value = false;
  if (rakanai.isOpen) {
    rakanai.minimize();
  } else {
    rakanai.open('topbar', buttonRef.value);
  }
}

function handleWaveClick() {
  clearWaveTimers();
  rakanai.open('wave', buttonRef.value);
}

function clearWaveTimers() {
  if (waveTriggerTimer !== null) {
    window.clearTimeout(waveTriggerTimer);
    waveTriggerTimer = null;
  }
  if (waveAutoRetractTimer !== null) {
    window.clearTimeout(waveAutoRetractTimer);
    waveAutoRetractTimer = null;
  }
}

function scheduleDailyWave(delayMs = 3000) {
  clearWaveTimers();
  waveTriggerTimer = window.setTimeout(() => {
    if (!rakanai.canTriggerDailyWave(ui.isDashboardTourOpen)) {
      return;
    }
    const forced = rakanai.waveForcedByQuery;
    rakanai.showDailyWave(forced);

    // Retract cleanly after ~4s (matches CSS keyframe timeline)
    waveAutoRetractTimer = window.setTimeout(() => {
      if (rakanai.isWaveVisible) {
        rakanai.dismissWave();
      }
    }, 4100);
  }, delayMs);
}

function handleDocumentPointerDown(e: PointerEvent) {
  if (!rakanai.isWaveVisible) return;
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    clearWaveTimers();
    rakanai.dismissWave();
  }
}

function handleDocumentKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && rakanai.isWaveVisible) {
    clearWaveTimers();
    rakanai.dismissWave();
  }
}

// If ?rakanai=wave sets waveForcedByQuery after mount, trigger swiftly
watch(
  () => rakanai.waveForcedByQuery,
  (forced) => {
    if (forced) {
      scheduleDailyWave(450);
    }
  }
);

// Hide wave immediately if a tour starts or panel opens
watch(
  () => [ui.isDashboardTourOpen, rakanai.isOpen],
  ([tourOpen, panelOpen]) => {
    if ((tourOpen || panelOpen) && rakanai.isWaveVisible) {
      clearWaveTimers();
      rakanai.dismissWave();
    }
  }
);

onMounted(() => {
  document.addEventListener('pointerdown', handleDocumentPointerDown);
  window.addEventListener('keydown', handleDocumentKeyDown);

  // Schedule daily wave after ~3s idle (or swiftly when forced via ?rakanai=wave)
  scheduleDailyWave(rakanai.waveForcedByQuery ? 450 : 3000);
});

onUnmounted(() => {
  clearHoverTimer();
  clearWaveTimers();
  document.removeEventListener('pointerdown', handleDocumentPointerDown);
  window.removeEventListener('keydown', handleDocumentKeyDown);
});
</script>
