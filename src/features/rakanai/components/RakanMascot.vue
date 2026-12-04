<template>
  <span
    class="inline-flex items-center justify-center shrink-0 select-none overflow-hidden"
    :class="[
      variant === 'avatar' ? 'rounded-full' : '',
      wrapperClass,
    ]"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
    <img
      v-if="!imgFailed"
      :src="assetSrc"
      :alt="alt"
      :width="size"
      :height="size"
      class="w-full h-full object-contain pointer-events-none select-none"
      :class="variant === 'avatar' ? 'object-cover rounded-full' : 'object-contain'"
      draggable="false"
      @error="imgFailed = true"
    />
    <!-- Clean semantic fallback if asset is swapped/missing -->
    <span
      v-else
      class="w-full h-full rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[10px] border border-primary/40"
      aria-hidden="true"
    >
      AI
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

/**
 * Reusable RakanAI mascot renderer.
 * Designed so static placeholder PNGs (`/rakanai/mascot-avatar.png`,
 * `/rakanai/mascot-wave.png`) can be swapped 1-for-1 with animated WebP
 * or Lottie players later without touching consumer components.
 */
const props = withDefaults(
  defineProps<{
    variant?: 'avatar' | 'wave';
    size?: number;
    alt?: string;
    wrapperClass?: string;
  }>(),
  {
    variant: 'avatar',
    size: 20,
    alt: 'RakanAI mascot',
    wrapperClass: '',
  }
);

const imgFailed = ref(false);

const assetSrc = computed(() =>
  props.variant === 'wave' ? '/rakanai/mascot-wave.png' : '/rakanai/mascot-avatar.png'
);
</script>
