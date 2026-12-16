<template>
  <div class="space-y-6">
    <!-- Card 1: Channel Identity -->
    <section class="bg-card border border-border rounded-2xl p-6 space-y-5 shadow-xs">
      <div class="flex items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <h3 class="text-sm font-semibold text-foreground">Channel Identity</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Basic profile details for this {{ channelMeta.label }} inbox.
          </p>
        </div>
        <span
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
          :class="[channelMeta.badgeBg, channelMeta.badgeText]"
        >
          <component :is="channelMeta.icon" class="w-3.5 h-3.5" />
          {{ channelMeta.label }}
        </span>
      </div>

      <!-- Avatar Uploader -->
      <div class="flex flex-col sm:flex-row sm:items-center gap-4">
        <div
          class="w-14 h-14 rounded-2xl border border-border flex items-center justify-center overflow-hidden shrink-0"
          :class="draft.general.avatarUrl ? 'bg-muted' : [channelMeta.badgeBg, channelMeta.badgeText]"
        >
          <img
            v-if="draft.general.avatarUrl"
            :src="draft.general.avatarUrl"
            :alt="draft.name"
            class="w-full h-full object-cover"
          />
          <component v-else :is="channelMeta.icon" class="w-6 h-6" />
        </div>
        <div class="space-y-1.5">
          <div class="text-xs font-semibold text-foreground">Channel Avatar</div>
          <div class="flex flex-wrap items-center gap-2">
            <label
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium text-foreground cursor-pointer transition-colors"
            >
              <Upload class="w-3.5 h-3.5 text-muted-foreground" />
              Upload Image
              <input
                type="file"
                accept="image/*"
                class="hidden"
                @change="handleAvatarUpload"
              />
            </label>
            <button
              v-if="draft.general.avatarUrl"
              type="button"
              @click="removeAvatar"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10 cursor-pointer transition-colors"
            >
              <Trash2 class="w-3.5 h-3.5" />
              Remove
            </button>
          </div>
          <p class="text-[11px] text-muted-foreground">PNG, JPG or SVG up to 2MB. Recommended 160×160px.</p>
        </div>
      </div>

      <!-- Name & Channel-specific Primary Field -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">
            {{ draft.channel === 'website' ? 'Website Name' : 'Inbox Name' }}
          </label>
          <input
            v-model="draft.name"
            type="text"
            placeholder="e.g. Rakansales Live Chat"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div v-if="draft.channel === 'website'" class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Website Domain</label>
          <input
            v-model="draft.general.websiteDomain"
            @input="draft.subtitle = draft.general.websiteDomain"
            type="text"
            placeholder="e.g. rakansales.com"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div v-else-if="draft.channel === 'voice'" class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Call Transcript Language</label>
          <select
            v-model="draft.voiceCall.transcriptLanguage"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="auto">Auto-detect (recommended)</option>
            <option value="en">English</option>
            <option value="ms">Bahasa Melayu</option>
            <option value="zh">Chinese (Mandarin)</option>
            <option value="ta">Tamil</option>
            <option value="id">Indonesian</option>
          </select>
        </div>

        <div v-else class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Connected Identifier</label>
          <input
            v-model="draft.subtitle"
            type="text"
            class="w-full px-3 py-2 text-xs bg-muted/40 border border-border rounded-lg text-muted-foreground focus:outline-none"
            readonly
          />
        </div>
      </div>

      <!-- Website Appearance Summary Strip (eliminates duplication with Widget Builder) -->
      <div
        v-if="draft.channel === 'website'"
        class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-muted/40 border border-border"
      >
        <div class="flex items-center gap-3 min-w-0">
          <span
            class="w-8 h-8 rounded-lg border border-border shrink-0 shadow-xs"
            :style="{ backgroundColor: draft.widget.color }"
          />
          <div class="min-w-0">
            <div class="text-xs font-semibold text-foreground flex items-center gap-2">
              Widget Appearance
              <span class="text-[10px] font-medium text-muted-foreground bg-card border border-border px-2 py-0.5 rounded-full">
                {{ replyTimeLabel }}
              </span>
            </div>
            <p class="text-[11px] text-muted-foreground truncate mt-0.5">
              {{ draft.widget.welcomeHeading || 'No welcome heading' }} — {{ draft.widget.welcomeTagline || 'No tagline set' }}
            </p>
          </div>
        </div>
        <button
          type="button"
          @click="emit('navigate-tab', 'widget')"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border hover:border-primary/50 hover:text-primary text-xs font-semibold text-foreground shrink-0 cursor-pointer transition-colors"
        >
          Customize in Widget Builder
          <ArrowRight class="w-3.5 h-3.5" />
        </button>
      </div>
    </section>

    <!-- Card 2: Greeting & Conversation Behavior -->
    <section class="bg-card border border-border rounded-2xl p-6 space-y-5 shadow-xs">
      <div class="border-b border-border pb-4">
        <h3 class="text-sm font-semibold text-foreground">Greeting &amp; Conversation Behavior</h3>
        <p class="text-xs text-muted-foreground mt-0.5">
          Control how new conversations start and what controls are available to customers.
        </p>
      </div>

      <!-- Enable Channel Greeting -->
      <div class="space-y-3">
        <div class="flex items-start justify-between gap-4">
          <div>
            <div class="text-xs font-semibold text-foreground">Enable channel greeting</div>
            <p class="text-[11px] text-muted-foreground mt-0.5">
              {{
                draft.channel === 'voice'
                  ? 'Play or log a greeting when an inbound call connects.'
                  : 'Automatically send a welcome message when a customer starts a new conversation.'
              }}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="draft.general.greetingEnabled"
            aria-label="Enable channel greeting"
            @click="draft.general.greetingEnabled = !draft.general.greetingEnabled"
            class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
            :class="draft.general.greetingEnabled ? 'bg-primary' : 'bg-muted'"
          >
            <span
              class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
              :class="draft.general.greetingEnabled ? 'translate-x-4' : 'translate-x-0'"
            />
          </button>
        </div>

        <div v-if="draft.general.greetingEnabled" class="pl-0 sm:pl-1">
          <label class="block text-[11px] font-semibold text-muted-foreground mb-1">
            {{ draft.channel === 'voice' ? 'Call Greeting Script' : 'Greeting Message' }}
          </label>
          <textarea
            v-model="draft.general.greetingMessage"
            rows="3"
            :placeholder="
              draft.channel === 'voice'
                ? 'e.g. Thank you for calling RakanSales Malaysia...'
                : 'e.g. Hi there! How can we help you today?'
            "
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>
      </div>

      <!-- Website-specific conversation toggles -->
      <div v-if="draft.channel === 'website'" class="divide-y divide-border border-t border-border pt-2">
        <div class="py-3.5 flex items-start justify-between gap-4">
          <div>
            <div class="text-xs font-semibold text-foreground">Enable email collect box</div>
            <p class="text-[11px] text-muted-foreground mt-0.5">
              Prompt visitors to leave their email address if they haven't been identified yet.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="draft.general.emailCollectBox"
            aria-label="Enable email collect box"
            @click="draft.general.emailCollectBox = !draft.general.emailCollectBox"
            class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
            :class="draft.general.emailCollectBox ? 'bg-primary' : 'bg-muted'"
          >
            <span
              class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
              :class="draft.general.emailCollectBox ? 'translate-x-4' : 'translate-x-0'"
            />
          </button>
        </div>

        <div class="py-3.5 flex items-start justify-between gap-4">
          <div>
            <div class="text-xs font-semibold text-foreground">Allow messages after conversation resolved</div>
            <p class="text-[11px] text-muted-foreground mt-0.5">
              Let customers reply in the same thread to reopen a resolved conversation.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="draft.general.allowMessagesAfterResolved"
            aria-label="Allow messages after conversation resolved"
            @click="draft.general.allowMessagesAfterResolved = !draft.general.allowMessagesAfterResolved"
            class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
            :class="draft.general.allowMessagesAfterResolved ? 'bg-primary' : 'bg-muted'"
          >
            <span
              class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
              :class="draft.general.allowMessagesAfterResolved ? 'translate-x-4' : 'translate-x-0'"
            />
          </button>
        </div>

        <div class="py-3.5 flex items-start justify-between gap-4">
          <div>
            <div class="text-xs font-semibold text-foreground">Enable conversation continuity via email</div>
            <p class="text-[11px] text-muted-foreground mt-0.5">
              Send agent replies to the visitor's email if they leave the website before reading them.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="draft.general.continuityViaEmail"
            aria-label="Enable conversation continuity via email"
            @click="draft.general.continuityViaEmail = !draft.general.continuityViaEmail"
            class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
            :class="draft.general.continuityViaEmail ? 'bg-primary' : 'bg-muted'"
          >
            <span
              class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
              :class="draft.general.continuityViaEmail ? 'translate-x-4' : 'translate-x-0'"
            />
          </button>
        </div>
      </div>

      <!-- Help Center Selector (Website & Email) -->
      <div
        v-if="draft.channel === 'website' || draft.channel === 'email'"
        class="border-t border-border pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-end"
      >
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Linked Help Center</label>
          <p class="text-[11px] text-muted-foreground">
            Surface self-service articles inside the widget or email replies.
          </p>
          <select
            v-model="draft.general.helpCenter"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="none">None</option>
            <option value="rakansales_wiki">RakanSales Wiki</option>
            <option value="customer_support_portal">Customer Support Portal</option>
          </select>
        </div>
      </div>

      <!-- Widget Capabilities (Website only) -->
      <div v-if="draft.channel === 'website'" class="border-t border-border pt-5 space-y-3">
        <div>
          <div class="text-xs font-semibold text-foreground">Widget Capabilities</div>
          <p class="text-[11px] text-muted-foreground mt-0.5">
            Changes sync automatically with your Widget Builder live preview.
          </p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label
            v-for="cap in widgetCapabilities"
            :key="cap.key"
            class="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 cursor-pointer transition-colors"
          >
            <div class="min-w-0">
              <div class="text-xs font-semibold text-foreground">{{ cap.label }}</div>
              <div class="text-[11px] text-muted-foreground mt-0.5">{{ cap.desc }}</div>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="draft.general[cap.key]"
              :aria-label="cap.label"
              @click.prevent="draft.general[cap.key] = !draft.general[cap.key]"
              class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors mt-0.5"
              :class="draft.general[cap.key] ? 'bg-primary' : 'bg-muted'"
            >
              <span
                class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
                :class="draft.general[cap.key] ? 'translate-x-4' : 'translate-x-0'"
              />
            </button>
          </label>
        </div>
      </div>
    </section>

    <!-- Card 3: Email Sender Name (Website & Email) -->
    <section
      v-if="draft.channel === 'website' || draft.channel === 'email'"
      class="bg-card border border-border rounded-2xl p-6 space-y-5 shadow-xs"
    >
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
        <div>
          <h3 class="text-sm font-semibold text-foreground">Email Sender Name</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Choose how the sender name appears in outbound emails and transcript notifications.
          </p>
        </div>
        <button
          type="button"
          @click="editingBusinessName = !editingBusinessName"
          class="text-xs font-semibold text-primary hover:underline cursor-pointer self-start sm:self-auto"
        >
          {{ editingBusinessName ? 'Done editing' : 'Configure business name' }}
        </button>
      </div>

      <div v-if="editingBusinessName" class="max-w-sm space-y-1.5">
        <label class="block text-xs font-semibold text-foreground">Business Name</label>
        <input
          v-model="draft.general.businessName"
          type="text"
          placeholder="e.g. RakanSales"
          class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          @click="draft.general.senderNameStyle = 'friendly'"
          class="p-4 rounded-xl border-2 text-left transition-all cursor-pointer space-y-2.5"
          :class="
            draft.general.senderNameStyle === 'friendly'
              ? 'border-primary bg-primary/5'
              : 'border-border bg-card hover:border-primary/40'
          "
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-foreground">Friendly</span>
            <span
              class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
              :class="draft.general.senderNameStyle === 'friendly' ? 'border-primary' : 'border-muted-foreground/40'"
            >
              <span
                v-if="draft.general.senderNameStyle === 'friendly'"
                class="w-2 h-2 rounded-full bg-primary"
              />
            </span>
          </div>
          <p class="text-[11px] text-muted-foreground">Includes the replying agent's first name.</p>
          <div class="p-2.5 rounded-lg bg-muted/60 border border-border text-[11px] font-medium text-foreground truncate">
            <span class="font-semibold">Sarah from {{ draft.general.businessName || 'RakanSales' }}</span>
            <span class="text-muted-foreground ml-1">&lt;support@yourbusiness.com&gt;</span>
          </div>
        </button>

        <button
          type="button"
          @click="draft.general.senderNameStyle = 'professional'"
          class="p-4 rounded-xl border-2 text-left transition-all cursor-pointer space-y-2.5"
          :class="
            draft.general.senderNameStyle === 'professional'
              ? 'border-primary bg-primary/5'
              : 'border-border bg-card hover:border-primary/40'
          "
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-foreground">Professional</span>
            <span
              class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
              :class="draft.general.senderNameStyle === 'professional' ? 'border-primary' : 'border-muted-foreground/40'"
            >
              <span
                v-if="draft.general.senderNameStyle === 'professional'"
                class="w-2 h-2 rounded-full bg-primary"
              />
            </span>
          </div>
          <p class="text-[11px] text-muted-foreground">Uses your business name only for a unified brand voice.</p>
          <div class="p-2.5 rounded-lg bg-muted/60 border border-border text-[11px] font-medium text-foreground truncate">
            <span class="font-semibold">{{ draft.general.businessName || 'RakanSales' }}</span>
            <span class="text-muted-foreground ml-1">&lt;support@yourbusiness.com&gt;</span>
          </div>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { ArrowRight, Trash2, Upload } from 'lucide-vue-next';
