<template>
  <div class="space-y-6">
    <!-- Card 1: Collaborators & Teams -->
    <section class="bg-card border border-border rounded-2xl p-6 space-y-6 shadow-xs">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <h3 class="text-sm font-semibold text-foreground">Collaborators &amp; Teams</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Decide which agents, teams, and owners can view and manage conversations in this inbox.
          </p>
        </div>

        <!-- AI Assistant Connection Toggle -->
        <div class="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-border bg-muted/40 self-start sm:self-auto shrink-0">
          <Bot
            class="w-3.5 h-3.5 shrink-0"
            :class="draft.team.aiAssistantConnected ? 'text-primary' : 'text-muted-foreground'"
          />
          <span class="text-xs font-semibold text-foreground">AI Assistant</span>
          <span
            class="text-[10px] font-semibold"
            :class="draft.team.aiAssistantConnected ? 'text-primary' : 'text-muted-foreground'"
          >
            {{ draft.team.aiAssistantConnected ? 'Connected' : 'Off' }}
          </span>
          <button
            type="button"
            role="switch"
            :aria-checked="draft.team.aiAssistantConnected"
            aria-label="Connect AI Assistant to this inbox"
            @click="draft.team.aiAssistantConnected = !draft.team.aiAssistantConnected"
            class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
            :class="draft.team.aiAssistantConnected ? 'bg-primary' : 'bg-muted-foreground/30'"
          >
            <span
              class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
              :class="draft.team.aiAssistantConnected ? 'translate-x-4' : 'translate-x-0'"
            />
          </button>
        </div>
      </div>

      <!-- Members Multi-Select -->
      <div class="space-y-2 relative" ref="membersBoxRef">
        <div class="flex items-center justify-between">
          <label class="text-xs font-semibold text-foreground">Members</label>
          <span class="text-[11px] text-muted-foreground">{{ draft.team.memberIds.length }} assigned</span>
        </div>
        <div
          @click="memberDropdownOpen = true"
          class="min-h-[42px] p-2 bg-card border border-input rounded-xl flex flex-wrap items-center gap-1.5 cursor-text focus-within:ring-2 focus-within:ring-ring"
        >
          <span
            v-for="agent in selectedMembers"
            :key="agent.id"
            class="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded-lg bg-primary/10 text-primary border border-primary/20 text-xs font-medium"
          >
            <img
              v-if="agent.avatar"
              :src="agent.avatar"
              :alt="agent.name"
              class="w-4 h-4 rounded-full object-cover"
            />
            <span>{{ agent.name }}</span>
            <button
              type="button"
              :aria-label="`Remove ${agent.name}`"
              @click.stop="removeMember(agent.id)"
              class="text-primary hover:text-destructive cursor-pointer rounded-sm"
            >
              <X class="w-3 h-3" />
            </button>
          </span>
          <input
            v-model="memberSearch"
            type="text"
            placeholder="Search agents to add..."
            @focus="memberDropdownOpen = true"
            @keydown.escape="memberDropdownOpen = false"
            class="flex-1 min-w-[140px] text-xs bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground px-1"
          />
        </div>

        <div
          v-if="memberDropdownOpen"
          class="absolute z-30 left-0 right-0 mt-1 bg-popover border border-border rounded-xl shadow-lg max-h-52 overflow-y-auto p-1"
        >
          <button
            v-for="agent in availableMembers"
            :key="agent.id"
            type="button"
            @click="addMember(agent.id)"
            class="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs hover:bg-muted text-left cursor-pointer transition-colors"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <img
                v-if="agent.avatar"
                :src="agent.avatar"
                :alt="agent.name"
                class="w-6 h-6 rounded-full object-cover shrink-0"
              />
              <div class="min-w-0">
                <div class="font-semibold text-foreground truncate">{{ agent.name }}</div>
                <div class="text-[10px] text-muted-foreground truncate">{{ agent.role }}</div>
              </div>
            </div>
            <span
              class="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
              :class="agent.online ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'"
            >
              {{ agent.online ? 'Online' : 'Offline' }}
            </span>
          </button>
          <div v-if="availableMembers.length === 0" class="p-3 text-center text-xs text-muted-foreground">
            No matching agents available.
          </div>
        </div>
      </div>

      <!-- Teams Multi-Select (matches Members combobox design) -->
      <div class="space-y-2 relative" ref="teamsBoxRef">
        <div class="flex items-center justify-between">
          <div>
            <label class="text-xs font-semibold text-foreground">Teams</label>
            <p class="text-[11px] text-muted-foreground mt-0.5">
              All members of selected teams automatically become collaborators on this inbox.
            </p>
          </div>
          <span class="text-[11px] text-muted-foreground shrink-0">{{ draft.team.teamIds.length }} selected</span>
        </div>
        <div
          @click="teamDropdownOpen = true"
          class="min-h-[42px] p-2 bg-card border border-input rounded-xl flex flex-wrap items-center gap-1.5 cursor-text focus-within:ring-2 focus-within:ring-ring"
        >
          <span
            v-for="team in selectedTeams"
            :key="team.id"
            class="inline-flex items-center gap-1.5 pl-2 pr-2 py-0.5 rounded-lg bg-primary/10 text-primary border border-primary/20 text-xs font-medium"
          >
            <Users class="w-3 h-3 shrink-0" />
            <span>{{ team.name }}</span>
            <span class="text-[10px] opacity-75">({{ team.memberCount }})</span>
            <button
              type="button"
              :aria-label="`Remove ${team.name}`"
              @click.stop="removeTeam(team.id)"
              class="text-primary hover:text-destructive cursor-pointer rounded-sm"
            >
              <X class="w-3 h-3" />
            </button>
          </span>
          <input
            v-model="teamSearch"
            type="text"
            placeholder="Search teams to add..."
            @focus="teamDropdownOpen = true"
            @keydown.escape="teamDropdownOpen = false"
            class="flex-1 min-w-[140px] text-xs bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground px-1"
          />
        </div>

        <div
          v-if="teamDropdownOpen"
          class="absolute z-30 left-0 right-0 mt-1 bg-popover border border-border rounded-xl shadow-lg max-h-52 overflow-y-auto p-1"
        >
          <button
            v-for="team in availableTeams"
            :key="team.id"
            type="button"
            @click="addTeam(team.id)"
            class="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs hover:bg-muted text-left cursor-pointer transition-colors"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Users class="w-3.5 h-3.5" />
              </div>
              <span class="font-semibold text-foreground truncate">{{ team.name }}</span>
            </div>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground shrink-0">
              {{ team.memberCount }} members
            </span>
          </button>
          <div v-if="availableTeams.length === 0" class="p-3 text-center text-xs text-muted-foreground">
            No matching teams available.
          </div>
        </div>
      </div>

      <!-- Inbox Owners Multi-Select (matches Members combobox design) -->
      <div class="space-y-2 border-t border-border pt-5 relative" ref="ownersBoxRef">
        <div class="flex items-center justify-between">
          <div>
            <label class="text-xs font-semibold text-foreground">Inbox Owners</label>
            <p class="text-[11px] text-muted-foreground mt-0.5">
              Owners have full control over inbox settings, channel reconnection, and collaborator permissions.
            </p>
          </div>
          <span class="text-[11px] text-muted-foreground shrink-0">{{ draft.team.ownerIds.length }} assigned</span>
        </div>
        <div
          @click="ownerDropdownOpen = true"
          class="min-h-[42px] p-2 bg-card border border-input rounded-xl flex flex-wrap items-center gap-1.5 cursor-text focus-within:ring-2 focus-within:ring-ring"
        >
          <span
            v-for="agent in selectedOwners"
            :key="agent.id"
            class="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded-lg bg-info/10 text-info border border-info/25 text-xs font-medium"
          >
            <img
              v-if="agent.avatar"
              :src="agent.avatar"
              :alt="agent.name"
              class="w-4 h-4 rounded-full object-cover"
            />
            <span>{{ agent.name }}</span>
            <ShieldCheck class="w-3 h-3 shrink-0" />
            <button
              v-if="draft.team.ownerIds.length > 1"
              type="button"
              :aria-label="`Remove owner ${agent.name}`"
              @click.stop="removeOwner(agent.id)"
              class="text-info hover:text-destructive cursor-pointer rounded-sm"
            >
              <X class="w-3 h-3" />
            </button>
          </span>
          <input
            v-model="ownerSearch"
            type="text"
            placeholder="Search agents to assign as owner..."
            @focus="ownerDropdownOpen = true"
            @keydown.escape="ownerDropdownOpen = false"
            class="flex-1 min-w-[140px] text-xs bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground px-1"
          />
        </div>

        <div
          v-if="ownerDropdownOpen"
          class="absolute z-30 left-0 right-0 mt-1 bg-popover border border-border rounded-xl shadow-lg max-h-52 overflow-y-auto p-1"
        >
          <button
            v-for="agent in availableOwners"
            :key="agent.id"
            type="button"
            @click="addOwner(agent.id)"
            class="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs hover:bg-muted text-left cursor-pointer transition-colors"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <img
                v-if="agent.avatar"
                :src="agent.avatar"
                :alt="agent.name"
                class="w-6 h-6 rounded-full object-cover shrink-0"
              />
              <div class="min-w-0">
                <div class="font-semibold text-foreground truncate">{{ agent.name }}</div>
                <div class="text-[10px] text-muted-foreground truncate">{{ agent.role }}</div>
              </div>
            </div>
            <span
              class="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
              :class="agent.online ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'"
            >
              {{ agent.online ? 'Online' : 'Offline' }}
            </span>
          </button>
          <div v-if="availableOwners.length === 0" class="p-3 text-center text-xs text-muted-foreground">
            No matching agents available.
          </div>
        </div>
      </div>
    </section>

    <!-- Card 2: Conversation Assignment -->
    <section class="bg-card border border-border rounded-2xl p-6 space-y-5 shadow-xs">
      <div class="border-b border-border pb-4">
        <h3 class="text-sm font-semibold text-foreground">Conversation Assignment</h3>
        <p class="text-xs text-muted-foreground mt-0.5">
          Automatically distribute incoming conversations across online agents or AI.
        </p>
      </div>

      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="text-xs font-semibold text-foreground">Enable auto-assignment</div>
          <p class="text-[11px] text-muted-foreground mt-0.5">
            Assign new conversations round-robin to online collaborators in this inbox.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="draft.team.autoAssignmentEnabled"
          aria-label="Enable auto-assignment"
          @click="draft.team.autoAssignmentEnabled = !draft.team.autoAssignmentEnabled"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
          :class="draft.team.autoAssignmentEnabled ? 'bg-primary' : 'bg-muted'"
        >
          <span
            class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
            :class="draft.team.autoAssignmentEnabled ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <!-- Progressive disclosure sub-controls -->
      <div
        v-if="draft.team.autoAssignmentEnabled"
        class="p-4 rounded-xl bg-muted/30 border border-border space-y-4"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-foreground">
              Max auto-assigned conversations per agent
            </label>
            <input
              v-model.number="draft.team.maxAutoAssignedPerAgent"
              type="number"
              min="1"
              max="100"
              class="w-36 px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p class="text-[11px] text-muted-foreground">
              Agents at or above this open conversation count will be skipped in round-robin.
            </p>
          </div>

          <div class="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-card border border-border">
            <div>
              <div class="text-xs font-semibold text-foreground">Auto-assign to AI Agent first</div>
              <p class="text-[11px] text-muted-foreground mt-0.5">
                AI handles unassigned conversations until a human agent takes over or escalation triggers.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="draft.team.autoAssignToAiFirst"
              aria-label="Auto-assign to AI Agent first"
              @click="draft.team.autoAssignToAiFirst = !draft.team.autoAssignToAiFirst"
              class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors mt-0.5"
              :class="draft.team.autoAssignToAiFirst ? 'bg-primary' : 'bg-muted'"
            >
              <span
                class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
                :class="draft.team.autoAssignToAiFirst ? 'translate-x-4' : 'translate-x-0'"
              />
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Card 3: No-Response Escalation -->
    <section class="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-xs">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="text-sm font-semibold text-foreground">No-Response Escalation</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Rerun round-robin automatically if an assigned agent does not reply in time.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="draft.team.rerunRoundRobinOnNoResponse"
          aria-label="Rerun round-robin when no response"
          @click="draft.team.rerunRoundRobinOnNoResponse = !draft.team.rerunRoundRobinOnNoResponse"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
          :class="draft.team.rerunRoundRobinOnNoResponse ? 'bg-primary' : 'bg-muted'"
        >
          <span
            class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
            :class="draft.team.rerunRoundRobinOnNoResponse ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <div
        v-if="draft.team.rerunRoundRobinOnNoResponse"
        class="p-4 rounded-xl bg-muted/30 border border-border space-y-3"
      >
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">
            Waiting time before reassignment (minutes)
          </label>
          <input
            v-model.number="draft.team.noResponseWaitMinutes"
            type="number"
            min="1"
            max="240"
            class="w-36 px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div class="flex items-start gap-2 text-[11px] text-muted-foreground">
          <Info class="w-3.5 h-3.5 text-info shrink-0 mt-0.5" />
          <span>
            Reassignment timers pause automatically outside configured
            <strong class="text-foreground">Business Hours</strong>.
          </span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { Bot, Info, ShieldCheck, Users, X } from 'lucide-vue-next';
