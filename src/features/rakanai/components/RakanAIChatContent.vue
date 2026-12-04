<template>
  <div class="flex flex-col h-full min-h-0 w-full">
    <!-- ══════════════ HEADER (Draggable handle in floating mode) ══════════════ -->
    <header
      @pointerdown="onHeaderPointerDown"
      class="px-3.5 py-2.5 border-b border-border bg-card flex items-center justify-between gap-2 shrink-0 select-none"
      :class="draggableHeader ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''"
    >
      <div class="flex items-center gap-2 min-w-0">
        <!-- Subtle drag grip indicator in floating chatbox mode -->
        <GripVertical
          v-if="draggableHeader"
          class="w-3.5 h-3.5 text-muted-foreground/70 shrink-0 -ml-1"
          aria-hidden="true"
        />
        <RakanMascot variant="avatar" :size="28" alt="RakanAI" wrapper-class="ring-1 ring-primary/30" />
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <h2 class="text-xs font-bold text-foreground tracking-tight">RakanAI</h2>
            <span class="w-1.5 h-1.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
          </div>
          <div class="mt-0.5 inline-flex items-center gap-1 max-w-full px-1.5 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20 text-[10px] font-semibold">
            <span class="truncate">Helping with: {{ rakanai.currentPage.pageName }}</span>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-1 shrink-0" @pointerdown.stop>
        <!-- New chat button -->
        <button
          type="button"
          @click="handleNewChat(false)"
          title="New chat"
          aria-label="New chat"
          class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
        >
          <SquarePen class="w-4 h-4" />
        </button>

        <!-- Overflow menu (⋯) -->
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <button
              type="button"
              title="More options"
              aria-label="More RakanAI options"
              class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <MoreHorizontal class="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            :side-offset="6"
            class="w-60 bg-popover border border-border text-popover-foreground shadow-xl rounded-xl p-1 z-[95]"
          >
            <!-- Refresh / Clear chat -->
            <DropdownMenuItem
              @click="handleNewChat(true)"
              class="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs cursor-pointer hover:bg-muted focus:bg-muted"
            >
              <RotateCw class="w-3.5 h-3.5 text-muted-foreground" />
              <span class="font-medium text-foreground">Refresh / Clear chat</span>
            </DropdownMenuItem>

            <!-- Switch between Floating Chatbox & Slideout Panel -->
            <DropdownMenuItem
              @click="handleTogglePanelMode"
              class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs cursor-pointer hover:bg-muted focus:bg-muted"
            >
              <span class="flex items-center gap-2 font-medium text-foreground">
                <PanelRight v-if="rakanai.panelMode === 'floating'" class="w-3.5 h-3.5 text-muted-foreground" />
                <MessageSquare v-else class="w-3.5 h-3.5 text-muted-foreground" />
                <span>{{ rakanai.panelMode === 'floating' ? 'Switch to Slideout panel' : 'Switch to Floating chatbox' }}</span>
              </span>
            </DropdownMenuItem>

            <DropdownMenuSeparator class="my-1 bg-border" />

            <!-- Show floating button toggle -->
            <DropdownMenuItem
              @click="toggleFloatingLauncher"
              class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs cursor-pointer hover:bg-muted focus:bg-muted"
            >
              <span class="font-medium text-foreground">Show floating button</span>
              <span
                class="inline-flex items-center w-7 h-4 rounded-full p-0.5 transition-colors"
                :class="!rakanai.isLauncherHidden ? 'bg-primary justify-end' : 'bg-muted-foreground/30 justify-start'"
              >
                <span class="w-3 h-3 rounded-full bg-primary-foreground shadow-xs" />
              </span>
            </DropdownMenuItem>

            <DropdownMenuSeparator class="my-1 bg-border" />

            <!-- Read the guide for this page -->
            <DropdownMenuItem
              @click="handleOpenGuide()"
              class="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs cursor-pointer hover:bg-muted focus:bg-muted"
            >
              <BookOpen class="w-3.5 h-3.5 text-muted-foreground" />
              <span class="font-medium text-foreground">Read the guide for this page</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <!-- Minimize button (keeps conversation; no separate close X) -->
        <button
          type="button"
          @click="rakanai.minimize()"
          title="Minimize panel (Esc)"
          aria-label="Minimize RakanAI panel"
          class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
        >
          <Minus v-if="rakanai.panelMode === 'floating'" class="w-4 h-4" />
          <ChevronRight v-else class="w-4 h-4" />
        </button>
      </div>
    </header>

    <!-- ══════════════ SCROLLABLE BODY ══════════════ -->
    <div
      ref="scrollContainerRef"
      class="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0"
    >
      <!-- WELCOME STATE (Empty conversation — zero Contact Support option) -->
      <div v-if="rakanai.messages.length === 0" class="flex flex-col justify-between min-h-full gap-6">
        <div class="space-y-4 pt-2">
          <!-- Greeting Header -->
          <div class="flex flex-col items-start gap-3">
            <div class="p-2 rounded-2xl bg-primary/10 border border-primary/20">
              <RakanMascot variant="wave" :size="48" alt="RakanAI waving" />
            </div>
            <div class="space-y-1">
              <h3 class="text-sm font-bold text-foreground leading-snug">
                Hi {{ userFirstName }}, I'm RakanAI. What do you need help with on {{ rakanai.currentPage.pageName }}?
              </h3>
              <p class="text-xs text-muted-foreground leading-relaxed">
                {{ rakanai.currentPage.description }}
              </p>
            </div>
          </div>

          <!-- 4 Page-Specific Suggested Question Chips -->
          <div class="space-y-1.5">
            <p class="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Suggested for {{ rakanai.currentPage.pageName }}
            </p>
            <div class="flex flex-col gap-1.5">
              <button
                v-for="question in rakanai.currentPage.suggestedQuestions"
                :key="question"
                type="button"
                @click="handleSuggestionClick(question)"
                class="w-full text-left px-3 py-2.5 rounded-xl bg-muted/50 hover:bg-primary/10 border border-border hover:border-primary/40 text-xs font-medium text-foreground transition-all flex items-center justify-between gap-2 group cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span class="leading-snug">{{ question }}</span>
                <ArrowRight class="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>

        <!-- Two low-priority secondary links below chips (NO Contact Support) -->
        <div class="pt-3 border-t border-border flex flex-col items-start gap-2">
          <button
            type="button"
            @click="handleStartTour()"
            class="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-0.5"
          >
            <Play class="w-3 h-3 fill-current" />
            <span>Take the page tour</span>
          </button>
          <button
            type="button"
            @click="handleOpenGuide()"
            class="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:underline cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-0.5"
          >
            <BookOpen class="w-3.5 h-3.5" />
            <span>Read the guide for this page</span>
          </button>
        </div>
      </div>

      <!-- CONVERSATION THREAD -->
      <template v-else>
        <template v-for="(msg, msgIdx) in rakanai.messages" :key="msg.id">
          <!-- Route-change subtle divider -->
          <div
            v-if="msg.role === 'divider'"
            class="flex items-center gap-2 py-1"
            role="separator"
          >
            <span class="flex-1 h-px bg-border" />
            <span class="text-[10px] font-semibold text-muted-foreground px-2 py-0.5 rounded-full bg-muted/70 border border-border">
              {{ msg.content }}
            </span>
            <span class="flex-1 h-px bg-border" />
          </div>

          <!-- User message (right-aligned) -->
          <div v-else-if="msg.role === 'user'" class="flex justify-end">
            <div class="max-w-[85%] rounded-2xl rounded-br-sm bg-primary text-primary-foreground px-3.5 py-2.5 text-xs leading-relaxed shadow-xs">
              {{ msg.content }}
            </div>
          </div>

          <!-- Assistant message (left-aligned with avatar) -->
          <div v-else class="flex items-start gap-2.5">
            <RakanMascot
              variant="avatar"
              :size="24"
              alt="RakanAI"
              wrapper-class="mt-0.5 ring-1 ring-border"
            />
            <div class="flex-1 min-w-0 space-y-2">
              <!-- Answer Bubble -->
              <div class="rounded-2xl rounded-tl-sm bg-muted/60 border border-border px-3.5 py-2.5 text-xs text-foreground leading-relaxed space-y-2">
                <!-- Paragraphs with bold/code formatting -->
                <p
                  v-for="(para, pIdx) in splitParagraphs(msg.content)"
                  :key="pIdx"
                  class="whitespace-pre-wrap"
                >
                  <template v-for="(seg, sIdx) in parseInlineTokens(para)" :key="sIdx">
                    <strong v-if="seg.type === 'bold'" class="font-semibold text-foreground">{{ seg.value }}</strong>
                    <code
                      v-else-if="seg.type === 'code'"
                      class="px-1 py-0.5 rounded bg-background border border-border text-[11px] font-semibold"
                    >{{ seg.value }}</code>
                    <span v-else>{{ seg.value }}</span>
                  </template>
                </p>

                <!-- Numbered Steps -->
                <ol
                  v-if="!msg.isStreaming && msg.steps && msg.steps.length > 0"
                  class="list-decimal pl-4 space-y-1 text-xs text-foreground/95 pt-0.5"
                >
                  <li v-for="(step, idx) in msg.steps" :key="idx" class="pl-0.5 leading-relaxed">
                    <template v-for="(seg, sIdx) in parseInlineTokens(step)" :key="sIdx">
                      <strong v-if="seg.type === 'bold'" class="font-semibold text-foreground">{{ seg.value }}</strong>
                      <code
                        v-else-if="seg.type === 'code'"
                        class="px-1 py-0.5 rounded bg-background border border-border text-[11px] font-semibold"
                      >{{ seg.value }}</code>
                      <span v-else>{{ seg.value }}</span>
                    </template>
                  </li>
                </ol>
              </div>

              <!-- Action Chips (keep useful page actions; hide transient deflection chips once acted on or superseded) -->
              <div
                v-if="!msg.isStreaming && visibleActions(msg, msgIdx).length > 0"
                class="flex flex-wrap items-center gap-1.5"
              >
                <button
                  v-for="(action, aIdx) in visibleActions(msg, msgIdx)"
                  :key="aIdx"
                  type="button"
                  @click="handleActionClick(msg.id, action)"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary border"
                  :class="getActionChipClass(action.type)"
                >
                  <Crosshair v-if="action.type === 'show_me'" class="w-3 h-3" />
                  <Play v-else-if="action.type === 'start_tour'" class="w-3 h-3 fill-current" />
                  <ArrowUpRight v-else-if="action.type === 'navigate'" class="w-3 h-3" />
                  <BookOpen v-else-if="action.type === 'open_guide'" class="w-3 h-3" />
                  <RotateCcw v-else-if="action.type === 'rephrase'" class="w-3 h-3" />
                  <LifeBuoy v-else-if="action.type === 'contact_support'" class="w-3 h-3" />
                  <span>{{ action.label }}</span>
                </button>
              </div>

              <!-- Inline Support Ticket Form or Confirmation Card -->
              <SupportTicketCard
                v-if="msg.showSupportForm || msg.submittedTicket"
                :message-id="msg.id"
                :initial-subject="ticketDraft.subject"
                :initial-description="ticketDraft.description"
                :submitted-ticket="msg.submittedTicket"
                @submit="(payload) => rakanai.submitSupportTicket(msg.id, payload)"
                @view-ticket="handleViewTicket"
              />

              <!-- Follow-up suggestion chips: ONLY shown on the latest message so previous options disappear once chosen -->
              <div
                v-if="isLatestMessage(msgIdx) && !msg.isStreaming && !rakanai.isTyping && msg.followUps && msg.followUps.length > 0"
                class="flex flex-wrap gap-1.5 pt-0.5"
              >
                <button
                  v-for="followUp in msg.followUps"
                  :key="followUp"
                  type="button"
                  @click="handleSuggestionClick(followUp)"
                  class="text-left px-2.5 py-1 rounded-lg bg-card hover:bg-muted border border-border text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {{ followUp }}
                </button>
              </div>

              <!-- Feedback bar (👍 / 👎) for substantive answers -->
              <div
                v-if="!msg.isStreaming && msg.supportOfferReason !== 'thumbs_down'"
                class="flex items-center gap-1 pt-0.5"
              >
                <button
                  type="button"
                  @click="rakanai.submitFeedback(msg.id, 'up')"
                  aria-label="Helpful answer"
                  :aria-pressed="msg.feedback === 'up'"
                  class="p-1 rounded-md transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  :class="
                    msg.feedback === 'up'
                      ? 'bg-success/15 text-success'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  "
                >
                  <ThumbsUp class="w-3 h-3" />
                </button>
                <button
                  type="button"
                  @click="rakanai.submitFeedback(msg.id, 'down')"
                  aria-label="Not helpful"
                  :aria-pressed="msg.feedback === 'down'"
                  class="p-1 rounded-md transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  :class="
                    msg.feedback === 'down'
                      ? 'bg-destructive/15 text-destructive'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  "
                >
                  <ThumbsDown class="w-3 h-3" />
                </button>
                <span v-if="msg.feedback === 'up'" class="text-[10px] text-success font-medium ml-1">
                  Thanks for the feedback!
                </span>
              </div>
            </div>
          </div>
        </template>

        <!-- Typing Indicator (3 animated dots) -->
        <div v-if="rakanai.isTyping" class="flex items-start gap-2.5">
          <RakanMascot variant="avatar" :size="24" alt="" wrapper-class="mt-0.5 ring-1 ring-border" />
          <div class="inline-flex items-center gap-1 rounded-2xl rounded-tl-sm bg-muted/60 border border-border px-3.5 py-3">
            <span class="w-1.5 h-1.5 rounded-full bg-muted-foreground rakanai-typing-dot" />
            <span class="w-1.5 h-1.5 rounded-full bg-muted-foreground rakanai-typing-dot" />
            <span class="w-1.5 h-1.5 rounded-full bg-muted-foreground rakanai-typing-dot" />
          </div>
        </div>

        <!-- Contextual suggestion refresh strip right after route divider (disappears once user picks one) -->
        <div
          v-if="lastMessageIsDivider && !rakanai.isStreaming && !rakanai.isTyping"
          class="pt-1 space-y-1.5"
        >
          <p class="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Try asking on {{ rakanai.currentPage.pageName }}
          </p>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="q in rakanai.currentPage.suggestedQuestions.slice(0, 3)"
              :key="q"
              type="button"
              @click="handleSuggestionClick(q)"
              class="text-left px-2.5 py-1 rounded-lg bg-card hover:bg-primary/10 border border-border hover:border-primary/40 text-[11px] font-medium text-foreground transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {{ q }}
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- Screen-reader live region (announces finished assistant messages, not every word) -->
    <div class="sr-only" aria-live="polite" aria-atomic="true">
      {{ rakanai.liveAnnouncement }}
    </div>

    <!-- ══════════════ INPUT FOOTER ══════════════ -->
    <footer class="p-3 border-t border-border bg-card shrink-0 space-y-1.5">
      <div class="flex items-end gap-2 rounded-xl bg-background border border-input focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 px-3 py-2 transition-all">
        <textarea
          ref="textareaRef"
          v-model="draft"
          rows="1"
          placeholder="Ask about this page…"
          aria-label="Ask RakanAI a question"
          @input="autoGrowTextarea"
          @keydown="handleInputKeyDown"
          class="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none resize-none max-h-28 leading-relaxed"
        />
        <button
          type="button"
          :disabled="!canSend"
          @click="handleSend"
          aria-label="Send message"
          class="p-1.5 rounded-lg bg-primary hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed text-primary-foreground transition-colors cursor-pointer shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <SendHorizontal class="w-3.5 h-3.5" />
        </button>
      </div>
      <p class="text-[10px] text-center text-muted-foreground">
        RakanAI can make mistakes. Check important details.
      </p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Crosshair,
  GripVertical,
  LifeBuoy,
  MessageSquare,
  Minus,
  MoreHorizontal,
  PanelRight,
  Play,
  RotateCcw,
  RotateCw,
  SendHorizontal,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-vue-next';
