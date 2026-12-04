import { GENERIC_ENTRIES, getPageKnowledge } from './knowledge';
import type {
  KnowledgeEntry,
  RakanAIAction,
  RakanAIAskInput,
  RakanAIProvider,
  RakanAIStreamChunk,
  SupportOfferReason,
} from './types';

const HUMAN_SUPPORT_PATTERN =
  /\b(human|real person|live agent|support agent|talk to (someone|a person|support|agent)|contact support|open a? ?ticket|create a? ?ticket|submit a? ?ticket|support ticket|escalate|customer service|help ?desk|speak to (someone|support|agent))\b/i;

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function scoreEntry(query: string, queryTokens: string[], entry: KnowledgeEntry): number {
  const normalizedQuery = query.toLowerCase().trim();
  const normalizedQuestion = entry.question.toLowerCase().trim();

  if (normalizedQuery === normalizedQuestion) {
    return 100;
  }

  let score = 0;

  // Phrase keyword matches carry high weight
  for (const kw of entry.keywords) {
    const kwLower = kw.toLowerCase();
    if (normalizedQuery.includes(kwLower)) {
      score += kwLower.includes(' ') ? 14 : 7;
    }
  }

  // Token overlap with question and keywords
  const entryText = `${entry.question} ${entry.keywords.join(' ')}`.toLowerCase();
  const entryTokens = new Set(tokenize(entryText));
  let overlap = 0;
  for (const token of queryTokens) {
    if (entryTokens.has(token)) {
      overlap += 1;
    }
  }
  score += overlap * 3;

  return score;
}

function findBestEntry(query: string, routePath: string): KnowledgeEntry | null {
  const page = getPageKnowledge(routePath);
  const queryTokens = tokenize(query);

  if (queryTokens.length === 0) return null;

  // 1. Score current page entries first (priority boost)
  let bestPageEntry: KnowledgeEntry | null = null;
  let bestPageScore = 0;
  for (const entry of page.entries) {
    const s = scoreEntry(query, queryTokens, entry);
    if (s > bestPageScore) {
      bestPageScore = s;
      bestPageEntry = entry;
    }
  }
  if (bestPageEntry && bestPageScore >= 8) {
    return bestPageEntry;
  }

  // 2. Score generic entries next
  let bestGeneric: KnowledgeEntry | null = null;
  let bestGenericScore = 0;
  for (const entry of GENERIC_ENTRIES) {
    const s = scoreEntry(query, queryTokens, entry);
    if (s > bestGenericScore) {
      bestGenericScore = s;
      bestGeneric = entry;
    }
  }
  if (bestGeneric && bestGenericScore >= 8) {
    return bestGeneric;
  }

  // 3. Fallback: scan other page entries in case user asks about another page
  // (e.g. asking about WhatsApp campaigns while on Contacts)
  if (bestPageEntry && bestPageScore >= 6) {
    return bestPageEntry;
  }
  if (bestGeneric && bestGenericScore >= 6) {
    return bestGeneric;
  }

  return null;
}

function buildActionsFromEntry(entry: KnowledgeEntry, routePath: string): RakanAIAction[] {
  const actions: RakanAIAction[] = [];

  if (entry.highlightId) {
    actions.push({
      type: 'show_me',
      label: entry.highlightLabel ?? 'Show me',
      helpId: entry.highlightId,
      route: routePath,
    });
  }

  if (entry.tourRoute) {
    actions.push({
      type: 'start_tour',
      label: 'Start tour',
      route: entry.tourRoute,
    });
  }

  if (entry.navigateTo && !routePath.startsWith(entry.navigateTo.route)) {
    actions.push({
      type: 'navigate',
      label: entry.navigateTo.label,
      route: entry.navigateTo.route,
    });
  }

  return actions;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true }
    );
  });
}

export class MockRakanAIProvider implements RakanAIProvider {
  async *ask(input: RakanAIAskInput): AsyncGenerator<RakanAIStreamChunk, void, unknown> {
    const { message, route, consecutiveMisses, signal } = input;
    const page = getPageKnowledge(route);
    const wantsHuman = HUMAN_SUPPORT_PATTERN.test(message);

    // Phase 1: Typing latency (600–1100ms)
    yield { type: 'typing' };
    const typingDelay = 620 + Math.floor(Math.random() * 480);
    await sleep(typingDelay, signal);

    // Match knowledge entry (strip support request boilerplate so we still answer the underlying question!)
    const cleanedQuery = wantsHuman
      ? message.replace(HUMAN_SUPPORT_PATTERN, ' ').trim()
      : message;
    const matched = cleanedQuery.length >= 3 ? findBestEntry(cleanedQuery, route) : null;

    let fullText = '';
    let steps: string[] | undefined;
    let actions: RakanAIAction[] = [];
    let followUps: string[] = [];
    let isMiss = false;
    let supportOfferReason: SupportOfferReason | null = null;

    if (wantsHuman) {
      supportOfferReason = 'human_request';
      if (matched) {
        fullText = `Before I connect you with our team, here is a quick answer that may solve this right away:\n\n${matched.answer}\n\nIf you still need a hand from our support team, you can create a ticket below.`;
        steps = matched.steps;
        actions = buildActionsFromEntry(matched, route);
      } else {
        fullText = `I'd love to help solve this right away—on **${page.pageName}**, I can guide you step-by-step through common tasks or highlight controls directly on your screen. If you still want to reach our team, click **Contact support** below and I'll prefill a ticket for you.`;
        followUps = page.suggestedQuestions.slice(0, 2);
      }
      actions.push({
        type: 'contact_support',
        label: 'Contact support',
        reason: 'human_request',
      });
    } else if (matched) {
      fullText = matched.answer;
      steps = matched.steps;
      actions = buildActionsFromEntry(matched, route);
      followUps = (matched.followUps ?? page.suggestedQuestions.slice(0, 2)).slice(0, 3);
    } else {
      isMiss = true;
      const nextMissCount = consecutiveMisses + 1;
      fullText = `I'm not sure about that one yet. Here's what I can help with on **${page.pageName}**:`;
      followUps = [...page.suggestedQuestions];
      actions = [
        {
          type: 'open_guide',
          label: 'Read the guide for this page',
          route,
        },
      ];
      if (nextMissCount >= 2) {
        supportOfferReason = 'two_misses';
        actions.push({
          type: 'contact_support',
          label: 'Contact support',
          reason: 'two_misses',
        });
      }
    }

    // Phase 2: Stream word-by-word (~25ms per word)
    const words = fullText.split(/(\s+)/);
    for (const piece of words) {
      if (signal?.aborted) return;
      yield { type: 'token', token: piece };
      if (piece.trim().length > 0) {
        await sleep(25, signal);
      }
    }

    // Phase 3: Complete payload with steps, action chips, follow-ups
    yield {
      type: 'complete',
      fullText,
      steps,
      actions,
      followUps,
      isMiss,
      supportOfferReason,
    };
  }
}

export const defaultRakanAIProvider: RakanAIProvider = new MockRakanAIProvider();
