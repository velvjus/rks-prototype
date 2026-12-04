export type RakanAIEventName =
  | 'rakanai_opened'
  | 'rakanai_wave_shown'
  | 'rakanai_suggestion_clicked'
  | 'rakanai_message_sent'
  | 'rakanai_answer_feedback'
  | 'rakanai_show_me_clicked'
  | 'rakanai_tour_started'
  | 'rakanai_support_offered'
  | 'rakanai_ticket_submitted'
  | 'rakanai_launcher_hidden'
  | 'rakanai_minimized';

export function track(event: RakanAIEventName, props: Record<string, unknown> = {}): void {
  // Prototype analytics helper — replace with production telemetry SDK (PostHog / Segment / GA4)
  console.info(`[RakanAI Analytics] ${event}`, {
    ...props,
    timestamp: new Date().toISOString(),
  });
}
