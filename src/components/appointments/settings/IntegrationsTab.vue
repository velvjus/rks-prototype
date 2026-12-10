<script setup lang="ts">
import {
  Calendar,
  Video,
  CheckCircle2,
  Link2,
  Unlink,
  RefreshCw,
  Star,
  Info,
  AlertCircle,
} from 'lucide-vue-next';
import {
  useAppointmentsStore,
  type CalendarIntegrationItem,
  type MeetingToolItem,
} from '@/stores/appointments';

const emit = defineEmits<{
  notify: [payload: { message: string; type?: 'success' | 'info' | 'warning' }];
}>();

const store = useAppointmentsStore();

function getCalendarAccent(id: CalendarIntegrationItem['id']): string {
  if (id === 'google') return 'bg-accent-blue/10 text-accent-blue border-accent-blue/25';
  if (id === 'outlook') return 'bg-accent-indigo/10 text-accent-indigo border-accent-indigo/25';
  return 'bg-accent-teal/10 text-accent-teal border-accent-teal/25';
}

function getMeetingAccent(id: MeetingToolItem['id']): string {
  if (id === 'google_meet') return 'bg-primary/10 text-primary border-primary/25';
  if (id === 'ms_teams') return 'bg-accent-purple/10 text-accent-purple border-accent-purple/25';
  return 'bg-accent-blue/10 text-accent-blue border-accent-blue/25';
}

function isCalendarConnected(calendarId?: 'google' | 'outlook'): boolean {
  if (!calendarId) return true;
  return Boolean(store.calendarIntegrations.find((c) => c.id === calendarId)?.connected);
}

function getRequiredCalendarName(calendarId?: 'google' | 'outlook'): string {
  if (!calendarId) return '';
  return store.calendarIntegrations.find((c) => c.id === calendarId)?.name ?? calendarId;
}

function handleToggleCalendar(item: CalendarIntegrationItem) {
  const willConnect = !item.connected;
  store.toggleCalendarIntegration(item.id);
  emit('notify', {
    message: willConnect ? `Connected ${item.name}` : `Disconnected ${item.name}`,
    type: willConnect ? 'success' : 'info',
  });
}

function handleToggleMeeting(tool: MeetingToolItem) {
  if (tool.requiresCalendarId && !isCalendarConnected(tool.requiresCalendarId)) {
    emit('notify', {
      message: `Connect ${getRequiredCalendarName(tool.requiresCalendarId)} first to enable ${tool.name}`,
      type: 'warning',
    });
    return;
  }
  const willConnect = !tool.connected;
  store.toggleMeetingTool(tool.id);
  emit('notify', {
    message: willConnect ? `Connected ${tool.name}` : `Disconnected ${tool.name}`,
    type: willConnect ? 'success' : 'info',
  });
}

function handleSetDefault(tool: MeetingToolItem) {
  if (!tool.connected) return;
  store.setDefaultMeetingTool(tool.id);
  emit('notify', {
    message: `${tool.name} set as default meeting provider`,
    type: 'success',
  });
}
</script>