import type { InboxItem } from '@/types/inboxes';
import { WORKSPACE_AGENTS, WORKSPACE_TEAMS } from '@/stores/inboxes';

const props = defineProps<{
  draft: InboxItem;
}>();

const memberSearch = ref('');
const memberDropdownOpen = ref(false);
const membersBoxRef = ref<HTMLElement | null>(null);

const teamSearch = ref('');
const teamDropdownOpen = ref(false);
const teamsBoxRef = ref<HTMLElement | null>(null);

const ownerSearch = ref('');
const ownerDropdownOpen = ref(false);
const ownersBoxRef = ref<HTMLElement | null>(null);

const selectedMembers = computed(() =>
  WORKSPACE_AGENTS.filter((a) => props.draft.team.memberIds.includes(a.id)),
);

const availableMembers = computed(() => {
  const q = memberSearch.value.trim().toLowerCase();
  return WORKSPACE_AGENTS.filter((a) => {
    if (props.draft.team.memberIds.includes(a.id)) return false;
    if (!q) return true;
    return a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q);
  });
});

const selectedTeams = computed(() =>
  WORKSPACE_TEAMS.filter((t) => props.draft.team.teamIds.includes(t.id)),
);

const availableTeams = computed(() => {
  const q = teamSearch.value.trim().toLowerCase();
  return WORKSPACE_TEAMS.filter((t) => {
    if (props.draft.team.teamIds.includes(t.id)) return false;
    if (!q) return true;
    return t.name.toLowerCase().includes(q);
  });
});

