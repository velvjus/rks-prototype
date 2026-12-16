<template>
  <div class="space-y-6">
    <!-- Card 1: Routing -->
    <section class="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-xs">
      <div class="border-b border-border pb-4">
        <h3 class="text-sm font-semibold text-foreground">Call Routing</h3>
        <p class="text-xs text-muted-foreground mt-0.5">
          Control how long inbound calls ring online/idle agents before falling back to voicemail or Business Hours rules.
        </p>
      </div>

      <div class="space-y-1.5 max-w-md">
        <label class="block text-xs font-semibold text-foreground">
          Ring duration before voicemail (seconds)
        </label>
        <div class="flex items-center gap-3">
          <input
            v-model.number="draft.voiceCall.ringDurationSeconds"
            type="number"
            min="10"
            max="60"
            class="w-28 px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <span class="text-xs text-muted-foreground">Recommended: 20–30 seconds (range 10–60s)</span>
        </div>
      </div>
    </section>

    <!-- Card 2: Call Recording -->
    <section class="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-xs">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="text-sm font-semibold text-foreground">Call Recording</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Automatically record inbound and outbound calls for quality assurance and AI transcription.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="draft.voiceCall.recordingEnabled"
          aria-label="Enable call recording"
          @click="draft.voiceCall.recordingEnabled = !draft.voiceCall.recordingEnabled"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
          :class="draft.voiceCall.recordingEnabled ? 'bg-primary' : 'bg-muted'"
        >
          <span
            class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
            :class="draft.voiceCall.recordingEnabled ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <div
        v-if="draft.voiceCall.recordingEnabled"
        class="p-4 rounded-xl bg-muted/30 border border-border flex items-start justify-between gap-4"
      >
        <div class="space-y-1">
          <div class="text-xs font-semibold text-foreground flex items-center gap-2">
            Play recording announcement
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-info/10 text-info">
              PDPA MY / SG
            </span>
          </div>
          <p class="text-[11px] text-muted-foreground">
            Plays <em>"This call may be recorded for quality and training purposes"</em> before connecting. Required for PDPA compliance in Malaysia and Singapore.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="draft.voiceCall.playRecordingAnnouncement"
          aria-label="Play recording announcement"
          @click="draft.voiceCall.playRecordingAnnouncement = !draft.voiceCall.playRecordingAnnouncement"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors mt-0.5"
          :class="draft.voiceCall.playRecordingAnnouncement ? 'bg-primary' : 'bg-muted'"
        >
          <span
            class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
            :class="draft.voiceCall.playRecordingAnnouncement ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>
    </section>

    <!-- Card 3: IVR Keypad Menu -->
    <section class="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-xs">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="text-sm font-semibold text-foreground">IVR Menu</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            New callers choose a team via keypad; returning assigned callers skip directly to their agent.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="draft.voiceCall.ivrEnabled"
          aria-label="Enable IVR keypad menu"
          @click="draft.voiceCall.ivrEnabled = !draft.voiceCall.ivrEnabled"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
          :class="draft.voiceCall.ivrEnabled ? 'bg-primary' : 'bg-muted'"
        >
          <span
            class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
            :class="draft.voiceCall.ivrEnabled ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <div v-if="draft.voiceCall.ivrEnabled" class="space-y-3 pt-2 border-t border-border">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-foreground">Keypad Mapping</span>
          <button
            type="button"
            @click="addIvrItem"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-muted text-[11px] font-semibold text-foreground cursor-pointer"
          >
            <Plus class="w-3 h-3 text-primary" /> Add Key
          </button>
        </div>

        <div class="space-y-2">
          <div
            v-for="item in draft.voiceCall.ivrItems"
            :key="item.id"
            class="p-3 rounded-xl bg-muted/30 border border-border flex flex-wrap sm:flex-nowrap items-center gap-2.5"
          >
            <div class="flex items-center gap-1.5 shrink-0">
              <span class="text-[11px] font-semibold text-muted-foreground">Press</span>
              <input
                v-model="item.digit"
                type="text"
                maxlength="1"
                aria-label="Keypad digit"
                class="w-10 px-2 py-1 text-center text-xs font-bold bg-card border border-input rounded-lg text-foreground"
              />
            </div>
            <input
              v-model="item.label"
              type="text"
              placeholder="Prompt description"
              class="flex-1 min-w-[140px] px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground"
            />
            <span class="text-muted-foreground text-xs">→</span>
            <select
              v-model="item.teamName"
              aria-label="Route to team"
              class="px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground"
            >
              <option v-for="team in WORKSPACE_TEAMS" :key="team.id" :value="team.name">
                {{ team.name }}
              </option>
            </select>
            <button
              type="button"
              aria-label="Remove keypad mapping"
              @click="removeIvrItem(item.id)"
              class="p-1.5 text-muted-foreground hover:text-destructive rounded-lg cursor-pointer"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Card 4: Voicemail -->
    <section class="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-xs">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="text-sm font-semibold text-foreground">Voicemail</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Allow callers to leave a voice message when no agent answers or outside business hours.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="draft.voiceCall.voicemailEnabled"
          aria-label="Enable voicemail"
          @click="draft.voiceCall.voicemailEnabled = !draft.voiceCall.voicemailEnabled"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
          :class="draft.voiceCall.voicemailEnabled ? 'bg-primary' : 'bg-muted'"
        >
          <span
            class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
            :class="draft.voiceCall.voicemailEnabled ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <div v-if="draft.voiceCall.voicemailEnabled" class="space-y-1.5">
        <label class="block text-xs font-semibold text-foreground">Voicemail Greeting</label>
        <textarea
          v-model="draft.voiceCall.voicemailGreeting"
          rows="3"
          placeholder="Please leave your name, number, and message after the tone..."
          class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Plus, Trash2 } from 'lucide-vue-next';
import type { InboxItem } from '@/types/inboxes';
import { WORKSPACE_TEAMS } from '@/stores/inboxes';

const props = defineProps<{
  draft: InboxItem;
}>();

function addIvrItem() {
  const nextDigit = String((props.draft.voiceCall.ivrItems.length + 1) % 10);
  props.draft.voiceCall.ivrItems.push({
    id: `ivr-${Date.now().toString(36)}`,
    digit: nextDigit,
    label: 'New Department',
    teamName: WORKSPACE_TEAMS[0].name,
  });
}

function removeIvrItem(id: string) {
  props.draft.voiceCall.ivrItems = props.draft.voiceCall.ivrItems.filter((i) => i.id !== id);
}
</script>