<template>
  <div class="space-y-6">
    <!-- Calendar Integration Section -->
    <section class="space-y-3">
      <div>
        <h2 class="text-sm font-semibold text-foreground">Calendar Integration</h2>
        <p class="text-xs text-muted-foreground mt-0.5">
          Sync external calendars to prevent double bookings and keep your RakanSales schedule up to date.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article
          v-for="cal in store.calendarIntegrations"
          :key="cal.id"
          class="bg-card border border-border rounded-xl p-4 shadow-soft flex flex-col justify-between gap-4"
        >
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div
                class="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                :class="getCalendarAccent(cal.id)"
              >
                <Calendar class="w-5 h-5" />
              </div>

              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
                :class="
                  cal.connected
                    ? 'bg-success/10 text-success border border-success/20'
                    : 'bg-muted text-muted-foreground border border-border'
                "
              >
                <CheckCircle2 v-if="cal.connected" class="w-3 h-3" />
                {{ cal.connected ? 'Connected' : 'Not connected' }}
              </span>
            </div>

            <div>
              <h3 class="text-sm font-semibold text-foreground">{{ cal.name }}</h3>
              <p class="text-xs text-muted-foreground mt-1 leading-relaxed">
                {{ cal.description }}
              </p>
            </div>

            <!-- Account & Sync info when connected -->
            <div
              v-if="cal.connected"
              class="p-2.5 rounded-lg bg-muted/40 border border-border space-y-2 text-xs"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-foreground font-medium truncate">{{ cal.accountEmail }}</span>
                <span class="inline-flex items-center gap-1 text-[11px] text-muted-foreground shrink-0">
                  <RefreshCw class="w-3 h-3" />
                  {{ cal.lastSyncedAt || 'Synced' }}
                </span>
              </div>

              <div class="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
                <span class="text-[11px] text-muted-foreground">Hide busy times on booking page</span>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="cal.hideBusyTimes"
                  class="relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                  :class="cal.hideBusyTimes ? 'bg-primary' : 'bg-muted-foreground/30'"
                  @click="cal.hideBusyTimes = !cal.hideBusyTimes"
                >
                  <span
                    class="inline-block h-3 w-3 transform rounded-full bg-card shadow-soft transition-transform"
                    :class="cal.hideBusyTimes ? 'translate-x-4' : 'translate-x-0.5'"
                  />
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer"
            :class="
              cal.connected
                ? 'bg-card border-border text-muted-foreground hover:text-destructive hover:border-destructive/40 hover:bg-destructive/5'
                : 'bg-primary text-primary-foreground border-primary hover:bg-primary/90'
            "
            @click="handleToggleCalendar(cal)"
          >
            <Unlink v-if="cal.connected" class="w-3.5 h-3.5" />
            <Link2 v-else class="w-3.5 h-3.5" />
            <span>{{ cal.connected ? 'Disconnect' : `Connect ${cal.name.split(' ')[0]}` }}</span>
          </button>
        </article>
      </div>
    </section>

    <!-- Meeting Tools Integration Section -->
    <section class="space-y-3">
      <div>
        <h2 class="text-sm font-semibold text-foreground">Meeting Tools Integration</h2>
        <p class="text-xs text-muted-foreground mt-0.5">
          Automatically generate unique video conferencing links for online appointments.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article
          v-for="tool in store.meetingTools"
          :key="tool.id"
          class="bg-card border rounded-xl p-4 shadow-soft flex flex-col justify-between gap-4 transition-colors"
          :class="tool.isDefault && tool.connected ? 'border-primary/50' : 'border-border'"
        >
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div
                class="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                :class="getMeetingAccent(tool.id)"
              >
                <Video class="w-5 h-5" />
              </div>

              <div class="flex items-center gap-1.5">
                <span
                  v-if="tool.isDefault && tool.connected"
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary border border-primary/25"
                >
                  <Star class="w-3 h-3" />
                  Default
                </span>
                <span
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
                  :class="
                    tool.connected
                      ? 'bg-success/10 text-success border border-success/20'
                      : 'bg-muted text-muted-foreground border border-border'
                  "
                >
                  {{ tool.connected ? 'Ready' : 'Disconnected' }}
                </span>
              </div>
            </div>

            <div>
              <h3 class="text-sm font-semibold text-foreground">{{ tool.name }}</h3>
              <p class="text-xs text-muted-foreground mt-1 leading-relaxed">
                {{ tool.description }}
              </p>
            </div>

            <!-- Dependency note -->
            <div
              v-if="tool.requiresCalendarId && !isCalendarConnected(tool.requiresCalendarId)"
              class="p-2.5 rounded-lg bg-warning/10 border border-warning/20 text-warning text-[11px] flex items-start gap-2"
            >
              <AlertCircle class="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Requires <strong>{{ getRequiredCalendarName(tool.requiresCalendarId) }}</strong> to be connected above.
              </span>
            </div>
          </div>

          <!-- Footer Actions -->
          <div class="space-y-2">
            <button
              v-if="tool.connected && !tool.isDefault"
              type="button"
              class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15 transition-colors cursor-pointer"
              @click="handleSetDefault(tool)"
            >
              <Star class="w-3.5 h-3.5" />
              <span>Set as default provider</span>
            </button>

            <button
              type="button"
              :disabled="Boolean(tool.requiresCalendarId && !isCalendarConnected(tool.requiresCalendarId))"
              class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors"
              :class="
                tool.requiresCalendarId && !isCalendarConnected(tool.requiresCalendarId)
                  ? 'bg-muted text-muted-foreground border-border cursor-not-allowed opacity-70'
                  : tool.connected
                    ? 'bg-card border-border text-muted-foreground hover:text-destructive hover:border-destructive/40 hover:bg-destructive/5 cursor-pointer'
                    : 'bg-primary text-primary-foreground border-primary hover:bg-primary/90 cursor-pointer'
              "
              @click="handleToggleMeeting(tool)"
            >
              <Unlink v-if="tool.connected" class="w-3.5 h-3.5" />
              <Link2 v-else class="w-3.5 h-3.5" />
              <span>
                {{
                  tool.requiresCalendarId && !isCalendarConnected(tool.requiresCalendarId)
                    ? `Connect ${getRequiredCalendarName(tool.requiresCalendarId)} first`
                    : tool.connected
                      ? 'Disconnect'
                      : `Connect ${tool.name}`
                }}
              </span>
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- Informative Footer Callout -->
    <div class="bg-info/10 border border-info/20 rounded-xl p-4 flex items-start gap-3 text-xs text-info">
      <Info class="w-4 h-4 shrink-0 mt-0.5" />
      <div class="space-y-1">
        <p class="font-semibold">Calendar Sync vs. Meeting Link Generation</p>
        <p class="opacity-90 leading-relaxed">
          <strong>Calendar integrations</strong> check your real-time busy slots to prevent double bookings and write confirmed appointments to your calendar. <strong>Meeting tools</strong> generate joinable video conference links (Google Meet, Microsoft Teams, or Zoom) whenever an appointment type has <em>Includes meeting link</em> enabled.
        </p>
      </div>
    </div>
  </div>
</template>