import { toast } from 'vue-sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUIStore } from '@/stores/ui';
import { track } from '../analytics';
import { highlightHelpTarget } from '../highlight';
import { useRakanAIStore } from '../store';
import type { RakanAIAction, RakanAIMessage, SupportTicketResult } from '../types';
import RakanMascot from './RakanMascot.vue';
import SupportTicketCard from './SupportTicketCard.vue';

const props = withDefaults(
  defineProps<{
    draggableHeader?: boolean;
    isDragging?: boolean;
    isMobile?: boolean;
  }>(),
  {
    draggableHeader: false,
    isDragging: false,
    isMobile: false,
  }
);

const emit = defineEmits<{
  (e: 'header-pointerdown', event: PointerEvent): void;
}>();

const userFirstName = 'Justin';

const rakanai = useRakanAIStore();
const ui = useUIStore();
const route = useRoute();
const router = useRouter();

const scrollContainerRef = ref<HTMLElement | null>(null);
const textareaRef = ref<HTMLTextAreaElement | null>(null);
const draft = ref('');

const canSend = computed(() => draft.value.trim().length > 0 && !rakanai.isStreaming);

const lastMessageIsDivider = computed(() => {
  const list = rakanai.messages;
  return list.length > 0 && list[list.length - 1]?.role === 'divider';
});

