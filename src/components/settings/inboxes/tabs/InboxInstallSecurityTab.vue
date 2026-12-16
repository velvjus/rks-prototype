<template>
  <div class="space-y-6">
    <!-- WEBSITE CHANNEL: Embed Script + Allowed Domains + HMAC -->
    <template v-if="draft.channel === 'website'">
      <!-- Card 1: Website Embed Script -->
      <section class="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-xs">
        <div class="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <h3 class="text-sm font-semibold text-foreground">Website Embed Script</h3>
            <p class="text-xs text-muted-foreground mt-0.5">
              Paste this script right before the closing <code class="px-1 py-0.5 rounded bg-muted text-foreground">&lt;/body&gt;</code> tag on your website.
            </p>
          </div>
          <div class="flex items-center gap-2">
            <a
              href="https://codepen.io/pen/"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium text-foreground transition-colors"
            >
              <ExternalLink class="w-3.5 h-3.5 text-muted-foreground" />
              Open in CodePen
            </a>
            <button
              type="button"
              @click="copyValue('embed', embedScript)"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer transition-colors"
            >
              <Check v-if="copiedKey === 'embed'" class="w-3.5 h-3.5" />
              <Copy v-else class="w-3.5 h-3.5" />
              {{ copiedKey === 'embed' ? 'Copied!' : 'Copy Code' }}
            </button>
          </div>
        </div>

        <pre class="p-4 rounded-xl bg-muted/60 border border-border text-[11px] text-foreground overflow-x-auto leading-relaxed select-all">{{ embedScript }}</pre>
      </section>

      <!-- Card 2: Allowed Domains (Chip Input) -->
      <section class="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-xs">
        <div class="border-b border-border pb-4">
          <h3 class="text-sm font-semibold text-foreground">Allowed Domains</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Restrict which websites are allowed to load this chat widget. Supports wildcard subdomains like <code class="px-1 py-0.5 rounded bg-muted text-foreground">*.rakansales.com</code>.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border border-input bg-card focus-within:ring-2 focus-within:ring-ring">
          <span
            v-for="domain in draft.security.allowedDomains"
            :key="domain"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted border border-border text-xs font-medium text-foreground"
          >
            <Globe class="w-3 h-3 text-muted-foreground" />
            {{ domain }}
            <button
              type="button"
              :aria-label="`Remove domain ${domain}`"
              @click="removeDomain(domain)"
              class="text-muted-foreground hover:text-destructive cursor-pointer"
            >
              <X class="w-3 h-3" />
            </button>
          </span>

          <input
            v-model="domainInput"
            type="text"
            placeholder="Type a domain and press Enter (e.g. acme.com)..."
            @keydown.enter.prevent="addDomain"
            class="flex-1 min-w-[200px] text-xs bg-transparent outline-none text-foreground placeholder:text-muted-foreground px-1"
          />
          <button
            v-if="domainInput.trim()"
            type="button"
            @click="addDomain"
            class="px-2.5 py-1 rounded-lg bg-primary text-primary-foreground text-[11px] font-semibold cursor-pointer"
          >
            Add
          </button>
        </div>
      </section>

      <!-- Card 3: User Identity Validation (HMAC) -->
      <section class="bg-card border border-border rounded-2xl p-6 space-y-5 shadow-xs">
        <div class="border-b border-border pb-4">
          <h3 class="text-sm font-semibold text-foreground">User Identity Validation (HMAC)</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Sign logged-in visitor IDs on your server using SHA-256 HMAC to prevent spoofing.
          </p>
        </div>

        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">HMAC Secret Token</label>
          <div class="flex items-center gap-2">
            <input
              :type="showHmac ? 'text' : 'password'"
              :value="draft.security.hmacSecret"
              readonly
              class="flex-1 px-3 py-2 text-xs bg-muted/40 border border-border rounded-lg text-foreground"
            />
            <button
              type="button"
              :aria-label="showHmac ? 'Hide HMAC secret' : 'Reveal HMAC secret'"
              @click="showHmac = !showHmac"
              class="p-2 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <EyeOff v-if="showHmac" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
            <button
              type="button"
              @click="copyValue('hmac', draft.security.hmacSecret)"
              class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
            >
              <Check v-if="copiedKey === 'hmac'" class="w-3.5 h-3.5 text-success" />
              <Copy v-else class="w-3.5 h-3.5 text-muted-foreground" />
              {{ copiedKey === 'hmac' ? 'Copied' : 'Copy' }}
            </button>
          </div>
        </div>

        <div class="flex items-start justify-between gap-4 p-4 rounded-xl bg-muted/30 border border-border">
          <div>
            <div class="text-xs font-semibold text-foreground">Enforce User Identity Validation</div>
            <p class="text-[11px] text-muted-foreground mt-0.5">
              Reject unverified identity requests when enabled. Make sure your backend generates valid hashes before turning this on.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="draft.security.enforceHmac"
            aria-label="Enforce User Identity Validation"
            @click="draft.security.enforceHmac = !draft.security.enforceHmac"
            class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
            :class="draft.security.enforceHmac ? 'bg-primary' : 'bg-muted'"
          >
            <span
              class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
              :class="draft.security.enforceHmac ? 'translate-x-4' : 'translate-x-0'"
            />
          </button>
        </div>
      </section>
    </template>

    <!-- VOICE CHANNEL: Twilio Webhook URLs -->
    <template v-else-if="draft.channel === 'voice'">
      <section class="bg-card border border-border rounded-2xl p-6 space-y-5 shadow-xs">
        <div class="border-b border-border pb-4">
          <h3 class="text-sm font-semibold text-foreground">Twilio Voice Webhooks</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Configure these callback URLs in your Twilio Phone Number console to route inbound calls to RakanSales.
          </p>
        </div>

        <div class="space-y-4">
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-foreground">Twilio Voice URL (A call comes in)</label>
            <div class="flex items-center gap-2">
              <input
                type="text"
                :value="draft.security.twilioVoiceUrl || 'https://api.rakansales.com/twilio/voice/call/+60327894410'"
                readonly
                class="flex-1 px-3 py-2 text-xs bg-muted/40 border border-border rounded-lg text-foreground"
              />
              <button
                type="button"
                @click="copyValue('twilio-voice', draft.security.twilioVoiceUrl || '')"
                class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
              >
                <Check v-if="copiedKey === 'twilio-voice'" class="w-3.5 h-3.5 text-success" />
                <Copy v-else class="w-3.5 h-3.5 text-muted-foreground" />
                {{ copiedKey === 'twilio-voice' ? 'Copied' : 'Copy' }}
              </button>
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-foreground">Twilio Status Callback URL</label>
            <div class="flex items-center gap-2">
              <input
                type="text"
                :value="draft.security.twilioStatusUrl || 'https://api.rakansales.com/twilio/voice/status/+60327894410'"
                readonly
                class="flex-1 px-3 py-2 text-xs bg-muted/40 border border-border rounded-lg text-foreground"
              />
              <button
                type="button"
                @click="copyValue('twilio-status', draft.security.twilioStatusUrl || '')"
                class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
              >
                <Check v-if="copiedKey === 'twilio-status'" class="w-3.5 h-3.5 text-success" />
                <Copy v-else class="w-3.5 h-3.5 text-muted-foreground" />
                {{ copiedKey === 'twilio-status' ? 'Copied' : 'Copy' }}
              </button>
            </div>
          </div>
        </div>
      </section>
    </template>

    <!-- WHATSAPP / SOCIAL / SMS / API: Webhook & API Token -->
    <template v-else>
      <section class="bg-card border border-border rounded-2xl p-6 space-y-5 shadow-xs">
        <div class="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h3 class="text-sm font-semibold text-foreground">Webhook &amp; API Configuration</h3>
            <p class="text-xs text-muted-foreground mt-0.5">
              Use these credentials to verify incoming events and send messages via the RakanSales API.
            </p>
          </div>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/10 text-success text-[11px] font-semibold">
            <ShieldCheck class="w-3.5 h-3.5" />
            Verified
          </span>
        </div>

        <div class="space-y-4">
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-foreground">Callback Webhook URL</label>
            <div class="flex items-center gap-2">
              <input
                type="text"
                :value="draft.security.webhookUrl"
                readonly
                class="flex-1 px-3 py-2 text-xs bg-muted/40 border border-border rounded-lg text-foreground"
              />
              <button
                type="button"
                @click="copyValue('webhook', draft.security.webhookUrl)"
                class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
              >
                <Check v-if="copiedKey === 'webhook'" class="w-3.5 h-3.5 text-success" />
                <Copy v-else class="w-3.5 h-3.5 text-muted-foreground" />
                {{ copiedKey === 'webhook' ? 'Copied' : 'Copy' }}
              </button>
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-foreground">Channel API Token</label>
            <div class="flex items-center gap-2">
              <input
                :type="showHmac ? 'text' : 'password'"
                :value="draft.security.apiToken"
                readonly
                class="flex-1 px-3 py-2 text-xs bg-muted/40 border border-border rounded-lg text-foreground"
              />
              <button
                type="button"
                :aria-label="showHmac ? 'Hide API token' : 'Reveal API token'"
                @click="showHmac = !showHmac"
                class="p-2 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <EyeOff v-if="showHmac" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
              <button
                type="button"
                @click="copyValue('api-token', draft.security.apiToken)"
                class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
              >
                <Check v-if="copiedKey === 'api-token'" class="w-3.5 h-3.5 text-success" />
                <Copy v-else class="w-3.5 h-3.5 text-muted-foreground" />
                {{ copiedKey === 'api-token' ? 'Copied' : 'Copy' }}
              </button>
            </div>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  ShieldCheck,
  X,
} from 'lucide-vue-next';
import type { InboxItem } from '@/types/inboxes';
import { buildWebsiteEmbedScript } from '../channelMeta';

const props = defineProps<{
  draft: InboxItem;
}>();

const domainInput = ref('');
const showHmac = ref(false);
const copiedKey = ref<string | null>(null);

const embedScript = computed(() => buildWebsiteEmbedScript(props.draft));

function addDomain() {
  const clean = domainInput.value.trim().toLowerCase();
  if (!clean) return;
  if (!props.draft.security.allowedDomains.includes(clean)) {
    props.draft.security.allowedDomains.push(clean);
  }
  domainInput.value = '';
}

function removeDomain(domain: string) {
  props.draft.security.allowedDomains = props.draft.security.allowedDomains.filter(
    (d) => d !== domain,
  );
}

function copyValue(key: string, value: string) {
  navigator.clipboard?.writeText(value).catch(() => {});
  copiedKey.value = key;
  setTimeout(() => {
    if (copiedKey.value === key) copiedKey.value = null;
  }, 2000);
}
</script>
