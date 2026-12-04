<template>
  <nav aria-label="Onboarding Progress" class="w-full bg-transparent pt-6 sm:pt-8 pb-3 px-6 shrink-0">
    <div class="max-w-xl mx-auto space-y-2">
      <!-- Top Text Row: Step Counter, Subtitle & Discreet Exit -->
      <div class="flex items-center justify-between text-xs">
        <span class="font-bold text-primary tracking-wider uppercase text-[11px]">
          Step {{ currentStep }} of 5
        </span>
        <div class="flex items-center gap-2.5">
          <span class="text-muted-foreground font-medium text-xs">
            {{ currentStepSubtitle }}
          </span>
          <span class="text-muted-foreground/40 select-none">·</span>
          <router-link
            to="/dashboard"
            class="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Exit
          </router-link>
        </div>
      </div>

      <!-- Segmented Progress Bar (All steps clickable for direct jump/skip) -->
      <div
        class="grid grid-cols-5 gap-2.5"
        role="progressbar"
        :aria-valuenow="currentStep"
        aria-valuemin="1"
        aria-valuemax="5"
      >
        <button
          v-for="s in 5"
          :key="s"
          type="button"
          @click="onStepClick(s)"
          class="group py-1.5 -my-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
          :title="`Step ${s}: ${subtitles[s]}`"
          :aria-label="`Go to step ${s}: ${subtitles[s]}`"
        >
          <span
            class="block h-1.5 w-full rounded-full transition-all duration-300"
            :class="
              currentStep >= s
                ? 'bg-primary group-hover:opacity-80'
                : 'bg-muted group-hover:bg-primary/40'
            "
          ></span>
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  currentStep: number;
  completedSteps: number[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'changeStep', step: number): void;
}>();

const subtitles: Record<number, string> = {
  1: 'Company details & primary use case',
  2: 'Country & operating currency',
  3: 'Team size & primary industry',
  4: 'Select subscription plan',
  5: 'Payment method (optional)',
};

const currentStepSubtitle = computed(() => {
  return subtitles[props.currentStep] || 'Workspace setup';
});

function onStepClick(id: number) {
  emit('changeStep', id);
}
</script>
