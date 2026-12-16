<template>
  <div class="space-y-6">
    <section class="bg-card border border-border rounded-2xl p-6 space-y-6 shadow-xs">
      <!-- Master Toggle -->
      <div class="flex items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <h3 class="text-sm font-semibold text-foreground">Business Availability</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Define when your team is available to reply on this inbox and what customers see after hours.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="draft.businessHours.enabled"
          aria-label="Enable business availability for this inbox"
          @click="draft.businessHours.enabled = !draft.businessHours.enabled"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
          :class="draft.businessHours.enabled ? 'bg-primary' : 'bg-muted'"
        >
          <span
            class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
            :class="draft.businessHours.enabled ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <div v-if="!draft.businessHours.enabled" class="p-6 rounded-xl bg-muted/30 border border-dashed border-border text-center space-y-1">
        <Clock class="w-6 h-6 text-muted-foreground mx-auto mb-1" />
        <div class="text-xs font-semibold text-foreground">Business hours are currently disabled</div>
        <p class="text-[11px] text-muted-foreground">
          This inbox is treated as always available 24/7. Toggle availability on above to configure a weekly schedule.
        </p>
      </div>

      <template v-else>
        <!-- Timezone & Presets -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-end">
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-foreground">Timezone</label>
            <select
              v-model="draft.businessHours.timezone"
              class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option v-for="tz in TIMEZONES" :key="tz.value" :value="tz.value">
                {{ tz.label }}
              </option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-foreground">Quick Schedule Presets</label>
            <div class="flex flex-wrap gap-1.5">
              <button
                type="button"
                @click="applyPreset('mon_fri')"
                class="px-2.5 py-1.5 rounded-lg border border-border bg-muted/40 hover:bg-muted text-[11px] font-medium text-foreground cursor-pointer transition-colors"
              >
                Mon–Fri (9–6)
              </button>
              <button
                type="button"
                @click="applyPreset('mon_sat')"
                class="px-2.5 py-1.5 rounded-lg border border-border bg-muted/40 hover:bg-muted text-[11px] font-medium text-foreground cursor-pointer transition-colors"
              >
                Mon–Sat (9–5)
              </button>
              <button
                type="button"
                @click="applyPreset('24_7')"
                class="px-2.5 py-1.5 rounded-lg border border-border bg-muted/40 hover:bg-muted text-[11px] font-medium text-foreground cursor-pointer transition-colors"
              >
                24/7 Always Open
              </button>
              <button
                type="button"
                @click="copyMonToWeekdays"
                class="px-2.5 py-1.5 rounded-lg border border-primary/30 bg-primary/10 hover:bg-primary/15 text-[11px] font-semibold text-primary cursor-pointer transition-colors"
              >
                Copy Mon to weekdays
              </button>
            </div>
          </div>
        </div>

        <!-- Weekly Schedule Table -->
        <div class="border border-border rounded-xl overflow-hidden divide-y divide-border">
          <div
            v-for="row in draft.businessHours.schedule"
            :key="row.day"
            class="px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-colors"
            :class="row.open ? 'bg-card' : 'bg-muted/30'"
          >
            <div class="flex items-center gap-3 w-40 shrink-0">
              <button
                type="button"
                role="switch"
                :aria-checked="row.open"
                :aria-label="`Toggle ${row.label} availability`"
                @click="row.open = !row.open"
                class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
                :class="row.open ? 'bg-primary' : 'bg-muted'"
              >
                <span
                  class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
                  :class="row.open ? 'translate-x-4' : 'translate-x-0'"
                />
              </button>
              <span class="text-xs font-semibold" :class="row.open ? 'text-foreground' : 'text-muted-foreground'">
                {{ row.label }}
              </span>
            </div>

            <div v-if="row.open" class="flex items-center gap-2 flex-1">
              <select
                v-model="row.start"
                :aria-label="`${row.label} start time`"
                class="px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option v-for="t in TIME_SLOTS" :key="t" :value="t">{{ t }}</option>
              </select>
              <span class="text-xs text-muted-foreground">to</span>
              <select
                v-model="row.end"
                :aria-label="`${row.label} end time`"
                class="px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option v-for="t in TIME_SLOTS" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
            <div v-else class="flex-1 text-xs text-muted-foreground italic">Closed</div>

            <span
              class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0"
              :class="row.open ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'"
            >
              {{ row.open ? computeDuration(row.start, row.end) : 'Off' }}
            </span>
          </div>
        </div>

        <!-- Unavailable Message -->
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Unavailable Message</label>
          <p class="text-[11px] text-muted-foreground">
            Shown automatically to visitors who reach out outside your operating hours.
          </p>
          <textarea
            v-model="draft.businessHours.unavailableMessage"
            rows="3"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>

        <!-- Website-only Pre-Chat Outside Hours -->
        <div
          v-if="draft.channel === 'website'"
          class="flex items-start justify-between gap-4 p-4 rounded-xl bg-muted/30 border border-border"
        >
          <div>
            <div class="text-xs font-semibold text-foreground">Show Pre-Chat Form outside business hours</div>
            <p class="text-[11px] text-muted-foreground mt-0.5">
              Collect visitor contact info when offline so your team can follow up next business day.
              <button
                type="button"
                @click="emit('navigate-tab', 'prechat')"
                class="text-primary font-semibold hover:underline ml-1 cursor-pointer"
              >
                Configure Pre-Chat Form →
              </button>
            </p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="draft.businessHours.showPreChatOutsideHours"
            aria-label="Show Pre-Chat Form outside business hours"
            @click="draft.businessHours.showPreChatOutsideHours = !draft.businessHours.showPreChatOutsideHours"
            class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
            :class="draft.businessHours.showPreChatOutsideHours ? 'bg-primary' : 'bg-muted'"
          >
            <span
              class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
              :class="draft.businessHours.showPreChatOutsideHours ? 'translate-x-4' : 'translate-x-0'"
            />
          </button>
        </div>
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Clock } from 'lucide-vue-next';
import type { InboxDetailTabId, InboxItem } from '@/types/inboxes';