const ticketDraft = computed(() => rakanai.buildPrefilledTicketDraft());

function isLatestMessage(index: number): boolean {
  return index === rakanai.messages.length - 1;
}

function visibleActions(msg: RakanAIMessage, msgIdx: number): RakanAIAction[] {
  if (!msg.actions || msg.actions.length === 0) return [];
  const isLatest = isLatestMessage(msgIdx);
  return msg.actions.filter((action) => {
    // Hide "Rephrase" once the user sends a newer message or opens the ticket form
    if (action.type === 'rephrase') {
      return isLatest && !msg.showSupportForm && !msg.submittedTicket;
    }
    // Hide "Contact support" button once the inline form is already open or submitted
    if (action.type === 'contact_support') {
      return !msg.showSupportForm && !msg.submittedTicket;
    }
    return true;
  });
}

function onHeaderPointerDown(e: PointerEvent) {
  if (!props.draggableHeader) return;
  emit('header-pointerdown', e);
}

// Safe inline formatting parser (no v-html)
interface TextSegment {
  type: 'text' | 'bold' | 'code';
  value: string;
}

function splitParagraphs(text: string): string[] {
  return text.split(/\n\n+/).filter(Boolean);
}

function parseInlineTokens(text: string): TextSegment[] {
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(regex);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return { type: 'bold', value: part.slice(2, -2) };
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return { type: 'code', value: part.slice(1, -1) };
      }
      return { type: 'text', value: part };
    });
}

