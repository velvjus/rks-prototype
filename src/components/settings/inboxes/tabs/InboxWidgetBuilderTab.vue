<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <!-- Left Column: Customization Controls (~52%) -->
    <section class="lg:col-span-6 bg-card border border-border rounded-2xl p-6 space-y-5 shadow-xs">
      <div class="border-b border-border pb-4">
        <h3 class="text-sm font-semibold text-foreground">Widget Builder</h3>
        <p class="text-xs text-muted-foreground mt-0.5">
          Customize your live chat widget's branding, welcome text, and launcher style.
        </p>
      </div>

      <!-- Website Avatar -->
      <div class="flex items-center gap-4">
        <div
          class="w-12 h-12 rounded-2xl border border-border flex items-center justify-center overflow-hidden shrink-0 text-primary-foreground font-bold text-sm"
          :style="draft.widget.avatarUrl ? undefined : { backgroundColor: draft.widget.color }"
        >
          <img
            v-if="draft.widget.avatarUrl"
            :src="draft.widget.avatarUrl"
            :alt="draft.name"
            class="w-full h-full object-cover"
          />
          <span v-else>{{ draft.name.charAt(0).toUpperCase() }}</span>
        </div>
        <div class="space-y-1">
          <div class="text-xs font-semibold text-foreground">Website Avatar</div>
          <div class="flex items-center gap-2">
            <label
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium text-foreground cursor-pointer transition-colors"
            >
              <Upload class="w-3.5 h-3.5 text-muted-foreground" />
              Upload Logo
              <input type="file" accept="image/*" class="hidden" @change="handleAvatarUpload" />
            </label>
            <button
              v-if="draft.widget.avatarUrl"
              type="button"
              @click="draft.widget.avatarUrl = ''; draft.general.avatarUrl = ''"
              class="px-2 py-1.5 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10 cursor-pointer"
            >
              Remove
            </button>
          </div>
        </div>
      </div>

      <!-- Website Name -->
      <div class="space-y-1.5">
        <label class="block text-xs font-semibold text-foreground">Website Name</label>
        <input
          v-model="draft.name"
          type="text"
          class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <!-- Welcome Heading -->
      <div class="space-y-1.5">
        <label class="block text-xs font-semibold text-foreground">Welcome Heading</label>
        <input
          v-model="draft.widget.welcomeHeading"
          type="text"
          placeholder="Hi there! 👋"
          class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <!-- Welcome Tagline -->
      <div class="space-y-1.5">
        <div class="flex items-center justify-between">
          <label class="text-xs font-semibold text-foreground">Welcome Tagline</label>
          <span class="text-[11px] text-muted-foreground tabular-nums">
            {{ draft.widget.welcomeTagline.length }} / 255
          </span>
        </div>
        <textarea
          v-model="draft.widget.welcomeTagline"
          maxlength="255"
          rows="2"
          placeholder="We help teams close deals faster..."
          class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>

      <!-- Reply Time -->
      <div class="space-y-1.5">
        <label class="block text-xs font-semibold text-foreground">Reply Time</label>
        <select
          v-model="draft.widget.replyTime"
          class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="few_minutes">In a few minutes</option>
          <option value="few_hours">In a few hours</option>
          <option value="a_day">In a day</option>
        </select>
      </div>

      <!-- Widget Brand Color -->
      <div class="space-y-2">
        <label class="block text-xs font-semibold text-foreground">Widget Brand Color</label>
        <div class="flex flex-wrap items-center gap-2">
          <button
            v-for="swatch in WIDGET_COLOR_PRESETS"
            :key="swatch.value"
            type="button"
            :aria-label="`Select ${swatch.name}`"
            :title="swatch.name"
            @click="draft.widget.color = swatch.value"
            class="w-7 h-7 rounded-full border-2 cursor-pointer transition-transform flex items-center justify-center"
            :class="draft.widget.color.toLowerCase() === swatch.value.toLowerCase() ? 'border-foreground scale-110' : 'border-transparent hover:scale-105'"
            :style="{ backgroundColor: swatch.value }"
          >
            <Check
              v-if="draft.widget.color.toLowerCase() === swatch.value.toLowerCase()"
              class="w-3.5 h-3.5 text-primary-foreground"
            />
          </button>

          <label
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-input bg-card text-xs font-medium text-foreground cursor-pointer ml-1"
            title="Pick custom brand color"
          >
            <input
              v-model="draft.widget.color"
              type="color"
              class="w-4 h-4 rounded cursor-pointer border-0 bg-transparent p-0"
            />
            <span class="uppercase text-[11px] tabular-nums">{{ draft.widget.color }}</span>
          </label>
        </div>
      </div>

      <!-- Position & Bubble Style -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Bubble Position</label>
          <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-muted border border-border">
            <button
              type="button"
              @click="draft.widget.position = 'left'"
              class="py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              :class="draft.widget.position === 'left' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
            >
              Left
            </button>
            <button
              type="button"
              @click="draft.widget.position = 'right'"
              class="py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              :class="draft.widget.position === 'right' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
            >
              Right
            </button>
          </div>
        </div>

        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Bubble Style</label>
          <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-muted border border-border">
            <button
              type="button"
              @click="draft.widget.bubbleStyle = 'standard'"
              class="py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              :class="draft.widget.bubbleStyle === 'standard' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
            >
              Standard
            </button>
            <button
              type="button"
              @click="draft.widget.bubbleStyle = 'expanded'"
              class="py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              :class="draft.widget.bubbleStyle === 'expanded' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
            >
              Expanded
            </button>
          </div>
        </div>
      </div>

      <!-- Launcher Title (for Expanded Pill) -->
      <div v-if="draft.widget.bubbleStyle === 'expanded'" class="space-y-1.5">
        <label class="block text-xs font-semibold text-foreground">Launcher Title</label>
        <input
          v-model="draft.widget.launcherTitle"
          type="text"
          placeholder="Chat with us"
          class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
    </section>

    <!-- Right Column: Sticky Live Interactive Preview (~48%) -->
    <aside class="lg:col-span-6 lg:sticky lg:top-6 space-y-3">
      <div class="bg-card border border-border rounded-2xl overflow-hidden shadow-xs">
        <!-- Preview Mode Switcher -->
        <div class="px-4 py-3 border-b border-border bg-muted/40 flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold text-foreground">Live Widget Preview</span>
          <div class="inline-flex rounded-lg bg-muted p-0.5 text-[11px] border border-border">
            <button
              v-for="mode in PREVIEW_MODES"
              :key="mode.id"
              type="button"
              @click="previewMode = mode.id"
              class="px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors"
              :class="previewMode === mode.id ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
            >
              {{ mode.label }}
            </button>
          </div>
        </div>

        <!-- Home View & Chat View Canvas -->
        <div v-if="previewMode !== 'embed'" class="p-6 bg-muted/25 space-y-4">
          <div
            class="max-w-[330px] bg-card border border-border rounded-2xl overflow-hidden shadow-md transition-all"
            :class="draft.widget.position === 'left' ? 'mr-auto' : 'ml-auto'"
          >
            <!-- Home View -->
            <template v-if="previewMode === 'home'">
              <div
                class="p-5 text-primary-foreground space-y-3"
                :style="{ backgroundColor: draft.widget.color }"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-full bg-card/20 overflow-hidden flex items-center justify-center font-bold text-xs">
                      <img
                        v-if="draft.widget.avatarUrl"
                        :src="draft.widget.avatarUrl"
                        :alt="draft.name"
                        class="w-full h-full object-cover"
                      />
                      <span v-else>{{ draft.name.charAt(0).toUpperCase() }}</span>
                    </div>
                    <div>
                      <div class="text-xs font-bold">{{ draft.name }}</div>
                      <div class="text-[10px] opacity-90 flex items-center gap-1">
                        <span class="w-1.5 h-1.5 rounded-full bg-success inline-block" />
                        We are online
                      </div>
                    </div>
                  </div>
                </div>
                <div class="pt-1 space-y-1">
                  <div class="text-base font-bold leading-snug">
                    {{ draft.widget.welcomeHeading || 'Hi there! 👋' }}
                  </div>
                  <p class="text-[11px] opacity-90 leading-relaxed">
                    {{ draft.widget.welcomeTagline || 'Ask us anything — we are here to help.' }}
                  </p>
                </div>
              </div>

              <div class="p-4 space-y-3 bg-card">
                <div class="p-3.5 rounded-xl border border-border bg-muted/20 space-y-2.5">
                  <div class="text-xs font-semibold text-foreground">Start a conversation</div>
                  <div class="text-[11px] text-muted-foreground">{{ replyTimeText }}</div>
                  <button
                    type="button"
                    @click="previewMode = 'chat'"
                    class="w-full py-2 px-3 rounded-lg text-xs font-semibold text-primary-foreground flex items-center justify-center gap-1.5 cursor-pointer"
                    :style="{ backgroundColor: draft.widget.color }"
                  >
                    Start Conversation
                    <Send class="w-3.5 h-3.5" />
                  </button>
                </div>
                <div class="text-center text-[10px] text-muted-foreground pt-1">
                  Powered by <span class="font-semibold text-foreground">RakanSales</span>
                </div>
              </div>
            </template>

            <!-- Chat View -->
            <template v-else>
              <div
                class="px-4 py-3 text-primary-foreground flex items-center justify-between"
                :style="{ backgroundColor: draft.widget.color }"
              >
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Back to widget home"
                    @click="previewMode = 'home'"
                    class="p-1 rounded-md hover:bg-card/20 cursor-pointer"
                  >
                    <ArrowLeft class="w-3.5 h-3.5" />
                  </button>
                  <div>
                    <div class="text-xs font-bold">{{ draft.name }}</div>
                    <div class="text-[10px] opacity-90">{{ replyTimeText }}</div>
                  </div>
                </div>
                <button
                  v-if="draft.general.widgetEndConversation"
                  type="button"
                  class="text-[10px] font-semibold px-2 py-0.5 rounded bg-card/20 hover:bg-card/30 cursor-pointer"
                  @click="previewMode = 'home'"
                >
                  End Chat
                </button>
              </div>

              <div class="p-4 space-y-3 bg-muted/20 min-h-[210px]">
                <div class="flex items-start gap-2">
                  <div
                    class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-primary-foreground shrink-0"
                    :style="{ backgroundColor: draft.widget.color }"
                  >
                    S
                  </div>
                  <div class="p-2.5 rounded-xl rounded-tl-none bg-card border border-border text-[11px] text-foreground max-w-[80%]">
                    {{ draft.general.greetingMessage || 'Hi! How can we help you today?' }}
                  </div>
                </div>

                <div class="flex justify-end">
                  <div
                    class="p-2.5 rounded-xl rounded-tr-none text-primary-foreground text-[11px] max-w-[80%]"
                    :style="{ backgroundColor: draft.widget.color }"
                  >
                    Hi, I'd like to learn more about your WhatsApp + Web Chat plans.
                  </div>
                </div>

                <div class="flex items-start gap-2">
                  <div
                    class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-primary-foreground shrink-0"
                    :style="{ backgroundColor: draft.widget.color }"
                  >
                    S
                  </div>
                  <div class="p-2.5 rounded-xl rounded-tl-none bg-card border border-border text-[11px] text-foreground max-w-[80%]">
                    Happy to help! How many agents are on your team?
                  </div>
                </div>
              </div>

              <div class="px-3 py-2.5 border-t border-border bg-card flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Type your message..."
                  readonly
                  class="flex-1 text-xs bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
                />
                <Paperclip
                  v-if="draft.general.widgetFilePicker"
                  class="w-4 h-4 text-muted-foreground"
                />
                <Smile
                  v-if="draft.general.widgetEmojiPicker"
                  class="w-4 h-4 text-muted-foreground"
                />
                <Send class="w-4 h-4 text-primary" />
              </div>
            </template>
          </div>

          <!-- Floating Launcher Preview -->
          <div
            class="flex"
            :class="draft.widget.position === 'left' ? 'justify-start' : 'justify-end'"
          >
            <button
              type="button"
              @click="previewMode = previewMode === 'home' ? 'chat' : 'home'"
              class="inline-flex items-center gap-2 text-primary-foreground shadow-md cursor-pointer transition-transform hover:scale-105"
              :class="draft.widget.bubbleStyle === 'expanded' ? 'px-4 py-2.5 rounded-full text-xs font-semibold' : 'w-12 h-12 rounded-full justify-center'"
              :style="{ backgroundColor: draft.widget.color }"
            >
              <MessageCircle class="w-5 h-5" />
              <span v-if="draft.widget.bubbleStyle === 'expanded'">
                {{ draft.widget.launcherTitle || 'Chat with us' }}
              </span>
            </button>
          </div>
        </div>

        <!-- Embed Snippet Mode -->
        <div v-else class="p-5 space-y-3">
          <div class="flex items-center justify-between">
            <p class="text-xs text-muted-foreground">
              Synced live with <strong class="text-foreground">Install &amp; Security</strong>.
            </p>
            <button
              type="button"
              @click="copySnippet"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
            >
              <Check v-if="copied" class="w-3.5 h-3.5" />
              <Copy v-else class="w-3.5 h-3.5" />
              {{ copied ? 'Copied!' : 'Copy Code' }}
            </button>
          </div>
          <pre class="p-4 rounded-xl bg-muted/60 border border-border text-[11px] text-foreground overflow-x-auto leading-relaxed">{{ embedScript }}</pre>
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  ArrowLeft,
  Check,
  Copy,
  MessageCircle,
  Paperclip,
  Send,
  Smile,
  Upload,
} from 'lucide-vue-next';
import type { InboxItem } from '@/types/inboxes';
import {
  buildWebsiteEmbedScript,
  REPLY_TIME_LABELS,
  WIDGET_COLOR_PRESETS,
} from '../channelMeta';

const props = defineProps<{
  draft: InboxItem;
}>();

const PREVIEW_MODES: { id: 'home' | 'chat' | 'embed'; label: string }[] = [
  { id: 'home', label: 'Home View' },
  { id: 'chat', label: 'Chat View' },
  { id: 'embed', label: 'Embed Snippet' },
];

const previewMode = ref<'home' | 'chat' | 'embed'>('home');
const copied = ref(false);

const replyTimeText = computed(
  () => REPLY_TIME_LABELS[props.draft.widget.replyTime] || 'Typically replies in a few minutes',
);

const embedScript = computed(() => buildWebsiteEmbedScript(props.draft));

function handleAvatarUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      props.draft.widget.avatarUrl = reader.result;
      props.draft.general.avatarUrl = reader.result;
    }
  };
  reader.readAsDataURL(file);
  input.value = '';
}

function copySnippet() {
  navigator.clipboard?.writeText(embedScript.value).catch(() => {});
  copied.value = true;
  setTimeout(() => {
    copied.value = false;
  }, 2000);
}
</script>