import type { InboxDetailTabId, InboxItem } from '@/types/inboxes';
import { getChannelMeta, REPLY_TIME_LABELS } from '../channelMeta';

const props = defineProps<{
  draft: InboxItem;
}>();

const emit = defineEmits<{
  (e: 'navigate-tab', tabId: InboxDetailTabId): void;
}>();

const editingBusinessName = ref(false);
const channelMeta = computed(() => getChannelMeta(props.draft.channel));
const replyTimeLabel = computed(
  () => REPLY_TIME_LABELS[props.draft.widget.replyTime] || 'Typically replies in a few minutes',
);

const widgetCapabilities = [
  {
    key: 'widgetFilePicker' as const,
    label: 'Display file picker on widget',
    desc: 'Allow visitors to attach screenshots and documents.',
  },
  {
    key: 'widgetEmojiPicker' as const,
    label: 'Display emoji picker on widget',
    desc: 'Show an emoji selector in the visitor composer.',
  },
  {
    key: 'widgetEndConversation' as const,
    label: 'Allow users to end conversation',
    desc: 'Let visitors close the chat session directly.',
  },
  {
    key: 'useInboxIdentityForBot' as const,
    label: 'Use inbox name and avatar for the bot',
    desc: 'Display this inbox profile when automated replies fire.',
  },
];

function handleAvatarUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      props.draft.general.avatarUrl = reader.result;
      if (props.draft.channel === 'website') {
        props.draft.widget.avatarUrl = reader.result;
      }
    }
  };
  reader.readAsDataURL(file);
  input.value = '';
}

function removeAvatar() {
  props.draft.general.avatarUrl = '';
  if (props.draft.channel === 'website') {
    props.draft.widget.avatarUrl = '';
  }
}
</script>
