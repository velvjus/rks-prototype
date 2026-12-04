<template>
  <Dialog :open="rakanai.isGuideModalOpen" @update:open="handleOpenChange">
    <DialogContent class="max-w-md bg-card border border-border text-foreground p-6 rounded-2xl shadow-2xl z-[90]">
      <DialogHeader>
        <div class="flex items-center gap-2 mb-1">
          <span class="p-1.5 rounded-lg bg-info/10 text-info border border-info/20">
            <BookOpen class="w-4 h-4" />
          </span>
          <span class="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">
            Page Guide
          </span>
        </div>
        <DialogTitle class="text-base font-bold text-foreground">
          How to use {{ rakanai.guidePage.pageName }}
        </DialogTitle>
        <DialogDescription class="text-xs text-muted-foreground">
          Quick reference and tips for {{ rakanai.guidePage.pageName }}.
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-3.5 my-2">
        <div class="p-3 bg-muted/50 rounded-xl border border-border text-xs text-muted-foreground leading-relaxed">
          {{ rakanai.guidePage.guideOverview }}
        </div>

        <div>
          <h4 class="text-xs font-semibold text-foreground uppercase tracking-wide mb-2">
            Key Highlights
          </h4>
          <ul class="space-y-1.5 text-xs text-muted-foreground">
            <li
              v-for="(tip, idx) in rakanai.guidePage.guideTips"
              :key="idx"
              class="flex items-start gap-2"
            >
              <Check class="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
              <span class="text-foreground">{{ tip.replace(/\*\*/g, '') }}</span>
            </li>
          </ul>
        </div>
      </div>

      <DialogFooter class="flex sm:justify-between items-center gap-2 pt-3 border-t border-border mt-2">
        <button
          type="button"
          @click="openHelpCenter"
          class="inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-medium transition-colors cursor-pointer"
        >
          <span>Open Help Center</span>
          <ExternalLink class="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          @click="rakanai.closeGuide()"
          class="px-4 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-xs font-medium transition-colors cursor-pointer"
        >
          Got it
        </button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { BookOpen, Check, ExternalLink } from 'lucide-vue-next';
import { toast } from 'vue-sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useUIStore } from '@/stores/ui';
import { useRakanAIStore } from '../store';

const rakanai = useRakanAIStore();
const ui = useUIStore();

function handleOpenChange(open: boolean) {
  if (!open) {
    rakanai.closeGuide();
  }
}

function openHelpCenter() {
  rakanai.closeGuide();
  ui.setActiveParent('Help Center', true);
  toast.info('Help Center', {
    description: `Opened guide section for /wiki/${rakanai.guidePage.guideSlug}.`,
  });
}
</script>
