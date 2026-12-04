<template>
  <!-- Confirmation Card once submitted -->
  <div
    v-if="submittedTicket"
    class="mt-2.5 rounded-xl bg-success/10 border border-success/30 p-3.5 text-xs space-y-2"
  >
    <div class="flex items-start gap-2">
      <CheckCircle2 class="w-4 h-4 text-success shrink-0 mt-0.5" />
      <div class="flex-1 min-w-0">
        <p class="font-bold text-foreground">Support ticket created</p>
        <p class="text-[11px] text-muted-foreground mt-0.5">
          Reference <span class="font-bold text-foreground">{{ submittedTicket.ticketNumber }}</span> · {{ submittedTicket.category }}
        </p>
      </div>
    </div>
    <p class="text-[11px] text-muted-foreground line-clamp-2">
      {{ submittedTicket.subject }}
    </p>
    <div class="pt-1 flex items-center justify-between gap-2">
      <span class="text-[10px] text-muted-foreground">Our team usually replies within 2 hours.</span>
      <button
        type="button"
        @click="$emit('view-ticket', submittedTicket)"
        class="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer shrink-0"
      >
        <span>View ticket</span>
        <ArrowUpRight class="w-3 h-3" />
      </button>
    </div>
  </div>

  <!-- Inline Support Ticket Form Card inside Chat -->
  <form
    v-else
    @submit.prevent="handleSubmit"
    class="mt-2.5 rounded-xl bg-card border border-border p-3.5 space-y-2.5 shadow-xs text-xs"
  >
    <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-border">
      <div class="flex items-center gap-1.5">
        <LifeBuoy class="w-3.5 h-3.5 text-primary shrink-0" />
        <span class="font-bold text-foreground text-xs">Contact Support</span>
      </div>
      <span class="text-[10px] text-muted-foreground">Inline ticket</span>
    </div>

    <!-- Category -->
    <div class="space-y-1">
      <label :for="`rakanai-cat-${messageId}`" class="block text-[11px] font-semibold text-foreground">
        Category
      </label>
      <select
        :id="`rakanai-cat-${messageId}`"
        v-model="category"
        class="w-full rounded-lg bg-background border border-input px-2.5 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
      >
        <option value="Product Question">Product Question</option>
        <option value="Bug / Technical Issue">Bug / Technical Issue</option>
        <option value="WhatsApp & Channels">WhatsApp &amp; Channels</option>
        <option value="Billing & Plan">Billing &amp; Plan</option>
      </select>
    </div>

    <!-- Subject -->
    <div class="space-y-1">
      <label :for="`rakanai-subj-${messageId}`" class="block text-[11px] font-semibold text-foreground">
        Subject
      </label>
      <input
        :id="`rakanai-subj-${messageId}`"
        v-model="subject"
        type="text"
        required
        placeholder="Brief summary of your issue"
        class="w-full rounded-lg bg-background border border-input px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
      />
    </div>

    <!-- Description -->
    <div class="space-y-1">
      <label :for="`rakanai-desc-${messageId}`" class="block text-[11px] font-semibold text-foreground">
        Description
      </label>
      <textarea
        :id="`rakanai-desc-${messageId}`"
        v-model="description"
        rows="3"
        required
        placeholder="Share details so our support team can help quickly"
        class="w-full rounded-lg bg-background border border-input px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors resize-none"
      />
    </div>

    <!-- Attach conversation checkbox (on by default) -->
    <label class="flex items-center gap-2 text-[11px] text-muted-foreground cursor-pointer select-none">
      <input
        v-model="attachConversation"
        type="checkbox"
        class="w-3.5 h-3.5 rounded border-input accent-primary cursor-pointer"
      />
      <span>Attach this conversation</span>
    </label>

    <!-- Submit button -->
    <div class="pt-1 flex items-center justify-end gap-2">
      <button
        type="submit"
        :disabled="!subject.trim() || !description.trim()"
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground text-xs font-semibold transition-colors cursor-pointer"
      >
        <Send class="w-3 h-3" />
        <span>Submit ticket</span>
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ArrowUpRight, CheckCircle2, LifeBuoy, Send } from 'lucide-vue-next';
import type { SupportTicketPayload, SupportTicketResult } from '../types';

const props = defineProps<{
  messageId: string;
  initialSubject: string;
  initialDescription: string;
  submittedTicket?: SupportTicketResult | null;
}>();

const emit = defineEmits<{
  (e: 'submit', payload: SupportTicketPayload): void;
  (e: 'view-ticket', ticket: SupportTicketResult): void;
}>();

const category = ref('Product Question');
const subject = ref(props.initialSubject);
const description = ref(props.initialDescription);
const attachConversation = ref(true);

function handleSubmit() {
  if (!subject.value.trim() || !description.value.trim()) return;
  emit('submit', {
    category: category.value,
    subject: subject.value.trim(),
    description: description.value.trim(),
    attachConversation: attachConversation.value,
  });
}
</script>
