import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { track } from './analytics';
import { DEFAULT_PANEL_MODE, type RakanAIPanelMode } from './config';
import { getPageKnowledge } from './knowledge';
import { defaultRakanAIProvider } from './provider';
import {
  STORAGE_KEYS,
  clampPanelWidth,
  clearAllRakanAIStorage,
  clearSession,
  getLocalDateKey,
  loadFloatingPos,
  loadLauncherHidden,
  loadLauncherY,
  loadPanelMode,
  loadPanelWidth,
  loadSession,
  safeGetLocal,
  safeSetLocal,
  saveFloatingPos,
  saveSession,
  type FloatingPosition,
} from './storage';
import type {
  RakanAIMessage,
  RakanAIOpenSource,
  RakanAIProvider,
  SupportOfferReason,
  SupportTicketPayload,
  SupportTicketResult,
} from './types';

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const useRakanAIStore = defineStore('rakanai', () => {
  // Restore persisted UI preferences & conversation session
  const initialSession = typeof window !== 'undefined' ? loadSession() : null;

  const isOpen = ref(false);
  const panelWidth = ref<number>(typeof window !== 'undefined' ? loadPanelWidth() : 400);
  const isResizing = ref(false);
  const panelMode = ref<RakanAIPanelMode>(
    typeof window !== 'undefined' ? loadPanelMode(DEFAULT_PANEL_MODE) : DEFAULT_PANEL_MODE
  );
  const floatingPos = ref<FloatingPosition | null>(
    typeof window !== 'undefined' ? loadFloatingPos() : null
  );

  const isLauncherHidden = ref<boolean>(
    typeof window !== 'undefined' ? loadLauncherHidden() : false
  );
  const launcherY = ref<number | null>(typeof window !== 'undefined' ? loadLauncherY() : null);

  const messages = ref<RakanAIMessage[]>(initialSession?.messages ?? []);
  const consecutiveMisses = ref<number>(initialSession?.consecutiveMisses ?? 0);
  const lastRoutePath = ref<string>(initialSession?.lastRoutePath ?? '');
  const currentRoutePath = ref<string>('/dashboard');

  const isTyping = ref(false);
  const isStreaming = ref(false);
  const hasUnreadWhileMinimized = ref(false);
  const liveAnnouncement = ref('');

  // Daily attention wave state
  const isWaveVisible = ref(false);
  const waveForcedByQuery = ref(false);

  // Page guide modal ("Read the guide for this page")
  const isGuideModalOpen = ref(false);
  const guideRoutePath = ref<string>('/dashboard');

  // Focus restoration handle when minimizing
  const lastTriggerElement = ref<HTMLElement | null>(null);

  // Active provider (swappable in production)
  let provider: RakanAIProvider = defaultRakanAIProvider;
  let activeAbortController: AbortController | null = null;

  const currentPage = computed(() => getPageKnowledge(currentRoutePath.value));
  const guidePage = computed(() => getPageKnowledge(guideRoutePath.value || currentRoutePath.value));

  function setProvider(customProvider: RakanAIProvider): void {
    provider = customProvider;
  }

  function persistCurrentSession(): void {
    saveSession({
      messages: messages.value,
      consecutiveMisses: consecutiveMisses.value,
      lastRoutePath: lastRoutePath.value,
    });
  }

  function open(source: RakanAIOpenSource, triggerEl?: HTMLElement | null): void {
    if (triggerEl) {
      lastTriggerElement.value = triggerEl;
    } else if (document.activeElement instanceof HTMLElement) {
      lastTriggerElement.value = document.activeElement;
    }

    isWaveVisible.value = false;
    isOpen.value = true;
    hasUnreadWhileMinimized.value = false;

    safeSetLocal(STORAGE_KEYS.openedOn, getLocalDateKey());
    track('rakanai_opened', { source, route: currentRoutePath.value });
  }

  function minimize(): void {
    if (!isOpen.value) return;
    isOpen.value = false;
    track('rakanai_minimized', { route: currentRoutePath.value });

    // Return focus to triggering control on next frame
    const target = lastTriggerElement.value;
    if (target && document.contains(target)) {
      window.setTimeout(() => {
        target.focus({ preventScroll: true });
      }, 60);
    }
  }

  function newChat(): void {
    if (activeAbortController) {
      activeAbortController.abort();
      activeAbortController = null;
    }
    isTyping.value = false;
    isStreaming.value = false;
    messages.value = [];
    consecutiveMisses.value = 0;
    lastRoutePath.value = currentRoutePath.value;
    hasUnreadWhileMinimized.value = false;
    clearSession();
  }

  function setPanelWidth(width: number): void {
    const clamped = clampPanelWidth(width);
    panelWidth.value = clamped;
    safeSetLocal(STORAGE_KEYS.panelWidth, String(clamped));
  }

  function setPanelMode(mode: RakanAIPanelMode): void {
    panelMode.value = mode;
    safeSetLocal(STORAGE_KEYS.panelMode, mode);
  }

  function togglePanelMode(): void {
    setPanelMode(panelMode.value === 'floating' ? 'slideout' : 'floating');
  }

  function setFloatingPos(pos: FloatingPosition): void {
    floatingPos.value = { x: Math.round(pos.x), y: Math.round(pos.y) };
    saveFloatingPos(floatingPos.value);
  }

  function setLauncherY(y: number): void {
    launcherY.value = Math.round(y);
    safeSetLocal(STORAGE_KEYS.launcherY, String(Math.round(y)));
  }

  function hideLauncher(): void {
    isLauncherHidden.value = true;
    safeSetLocal(STORAGE_KEYS.launcherHidden, 'true');
    track('rakanai_launcher_hidden', { route: currentRoutePath.value });
  }

  function showLauncher(): void {
    isLauncherHidden.value = false;
    safeSetLocal(STORAGE_KEYS.launcherHidden, 'false');
  }

  function handleRouteChange(newPath: string): void {
    const prevPath = currentRoutePath.value;
    currentRoutePath.value = newPath;

    if (!lastRoutePath.value) {
      lastRoutePath.value = newPath;
      return;
    }

    if (newPath !== lastRoutePath.value && messages.value.length > 0 && newPath !== prevPath) {
      const nextPage = getPageKnowledge(newPath);
      const lastMsg = messages.value[messages.value.length - 1];
      // Avoid duplicate consecutive route dividers
      if (lastMsg?.role === 'divider') {
        lastMsg.content = `Now on ${nextPage.pageName}`;
        lastMsg.routePath = newPath;
        lastMsg.pageName = nextPage.pageName;
      } else {
        messages.value.push({
          id: createId('div'),
          role: 'divider',
          content: `Now on ${nextPage.pageName}`,
          createdAt: new Date().toISOString(),
          routePath: newPath,
          pageName: nextPage.pageName,
        });
      }
      lastRoutePath.value = newPath;
      persistCurrentSession();
    } else {
      lastRoutePath.value = newPath;
    }
  }

  async function sendMessage(rawText: string, fromSuggestion = false): Promise<void> {
    const text = rawText.trim();
    if (!text || isStreaming.value) return;

    if (fromSuggestion) {
      track('rakanai_suggestion_clicked', { question: text, route: currentRoutePath.value });
    }
    track('rakanai_message_sent', {
      length: text.length,
      fromSuggestion,
      route: currentRoutePath.value,
    });

    lastRoutePath.value = currentRoutePath.value;

    // 1. Append user message
    messages.value.push({
      id: createId('user'),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
      routePath: currentRoutePath.value,
      pageName: currentPage.value.pageName,
    });
    persistCurrentSession();

    // 2. Prepare streaming assistant placeholder
    if (activeAbortController) {
      activeAbortController.abort();
    }
    const controller = new AbortController();
    activeAbortController = controller;

    isTyping.value = true;
    isStreaming.value = true;

    let assistantMsg: RakanAIMessage | null = null;

    try {
      const stream = provider.ask({
        message: text,
        route: currentRoutePath.value,
        history: [...messages.value],
        consecutiveMisses: consecutiveMisses.value,
        signal: controller.signal,
      });

      for await (const chunk of stream) {
        if (controller.signal.aborted) break;

        if (chunk.type === 'typing') {
          isTyping.value = true;
        } else if (chunk.type === 'token') {
          if (isTyping.value) {
            isTyping.value = false;
            assistantMsg = {
              id: createId('ai'),
              role: 'assistant',
              content: '',
              createdAt: new Date().toISOString(),
              routePath: currentRoutePath.value,
              pageName: currentPage.value.pageName,
              feedback: null,
              isStreaming: true,
            };
            messages.value.push(assistantMsg);
          }
          if (assistantMsg && chunk.token) {
            assistantMsg.content += chunk.token;
          }
        } else if (chunk.type === 'complete') {
          isTyping.value = false;
          if (!assistantMsg) {
            assistantMsg = {
              id: createId('ai'),
              role: 'assistant',
              content: chunk.fullText ?? '',
              createdAt: new Date().toISOString(),
              routePath: currentRoutePath.value,
              pageName: currentPage.value.pageName,
              feedback: null,
              isStreaming: false,
            };
            messages.value.push(assistantMsg);
          } else {
            assistantMsg.content = chunk.fullText ?? assistantMsg.content;
            assistantMsg.isStreaming = false;
          }

          assistantMsg.steps = chunk.steps;
          assistantMsg.actions = chunk.actions;
          assistantMsg.followUps = chunk.followUps;
          assistantMsg.isMiss = chunk.isMiss;
          assistantMsg.supportOfferReason = chunk.supportOfferReason ?? null;

          if (chunk.isMiss) {
            consecutiveMisses.value += 1;
          } else {
            consecutiveMisses.value = 0;
          }

          if (chunk.supportOfferReason) {
            track('rakanai_support_offered', {
              reason: chunk.supportOfferReason,
              route: currentRoutePath.value,
            });
          }

          // Mark unread dot if user minimized panel while RakanAI was replying
          if (!isOpen.value) {
            hasUnreadWhileMinimized.value = true;
          }

          // Announce completed reply cleanly to screen readers (not per word)
          liveAnnouncement.value = `RakanAI replied: ${assistantMsg.content.replace(/\*\*/g, '')}`;
          persistCurrentSession();
        }
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        isTyping.value = false;
        messages.value.push({
          id: createId('ai'),
          role: 'assistant',
          content: 'Something went wrong while fetching an answer. Please try again.',
          createdAt: new Date().toISOString(),
          routePath: currentRoutePath.value,
          isStreaming: false,
        });
      }
    } finally {
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
      isTyping.value = false;
      isStreaming.value = false;
      persistCurrentSession();
    }
  }

  function submitFeedback(messageId: string, value: 'up' | 'down'): void {
    const msg = messages.value.find((m) => m.id === messageId);
    if (!msg || msg.feedback === value) return;

    msg.feedback = value;
    track('rakanai_answer_feedback', { value, messageId, route: currentRoutePath.value });

    if (value === 'down') {
      const deflectionMsg: RakanAIMessage = {
        id: createId('ai'),
        role: 'assistant',
        content: "Sorry that didn't help. Want to try rephrasing, or contact our support team?",
        createdAt: new Date().toISOString(),
        routePath: currentRoutePath.value,
        pageName: currentPage.value.pageName,
        supportOfferReason: 'thumbs_down',
        actions: [
          { type: 'rephrase', label: 'Rephrase' },
          { type: 'contact_support', label: 'Contact support', reason: 'thumbs_down' },
        ],
      };
      messages.value.push(deflectionMsg);
      liveAnnouncement.value = deflectionMsg.content;
      track('rakanai_support_offered', {
        reason: 'thumbs_down',
        route: currentRoutePath.value,
      });
    }

    persistCurrentSession();
  }

  function openSupportForm(messageId: string, reason: SupportOfferReason): void {
    const msg = messages.value.find((m) => m.id === messageId);
    if (!msg) return;
    msg.showSupportForm = true;
    msg.supportOfferReason = reason;
    persistCurrentSession();
  }

  function buildPrefilledTicketDraft(): { subject: string; description: string } {
    const userMessages = messages.value.filter((m) => m.role === 'user');
    const latestQuestion = userMessages[userMessages.length - 1]?.content ?? '';
    const subject = latestQuestion
      ? `${currentPage.value.pageName}: ${latestQuestion.slice(0, 72)}`
      : `Help needed on ${currentPage.value.pageName}`;

    const summaryLines = messages.value
      .filter((m) => m.role !== 'divider')
      .slice(-4)
      .map((m) => `${m.role === 'user' ? 'User' : 'RakanAI'}: ${m.content.replace(/\*\*/g, '')}`);

    const description =
      summaryLines.length > 0
        ? `Page: ${currentPage.value.pageName} (${currentRoutePath.value})\n\nRecent conversation summary:\n${summaryLines.join('\n')}`
        : `Need assistance on ${currentPage.value.pageName} (${currentRoutePath.value}).`;

    return { subject, description };
  }

  function submitSupportTicket(messageId: string, payload: SupportTicketPayload): SupportTicketResult {
    const num = 10400 + Math.floor(Math.random() * 599);
    const result: SupportTicketResult = {
      ticketNumber: `TKT-${num}`,
      category: payload.category,
      subject: payload.subject.trim(),
      submittedAt: new Date().toISOString(),
    };

    const msg = messages.value.find((m) => m.id === messageId);
    if (msg) {
      msg.showSupportForm = false;
      msg.submittedTicket = result;
    }

    track('rakanai_ticket_submitted', {
      ticketNumber: result.ticketNumber,
      category: payload.category,
      attachConversation: payload.attachConversation,
      route: currentRoutePath.value,
    });

    liveAnnouncement.value = `Support ticket ${result.ticketNumber} submitted.`;
    persistCurrentSession();
    return result;
  }

  function canTriggerDailyWave(isTourRunning: boolean): boolean {
    if (waveForcedByQuery.value) return true;
    if (isTourRunning || isOpen.value || isGuideModalOpen.value) return false;

    // Do not trigger if a modal/dialog is currently open in the DOM
    if (document.querySelector('[role="dialog"][data-state="open"], [aria-modal="true"]')) {
      return false;
    }

    const today = getLocalDateKey();
    const shownOn = safeGetLocal(STORAGE_KEYS.waveShownOn);
    const openedOn = safeGetLocal(STORAGE_KEYS.openedOn);

    if (shownOn === today || openedOn === today) {
      return false;
    }
    return true;
  }

  function showDailyWave(forced = false): void {
    isWaveVisible.value = true;
    if (!forced) {
      safeSetLocal(STORAGE_KEYS.waveShownOn, getLocalDateKey());
    }
    track('rakanai_wave_shown', { forced, route: currentRoutePath.value });
  }

  function dismissWave(): void {
    isWaveVisible.value = false;
    waveForcedByQuery.value = false;
  }

  function openGuide(routePath?: string): void {
    guideRoutePath.value = routePath || currentRoutePath.value;
    isGuideModalOpen.value = true;
  }

  function closeGuide(): void {
    isGuideModalOpen.value = false;
  }

  function resetAllState(): void {
    clearAllRakanAIStorage();
    newChat();
    panelWidth.value = 400;
    panelMode.value = DEFAULT_PANEL_MODE;
    floatingPos.value = null;
    isLauncherHidden.value = false;
    launcherY.value = null;
    isWaveVisible.value = false;
    waveForcedByQuery.value = false;
  }

  return {
    isOpen,
    panelWidth,
    isResizing,
    panelMode,
    floatingPos,
    isLauncherHidden,
    launcherY,
    messages,
    consecutiveMisses,
    currentRoutePath,
    currentPage,
    guidePage,
    isTyping,
    isStreaming,
    hasUnreadWhileMinimized,
    liveAnnouncement,
    isWaveVisible,
    waveForcedByQuery,
    isGuideModalOpen,
    setProvider,
    open,
    minimize,
    newChat,
    setPanelWidth,
    setPanelMode,
    togglePanelMode,
    setFloatingPos,
    setLauncherY,
    hideLauncher,
    showLauncher,
    handleRouteChange,
    sendMessage,
    submitFeedback,
    openSupportForm,
    buildPrefilledTicketDraft,
    submitSupportTicket,
    canTriggerDailyWave,
    showDailyWave,
    dismissWave,
    openGuide,
    closeGuide,
    resetAllState,
  };
});
