<template>
  <RakanAILauncher />
  <PageGuideModal />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { toast } from 'vue-sonner';
import { useRakanAIStore } from '../store';
import PageGuideModal from './PageGuideModal.vue';
import RakanAILauncher from './RakanAILauncher.vue';

const rakanai = useRakanAIStore();
const route = useRoute();
const router = useRouter();

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

function handleGlobalKeyDown(e: KeyboardEvent) {
  // Ignore when user is typing in an input, textarea, select, or contenteditable
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (isEditableElement(e.target)) return;

  if (e.key === '?') {
    e.preventDefault();
    if (!rakanai.isOpen) {
      rakanai.open('shortcut', document.activeElement instanceof HTMLElement ? document.activeElement : null);
    } else {
      // Focus the chat textarea if already open
      const input = document.querySelector<HTMLTextAreaElement>('#rakanai-assistant-panel textarea');
      input?.focus();
    }
  }
}

function processDemoQueryParam() {
  const flag = route.query.rakanai;
  if (flag === 'reset') {
    rakanai.resetAllState();
    toast.success('RakanAI state reset', {
      description: 'Cleared daily wave date, launcher position, and chat session.',
    });
    const nextQuery = { ...route.query };
    delete nextQuery.rakanai;
    router.replace({ query: nextQuery });
  } else if (flag === 'wave') {
    rakanai.waveForcedByQuery = true;
  } else if (flag === 'floating' || flag === 'slideout') {
    rakanai.setPanelMode(flag);
  }
}

watch(
  () => route.path,
  (newPath) => {
    rakanai.handleRouteChange(newPath);
  },
  { immediate: true }
);

watch(
  () => route.query.rakanai,
  () => {
    processDemoQueryParam();
  },
  { immediate: true }
);

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeyDown);
});
</script>
