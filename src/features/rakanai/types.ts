export type RakanAIOpenSource = 'topbar' | 'launcher' | 'shortcut' | 'wave';

export type SupportOfferReason = 'thumbs_down' | 'human_request' | 'two_misses';

export type RakanAIAction =
  | {
      type: 'show_me';
      label: string;
      helpId: string;
      route?: string;
    }
  | {
      type: 'start_tour';
      label: string;
      route?: string;
    }
  | {
      type: 'navigate';
      label: string;
      route: string;
    }
  | {
      type: 'open_guide';
      label: string;
      route?: string;
    }
  | {
      type: 'rephrase';
      label: string;
    }
  | {
      type: 'contact_support';
      label: string;
      reason: SupportOfferReason;
    };

export interface SupportTicketPayload {
  category: string;
  subject: string;
  description: string;
  attachConversation: boolean;
}

export interface SupportTicketResult {
  ticketNumber: string;
  category: string;
  subject: string;
  submittedAt: string;
}

export interface RakanAIMessage {
  id: string;
  role: 'user' | 'assistant' | 'divider';
  content: string;
  steps?: string[];
  createdAt: string;
  routePath?: string;
  pageName?: string;
  actions?: RakanAIAction[];
  followUps?: string[];
  feedback?: 'up' | 'down' | null;
  isMiss?: boolean;
  isStreaming?: boolean;
  supportOfferReason?: SupportOfferReason | null;
  showSupportForm?: boolean;
  submittedTicket?: SupportTicketResult | null;
}

export interface KnowledgeEntry {
  id: string;
  question: string;
  keywords: string[];
  answer: string;
  steps?: string[];
  highlightId?: string;
  highlightLabel?: string;
  tourRoute?: string;
  navigateTo?: { route: string; label: string };
  followUps?: string[];
}

export interface PageKnowledge {
  routePrefix: string;
  pageName: string;
  description: string;
  guideSlug: string;
  guideOverview: string;
  guideTips: string[];
  hasTour?: boolean;
  suggestedQuestions: [string, string, string, string];
  entries: KnowledgeEntry[];
}

export interface RakanAIAskInput {
  message: string;
  route: string;
  history: RakanAIMessage[];
  consecutiveMisses: number;
  signal?: AbortSignal;
}

export interface RakanAIStreamChunk {
  type: 'typing' | 'token' | 'complete';
  token?: string;
  fullText?: string;
  steps?: string[];
  actions?: RakanAIAction[];
  followUps?: string[];
  isMiss?: boolean;
  supportOfferReason?: SupportOfferReason | null;
}

export interface RakanAIProvider {
  ask(input: RakanAIAskInput): AsyncGenerator<RakanAIStreamChunk, void, unknown>;
}