const props = defineProps<{
  draft: InboxItem;
}>();

const emit = defineEmits<{
  (e: 'navigate-tab', tabId: InboxDetailTabId): void;
}>();

const TIMEZONES = [
  { value: 'Asia/Kuala_Lumpur', label: '(GMT+08:00) Asia/Kuala_Lumpur' },
  { value: 'Asia/Singapore', label: '(GMT+08:00) Asia/Singapore' },
  { value: 'Asia/Jakarta', label: '(GMT+07:00) Asia/Jakarta' },
  { value: 'Asia/Bangkok', label: '(GMT+07:00) Asia/Bangkok' },
  { value: 'Asia/Manila', label: '(GMT+08:00) Asia/Manila' },
  { value: 'Asia/Tokyo', label: '(GMT+09:00) Asia/Tokyo' },
  { value: 'Australia/Sydney', label: '(GMT+10:00) Australia/Sydney' },
  { value: 'UTC', label: '(GMT+00:00) UTC' },
];

const TIME_SLOTS = Array.from({ length: 48 }, (_, idx) => {
  const h = Math.floor(idx / 2).toString().padStart(2, '0');
  const m = idx % 2 === 0 ? '00' : '30';
  return `${h}:${m}`;
});

function computeDuration(start: string, end: string): string {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const diffMin = eh * 60 + em - (sh * 60 + sm);
  if (diffMin <= 0) return '24h';
  const hrs = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

function applyPreset(preset: 'mon_fri' | 'mon_sat' | '24_7') {
  props.draft.businessHours.schedule.forEach((row) => {
    if (preset === 'mon_fri') {
      row.open = !['sat', 'sun'].includes(row.day);
      row.start = '09:00';
      row.end = '18:00';
    } else if (preset === 'mon_sat') {
      row.open = row.day !== 'sun';
      row.start = '09:00';
      row.end = '17:00';
    } else {
      row.open = true;
      row.start = '00:00';
      row.end = '23:30';
    }
  });
}

function copyMonToWeekdays() {
  const mon = props.draft.businessHours.schedule.find((r) => r.day === 'mon');
  if (!mon) return;
  props.draft.businessHours.schedule.forEach((row) => {
    if (['tue', 'wed', 'thu', 'fri'].includes(row.day)) {
      row.open = mon.open;
      row.start = mon.start;
      row.end = mon.end;
    }
  });
}
</script>