const selectedOwners = computed(() =>
  WORKSPACE_AGENTS.filter((a) => props.draft.team.ownerIds.includes(a.id)),
);

const availableOwners = computed(() => {
  const q = ownerSearch.value.trim().toLowerCase();
  return WORKSPACE_AGENTS.filter((a) => {
    if (props.draft.team.ownerIds.includes(a.id)) return false;
    if (!q) return true;
    return a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q);
  });
});

function addMember(id: number) {
  if (!props.draft.team.memberIds.includes(id)) {
    props.draft.team.memberIds.push(id);
  }
  memberSearch.value = '';
  memberDropdownOpen.value = false;
}

function removeMember(id: number) {
  props.draft.team.memberIds = props.draft.team.memberIds.filter((m) => m !== id);
}

function addTeam(teamId: number) {
  if (!props.draft.team.teamIds.includes(teamId)) {
    props.draft.team.teamIds.push(teamId);
  }
  teamSearch.value = '';
  teamDropdownOpen.value = false;
}

function removeTeam(teamId: number) {
  props.draft.team.teamIds = props.draft.team.teamIds.filter((t) => t !== teamId);
}

function addOwner(agentId: number) {
  if (!props.draft.team.ownerIds.includes(agentId)) {
    props.draft.team.ownerIds.push(agentId);
  }
  ownerSearch.value = '';
  ownerDropdownOpen.value = false;
}

function removeOwner(agentId: number) {
  if (props.draft.team.ownerIds.length <= 1) return;
  props.draft.team.ownerIds = props.draft.team.ownerIds.filter((o) => o !== agentId);
}

function onClickOutside(e: MouseEvent) {
  const target = e.target as Node;
  if (membersBoxRef.value && !membersBoxRef.value.contains(target)) {
    memberDropdownOpen.value = false;
  }
  if (teamsBoxRef.value && !teamsBoxRef.value.contains(target)) {
    teamDropdownOpen.value = false;
  }
  if (ownersBoxRef.value && !ownersBoxRef.value.contains(target)) {
    ownerDropdownOpen.value = false;
  }
}

onMounted(() => document.addEventListener('click', onClickOutside));
onUnmounted(() => document.removeEventListener('click', onClickOutside));
</script>