function getActionChipClass(type: RakanAIAction['type']): string {
  if (type === 'show_me' || type === 'start_tour') {
    return 'bg-primary/10 text-primary border-primary/30 hover:bg-primary/20';
  }
  if (type === 'contact_support') {
    return 'bg-info/10 text-info border-info/30 hover:bg-info/20';
  }
  return 'bg-card text-foreground border-border hover:bg-muted';
}

function autoGrowTextarea() {
  const el = textareaRef.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
}

function focusInput() {
  nextTick(() => {
    textareaRef.value?.focus({ preventScroll: true });
  });
}

function scrollToBottom() {
  nextTick(() => {
    const el = scrollContainerRef.value;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  });
}

async function handleSend() {
  if (!canSend.value) return;
  const text = draft.value.trim();
  draft.value = '';
  nextTick(autoGrowTextarea);
  await rakanai.sendMessage(text, false);
}

function handleInputKeyDown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
}

async function handleSuggestionClick(question: string) {
  if (rakanai.isStreaming) return;
  await rakanai.sendMessage(question, true);
}

function handleNewChat(showToastNotice: boolean) {
  rakanai.newChat();
  focusInput();
  if (showToastNotice) {
    toast.success('Chat refreshed', {
      description: 'Started a fresh RakanAI conversation.',
    });
  }
}

