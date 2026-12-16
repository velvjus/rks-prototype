<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <!-- Left Column: Configuration (~60%) -->
    <section class="lg:col-span-7 bg-card border border-border rounded-2xl p-6 space-y-6 shadow-xs">
      <div class="flex items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <h3 class="text-sm font-semibold text-foreground">CSAT Survey</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Automatically collect customer satisfaction ratings after conversations are resolved.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="draft.csat.enabled"
          aria-label="Enable CSAT Survey"
          @click="draft.csat.enabled = !draft.csat.enabled"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
          :class="draft.csat.enabled ? 'bg-primary' : 'bg-muted'"
        >
          <span
            class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
            :class="draft.csat.enabled ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <div
        v-if="!draft.csat.enabled"
        class="p-3.5 rounded-xl bg-muted/50 border border-border flex items-center gap-2.5 text-xs text-muted-foreground"
      >
        <Info class="w-4 h-4 shrink-0 text-muted-foreground" />
        CSAT Survey is currently turned off for this inbox. Enable it above to send post-resolution ratings.
      </div>

      <div class="space-y-6 transition-opacity" :class="{ 'opacity-50 pointer-events-none select-none': !draft.csat.enabled }">
        <!-- Rating Scale -->
        <div class="space-y-2">
          <label class="block text-xs font-semibold text-foreground">Rating Scale</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              @click="draft.csat.scale = 'emoji'; previewRating = null; previewSubmitted = false"
              class="p-4 rounded-xl border-2 text-left cursor-pointer transition-all space-y-2"
              :class="
                draft.csat.scale === 'emoji'
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-card hover:border-primary/40'
              "
            >
              <div class="text-xs font-semibold text-foreground">Emoji Scale</div>
              <div class="text-lg tracking-widest">😞 😑 😐 😀 😍</div>
              <p class="text-[11px] text-muted-foreground">Friendly visual feedback ideal for chat.</p>
            </button>

            <button
              type="button"
              @click="draft.csat.scale = 'stars'; previewRating = null; previewSubmitted = false"
              class="p-4 rounded-xl border-2 text-left cursor-pointer transition-all space-y-2"
              :class="
                draft.csat.scale === 'stars'
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-card hover:border-primary/40'
              "
            >
              <div class="text-xs font-semibold text-foreground">5-Star Scale</div>
              <div class="flex items-center gap-1 text-warning">
                <Star v-for="n in 5" :key="n" class="w-4 h-4 fill-current" />
              </div>
              <p class="text-[11px] text-muted-foreground">Classic 1 to 5 star satisfaction rating.</p>
            </button>
          </div>
        </div>

        <!-- Survey Message -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label class="text-xs font-semibold text-foreground">Survey Message</label>
            <span class="text-[11px] text-muted-foreground tabular-nums">
              {{ draft.csat.message.length }} / 200
            </span>
          </div>
          <textarea
            v-model="draft.csat.message"
            maxlength="200"
            rows="3"
            placeholder="How would you rate the support you received today?"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>

        <!-- Trigger Rule (Survey Filter) -->
        <div class="space-y-3 p-4 rounded-xl bg-muted/30 border border-border">
          <div class="text-xs font-semibold text-foreground">Trigger Rule (Survey Filter)</div>
          <div class="flex flex-wrap items-center gap-2 text-xs text-foreground">
            <span>Send survey when conversation</span>
            <select
              v-model="draft.csat.filterOperator"
              class="px-2.5 py-1 text-xs font-semibold bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="contains">contains</option>
              <option value="not_contains">does not contain</option>
            </select>
            <span>any of these labels:</span>
          </div>

          <div class="flex flex-wrap items-center gap-1.5 pt-1">
            <span
              v-for="label in draft.csat.filterLabels"
              :key="label"
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tag-1 text-tag-1-foreground text-[11px] font-semibold"
            >
              #{{ label }}
              <button
                type="button"
                :aria-label="`Remove label ${label}`"
                @click="removeLabel(label)"
                class="hover:text-destructive cursor-pointer"
              >
                <X class="w-3 h-3" />
              </button>
            </span>

            <div class="relative">
              <button
                type="button"
                @click="showLabelPicker = !showLabelPicker"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-dashed border-border bg-card hover:bg-muted text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              >
                <Plus class="w-3 h-3" /> Add label
              </button>
              <div
                v-if="showLabelPicker"
                class="absolute left-0 mt-1 w-44 bg-popover border border-border rounded-xl shadow-lg p-1 z-20"
              >
                <button
                  v-for="lbl in availableLabels"
                  :key="lbl"
                  type="button"
                  @click="addLabel(lbl)"
                  class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-foreground hover:bg-muted cursor-pointer"
                >
                  #{{ lbl }}
                </button>
                <div v-if="availableLabels.length === 0" class="px-2.5 py-1.5 text-[11px] text-muted-foreground">
                  All labels added
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-start gap-2.5 p-3.5 rounded-xl bg-info/10 border border-info/20 text-xs text-info">
          <Info class="w-4 h-4 shrink-0 mt-0.5" />
          <span>CSAT surveys are sent only once per resolved conversation.</span>
        </div>
      </div>
    </section>

    <!-- Right Column: Sticky Interactive Live Preview (~40%) -->
    <aside class="lg:col-span-5 lg:sticky lg:top-6 space-y-3">
      <div class="bg-card border border-border rounded-2xl overflow-hidden shadow-xs">
        <div class="px-4 py-3 border-b border-border bg-muted/40 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-success" />
            <span class="text-xs font-semibold text-foreground">Interactive Survey Preview</span>
          </div>
          <button
            v-if="previewSubmitted || previewRating !== null"
            type="button"
            @click="resetPreview"
            class="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
          >
            Reset preview
          </button>
        </div>

        <div class="p-5 bg-muted/20 space-y-4">
          <!-- Simulated resolved status pill -->
          <div class="text-center">
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-muted text-[10px] font-medium text-muted-foreground">
              Conversation marked as resolved
            </span>
          </div>

          <!-- Survey Bubble -->
          <div class="bg-card border border-border rounded-2xl p-4 shadow-xs space-y-3.5">
            <div class="flex items-center gap-2">
              <div class="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center text-[10px] font-bold">
                {{ draft.name.charAt(0).toUpperCase() }}
              </div>
              <span class="text-xs font-semibold text-foreground">{{ draft.name }}</span>
            </div>

            <template v-if="!previewSubmitted">
              <p class="text-xs text-foreground leading-relaxed">
                {{ draft.csat.message || 'How would you rate the support you received today?' }}
              </p>

              <!-- Emoji Scale -->
              <div v-if="draft.csat.scale === 'emoji'" class="flex items-center justify-between gap-1 pt-1">
                <button
                  v-for="(emoji, idx) in EMOJIS"
                  :key="emoji"
                  type="button"
                  :aria-label="`Rate ${idx + 1} out of 5`"
                  @click="previewRating = idx + 1"
                  class="flex-1 py-2 rounded-xl text-xl transition-transform cursor-pointer border"
                  :class="
                    previewRating === idx + 1
                      ? 'bg-primary/10 border-primary scale-105'
                      : 'bg-muted/30 border-transparent hover:bg-muted'
                  "
                >
                  {{ emoji }}
                </button>
              </div>

              <!-- 5-Star Scale -->
              <div v-else class="flex items-center justify-center gap-2 py-2">
                <button
                  v-for="n in 5"
                  :key="n"
                  type="button"
                  :aria-label="`Rate ${n} stars`"
                  @click="previewRating = n"
                  class="p-1 cursor-pointer transition-transform hover:scale-110"
                >
                  <Star
                    class="w-6 h-6 transition-colors"
                    :class="
                      previewRating !== null && n <= previewRating
                        ? 'text-warning fill-current'
                        : 'text-muted-foreground/40'
                    "
                  />
                </button>
              </div>

              <!-- Optional Feedback Box once rating clicked -->
              <div v-if="previewRating !== null" class="space-y-2 pt-2 border-t border-border">
                <textarea
                  v-model="previewComment"
                  rows="2"
                  placeholder="Share any additional feedback (optional)..."
                  class="w-full px-3 py-2 text-xs bg-muted/30 border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
                <button
                  type="button"
                  @click="previewSubmitted = true"
                  class="w-full py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer transition-colors"
                >
                  Submit Feedback
                </button>
              </div>
            </template>

            <!-- Submitted Thank You State -->
            <div v-else class="py-4 text-center space-y-1.5">
              <CheckCircle2 class="w-8 h-8 text-success mx-auto" />
              <div class="text-xs font-semibold text-foreground">Thank you for your feedback!</div>
              <p class="text-[11px] text-muted-foreground">
                You rated this conversation {{ previewRating }}/5.
              </p>
            </div>
          </div>

          <p class="text-[11px] text-center text-muted-foreground">
            Click a rating above to test the customer feedback flow.
          </p>
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { CheckCircle2, Info, Plus, Star, X } from 'lucide-vue-next';
import type { InboxItem } from '@/types/inboxes';
import { AVAILABLE_CSAT_LABELS } from '@/stores/inboxes';

const props = defineProps<{
  draft: InboxItem;
}>();

const EMOJIS = ['😞', '😑', '😐', '😀', '😍'];
const showLabelPicker = ref(false);
const previewRating = ref<number | null>(null);
const previewComment = ref('');
const previewSubmitted = ref(false);

const availableLabels = computed(() =>
  AVAILABLE_CSAT_LABELS.filter((l) => !props.draft.csat.filterLabels.includes(l)),
);

function addLabel(label: string) {
  if (!props.draft.csat.filterLabels.includes(label)) {
    props.draft.csat.filterLabels.push(label);
  }
  showLabelPicker.value = false;
}

function removeLabel(label: string) {
  props.draft.csat.filterLabels = props.draft.csat.filterLabels.filter((l) => l !== label);
}

function resetPreview() {
  previewRating.value = null;
  previewComment.value = '';
  previewSubmitted.value = false;
}
</script>