function handleTogglePanelMode() {
  rakanai.togglePanelMode();
  toast.info(
    rakanai.panelMode === 'floating' ? 'Switched to Floating chatbox' : 'Switched to Slideout panel',
    {
      description:
        rakanai.panelMode === 'floating'
          ? 'Drag the header to move RakanAI anywhere on screen.'
          : 'RakanAI is now docked to the right side of the workspace.',
    }
  );
}

function toggleFloatingLauncher() {
  if (rakanai.isLauncherHidden) {
    rakanai.showLauncher();
    toast.success('Floating button enabled', {
      description: 'The RakanAI right-edge launcher will appear when the panel is minimized.',
    });
  } else {
    rakanai.hideLauncher();
    toast('RakanAI launcher hidden', {
      description: 'Open RakanAI anytime from Help in the top bar or press ?.',
    });
  }
}

function handleOpenGuide(targetRoute?: string) {
  rakanai.openGuide(targetRoute || route.path);
}

async function handleStartTour(targetRoute?: string) {
  const destination = targetRoute || '/dashboard';
  track('rakanai_tour_started', { route: destination, fromRoute: route.path });
  rakanai.minimize();
  if (route.path !== destination) {
    await router.push(destination);
  }
  ui.startDashboardTour();
}

async function handleActionClick(messageId: string, action: RakanAIAction) {
  if (action.type === 'show_me') {
    track('rakanai_show_me_clicked', {
      helpId: action.helpId,
      route: route.path,
    });

    if (action.route && !route.path.startsWith(action.route)) {
      await router.push(action.route);
      await nextTick();
    }

    // On mobile full-screen sheet, minimize so the highlighted element is visible
    if (props.isMobile) {
      rakanai.minimize();
    }

    window.setTimeout(() => {
      const found = highlightHelpTarget(action.helpId);
      if (!found) {
        toast.info('Control is in another section', {
          description: `Navigate to the relevant tab on ${rakanai.currentPage.pageName} to view this control.`,
        });
      }
    }, props.isMobile ? 200 : 40);
    return;
  }

  if (action.type === 'start_tour') {
    await handleStartTour(action.route);
    return;
  }

  if (action.type === 'navigate') {
    await router.push(action.route);
    return;
  }

  if (action.type === 'open_guide') {
    handleOpenGuide(action.route);
    return;
  }

  if (action.type === 'rephrase') {
    focusInput();
    return;
  }

  if (action.type === 'contact_support') {
    rakanai.openSupportForm(messageId, action.reason);
    scrollToBottom();
  }
}

function handleViewTicket(ticket: SupportTicketResult) {
  ui.setActiveParent('Tickets', false);
  toast.info(`Opening ${ticket.ticketNumber}`, {
    description: `Ticket "${ticket.subject}" is queued in the Tickets workspace.`,
  });
}

// Focus input on open
watch(
  () => rakanai.isOpen,
  (open) => {
    if (open) {
      focusInput();
      scrollToBottom();
    }
  },
  { immediate: true }
);

// Auto-scroll as messages stream in
watch(
  () => [
    rakanai.messages.length,
    rakanai.isTyping,
    rakanai.messages[rakanai.messages.length - 1]?.content?.length ?? 0,
  ],
  () => {
    if (rakanai.isOpen) {
      scrollToBottom();
    }
  }
);

defineExpose({
  focusInput,
  scrollToBottom,
});
</script>
