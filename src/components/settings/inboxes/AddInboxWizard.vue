<template>
  <div class="space-y-6">
    <!-- Top Back Row & Header -->
    <div class="space-y-3 border-b border-border pb-4">
      <div>
        <button
          type="button"
          @click="emit('cancel')"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          Inboxes
        </button>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-lg font-semibold text-foreground tracking-tight">Add New Inbox</h1>
          <p class="text-xs text-muted-foreground mt-0.5">Connect a new customer channel in 3 quick steps.</p>
        </div>

        <!-- Stepper Indicator -->
        <div class="hidden sm:flex flex-wrap items-center gap-2 text-xs">
          <div
            v-for="s in STEPS"
            :key="s.num"
            class="flex items-center gap-1.5"
          >
            <span
              class="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors"
              :class="
                step === s.num
                  ? 'bg-primary text-primary-foreground'
                  : step > s.num
                    ? 'bg-primary/20 text-primary'
                    : 'bg-muted text-muted-foreground'
              "
            >
              <Check v-if="step > s.num" class="w-3.5 h-3.5" />
              <span v-else>{{ s.num }}</span>
            </span>
            <span
              class="font-semibold"
              :class="step === s.num ? 'text-foreground' : 'text-muted-foreground'"
            >
              {{ s.label }}
            </span>
            <ChevronRight v-if="s.num < 3" class="w-3.5 h-3.5 text-muted-foreground mx-0.5" />
          </div>
        </div>
      </div>
    </div>

    <!-- STEP 1: CHOOSE CHANNEL (ALL 11 CHANNELS) -->
    <section v-if="step === 1" class="space-y-5">
      <div>
        <h2 class="text-sm font-semibold text-foreground">Step 1: Choose Channel</h2>
        <p class="text-xs text-muted-foreground mt-0.5">
          Select the messaging, email, or voice platform you want to connect to RakanSales.
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          v-for="ch in CHANNEL_LIST"
          :key="ch.type"
          type="button"
          @click="selectChannel(ch.type)"
          class="p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-3 bg-card hover:border-primary/50 hover:shadow-xs"
          :class="selectedChannel === ch.type ? 'border-primary bg-primary/5' : 'border-border'"
        >
          <div class="flex items-start justify-between gap-2">
            <div
              class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              :class="[ch.badgeBg, ch.badgeText]"
            >
              <ChannelLogo :channel="ch.type" size-class="w-5 h-5" />
            </div>
            <span
              v-if="ch.isNew"
              class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/15 text-primary"
            >
              New
            </span>
          </div>
          <div>
            <div class="text-xs font-bold text-foreground">{{ ch.label }}</div>
            <p class="text-[11px] text-muted-foreground mt-1 leading-relaxed">{{ ch.description }}</p>
          </div>
        </button>
      </div>
    </section>

    <!-- STEP 2: CONNECT & CONFIGURE CHANNEL -->
    <section v-else-if="step === 2" class="bg-card border border-border rounded-2xl p-6 space-y-6 shadow-xs">
      <div class="flex items-center gap-3 border-b border-border pb-4">
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          :class="[channelMeta.badgeBg, channelMeta.badgeText]"
        >
          <ChannelLogo :channel="selectedChannel" size-class="w-5 h-5" />
        </div>
        <div>
          <h2 class="text-sm font-semibold text-foreground">Configure {{ channelMeta.label }} Inbox</h2>
          <p class="text-xs text-muted-foreground">{{ channelMeta.description }}</p>
        </div>
      </div>

      <!-- WEBSITE FORM -->
      <div v-if="selectedChannel === 'website'" class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Website Name</label>
          <input
            v-model="form.name"
            type="text"
            placeholder="e.g. Acme Live Chat"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Website Domain</label>
          <input
            v-model="form.websiteDomain"
            type="text"
            placeholder="e.g. acme.com"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Welcome Heading</label>
          <input
            v-model="form.welcomeHeading"
            type="text"
            placeholder="Hi there! 👋"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Widget Color</label>
          <div class="flex items-center gap-2">
            <button
              v-for="swatch in WIDGET_COLOR_PRESETS.slice(0, 6)"
              :key="swatch.value"
              type="button"
              :aria-label="swatch.name"
              @click="form.widgetColor = swatch.value"
              class="w-6 h-6 rounded-full border-2 cursor-pointer transition-transform"
              :class="form.widgetColor === swatch.value ? 'border-foreground scale-110' : 'border-transparent'"
              :style="{ backgroundColor: swatch.value }"
            />
            <input v-model="form.widgetColor" type="color" class="w-6 h-6 rounded cursor-pointer border-0 bg-transparent" />
          </div>
        </div>
        <div class="md:col-span-2 space-y-1.5">
          <div class="flex items-center justify-between">
            <label class="text-xs font-semibold text-foreground">Welcome Tagline</label>
            <span class="text-[11px] text-muted-foreground tabular-nums">{{ form.welcomeTagline.length }} / 255</span>
          </div>
          <textarea
            v-model="form.welcomeTagline"
            maxlength="255"
            rows="2"
            placeholder="Tell visitors what you can help them with..."
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground resize-none"
          />
        </div>
        <div class="md:col-span-2 flex items-center justify-between p-3.5 rounded-xl bg-muted/30 border border-border">
          <div>
            <div class="text-xs font-semibold text-foreground">Enable Channel Greeting</div>
            <p class="text-[11px] text-muted-foreground">Send an automated welcome message when a visitor opens chat.</p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="form.greetingEnabled"
            aria-label="Enable Channel Greeting"
            @click="form.greetingEnabled = !form.greetingEnabled"
            class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
            :class="form.greetingEnabled ? 'bg-primary' : 'bg-muted'"
          >
            <span
              class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
              :class="form.greetingEnabled ? 'translate-x-4' : 'translate-x-0'"
            />
          </button>
        </div>
      </div>

      <!-- WHATSAPP FORM (QR Code vs Meta Embedded Signup) -->
      <div v-else-if="selectedChannel === 'whatsapp'" class="space-y-5">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            @click="waProvider = 'qr'"
            class="p-4 rounded-xl border-2 text-left cursor-pointer transition-all space-y-1.5"
            :class="waProvider === 'qr' ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/40'"
          >
            <div class="text-xs font-bold text-foreground">Connect through QR Code</div>
            <p class="text-[11px] text-muted-foreground">Link your WhatsApp Business mobile app instantly by scanning a QR code.</p>
          </button>
          <button
            type="button"
            @click="waProvider = 'meta'"
            class="p-4 rounded-xl border-2 text-left cursor-pointer transition-all space-y-1.5"
            :class="waProvider === 'meta' ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/40'"
          >
            <div class="text-xs font-bold text-foreground">Connect through Meta</div>
            <p class="text-[11px] text-muted-foreground">Official WhatsApp Cloud API via Meta Embedded Signup.</p>
          </button>
        </div>

        <div class="max-w-md space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Inbox Name</label>
          <input
            v-model="form.name"
            type="text"
            placeholder="e.g. Sales WhatsApp MY"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          />
        </div>

        <!-- QR Code Simulation -->
        <div v-if="waProvider === 'qr'" class="p-5 rounded-xl border border-border bg-muted/20 flex flex-col sm:flex-row items-center gap-5">
          <div class="w-36 h-36 rounded-xl bg-card border border-border flex items-center justify-center relative overflow-hidden shrink-0">
            <img src="/rakansales_qr_code.png" alt="WhatsApp QR Code" class="w-32 h-32 object-contain" />
            <div
              v-if="waConnected"
              class="absolute inset-0 bg-card/95 flex flex-col items-center justify-center text-success gap-1"
            >
              <CheckCircle2 class="w-7 h-7" />
              <span class="text-[11px] font-bold">Linked!</span>
            </div>
          </div>
          <div class="space-y-2.5 text-xs">
            <div class="font-semibold text-foreground">Scan with WhatsApp → Linked Devices</div>
            <p class="text-[11px] text-muted-foreground">
              Click below to simulate scanning and linking your WhatsApp session for this prototype.
            </p>
            <button
              type="button"
              @click="simulateWhatsAppConnect"
              class="px-3.5 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
            >
              {{ waConnected ? '✓ Session Connected (+60 12-889 2040)' : 'Simulate QR Scan' }}
            </button>
          </div>
        </div>

        <!-- Meta Embedded Signup -->
        <div v-else class="p-5 rounded-xl border border-border bg-muted/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="text-xs font-semibold text-foreground">Meta Cloud API Embedded Signup</div>
            <p class="text-[11px] text-muted-foreground">Authorize your Meta Business Manager and select a verified WhatsApp phone number.</p>
          </div>
          <button
            type="button"
            @click="simulateWhatsAppConnect"
            class="px-4 py-2 rounded-lg bg-info text-info-foreground text-xs font-semibold cursor-pointer shrink-0"
          >
            {{ waConnected ? '✓ Meta Connected' : 'Continue with Meta' }}
          </button>
        </div>
      </div>

      <!-- EMAIL FORM (Google OAuth vs IMAP/SMTP) -->
      <div v-else-if="selectedChannel === 'email'" class="space-y-5">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            @click="form.emailProvider = 'google'"
            class="p-4 rounded-xl border-2 text-left cursor-pointer transition-all space-y-1.5"
            :class="form.emailProvider === 'google' ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/40'"
          >
            <div class="text-xs font-bold text-foreground">Google / Gmail OAuth</div>
            <p class="text-[11px] text-muted-foreground">One-click OAuth connection for Google Workspace &amp; Gmail accounts.</p>
          </button>
          <button
            type="button"
            @click="form.emailProvider = 'imap'"
            class="p-4 rounded-xl border-2 text-left cursor-pointer transition-all space-y-1.5"
            :class="form.emailProvider === 'imap' ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/40'"
          >
            <div class="text-xs font-bold text-foreground">IMAP / SMTP</div>
            <p class="text-[11px] text-muted-foreground">Connect any custom mail server with IMAP and SMTP credentials.</p>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-foreground">Inbox Name</label>
            <input
              v-model="form.name"
              type="text"
              placeholder="e.g. Billing Email"
              class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
            />
          </div>
          <div class="space-y-1.5">
            <label class="block text-xs font-semibold text-foreground">Email Address</label>
            <input
              v-model="form.emailAddress"
              type="email"
              placeholder="e.g. billing@rakansales.com"
              class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
            />
          </div>
          <template v-if="form.emailProvider === 'imap'">
            <div class="space-y-1.5">
              <label class="block text-xs font-semibold text-foreground">IMAP Host</label>
              <input
                v-model="form.imapHost"
                type="text"
                placeholder="imap.yourdomain.com"
                class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
              />
            </div>
            <div class="space-y-1.5">
              <label class="block text-xs font-semibold text-foreground">IMAP Port</label>
              <input
                v-model="form.imapPort"
                type="text"
                placeholder="993"
                class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
              />
            </div>
          </template>
        </div>
      </div>

      <!-- VOICE FORM (Twilio Voice) -->
      <div v-else-if="selectedChannel === 'voice'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Inbox Name</label>
          <input
            v-model="form.name"
            type="text"
            placeholder="e.g. SG Support Hotline"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Phone Number</label>
          <input
            v-model="form.phoneNumber"
            type="tel"
            placeholder="+60 3-2789 4410"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Twilio Account SID</label>
          <input
            v-model="twilioSid"
            type="text"
            placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Twilio Auth Token</label>
          <input
            v-model="twilioAuthToken"
            type="password"
            placeholder="••••••••••••••••"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Call Transcript Language</label>
          <select
            v-model="form.transcriptLanguage"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          >
            <option value="auto">Auto-detect (recommended)</option>
            <option value="en">English</option>
            <option value="ms">Bahasa Melayu</option>
            <option value="zh">Chinese (Mandarin)</option>
            <option value="ta">Tamil</option>
          </select>
        </div>
      </div>

      <!-- OTHER CHANNELS (Facebook, Instagram, TikTok, Telegram, Line, SMS, API) -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">Inbox Name</label>
          <input
            v-model="form.name"
            type="text"
            :placeholder="`e.g. Official ${channelMeta.label}`"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-foreground">
            {{ selectedChannel === 'api' ? 'Webhook Callback URL' : selectedChannel === 'sms' ? 'Sender Phone Number' : `${channelMeta.label} Handle / Bot Token` }}
          </label>
          <input
            v-model="form.subtitle"
            type="text"
            :placeholder="selectedChannel === 'api' ? 'https://api.yourapp.com/webhook' : selectedChannel === 'sms' ? '+60 12-555 8899' : '@rakansales_official'"
            class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground"
          />
        </div>
      </div>
    </section>

    <!-- STEP 3: ASSIGN TEAM & AI -->
    <section v-else-if="step === 3" class="bg-card border border-border rounded-2xl p-6 space-y-6 shadow-xs">
      <div class="border-b border-border pb-4">
        <h2 class="text-sm font-semibold text-foreground">Step 3: Assign Team &amp; AI</h2>
        <p class="text-xs text-muted-foreground mt-0.5">
          Choose which agents and teams should receive conversations from <strong class="text-foreground">{{ form.name }}</strong>.
        </p>
      </div>

      <!-- Agents -->
      <div class="space-y-2.5">
        <label class="block text-xs font-semibold text-foreground">Collaborators</label>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          <label
            v-for="agent in WORKSPACE_AGENTS"
            :key="agent.id"
            class="flex items-center justify-between gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors"
            :class="
              form.memberIds.includes(agent.id)
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:bg-muted/40'
            "
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <img
                v-if="agent.avatar"
                :src="agent.avatar"
                :alt="agent.name"
                class="w-7 h-7 rounded-full object-cover shrink-0"
              />
              <div class="min-w-0">
                <div class="text-xs font-semibold text-foreground truncate">{{ agent.name }}</div>
                <div class="text-[10px] text-muted-foreground truncate">{{ agent.role }}</div>
              </div>
            </div>
            <input
              v-model="form.memberIds"
              type="checkbox"
              :value="agent.id"
              class="w-4 h-4 rounded border-input text-primary focus:ring-ring cursor-pointer"
            />
          </label>
        </div>
      </div>

      <!-- Teams -->
      <div class="space-y-2">
        <label class="block text-xs font-semibold text-foreground">Teams (Optional)</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="team in WORKSPACE_TEAMS"
            :key="team.id"
            type="button"
            @click="toggleTeam(team.id)"
            class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors"
            :class="
              form.teamIds.includes(team.id)
                ? 'bg-primary/10 border-primary/40 text-primary'
                : 'bg-card border-border text-muted-foreground hover:bg-muted'
            "
          >
            {{ team.name }}
          </button>
        </div>
      </div>

      <!-- AI Auto-Assign Toggle -->
      <div class="flex items-start justify-between gap-4 p-4 rounded-xl bg-muted/30 border border-border">
        <div class="flex items-start gap-3">
          <div class="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Bot class="w-4 h-4" />
          </div>
          <div>
            <div class="text-xs font-semibold text-foreground">Auto-assign to AI Agent</div>
            <p class="text-[11px] text-muted-foreground mt-0.5">
              Let RakanSales AI answer common questions first and escalate complex conversations to your team.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="form.autoAssignToAiFirst"
          aria-label="Auto-assign to AI Agent"
          @click="form.autoAssignToAiFirst = !form.autoAssignToAiFirst"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
          :class="form.autoAssignToAiFirst ? 'bg-primary' : 'bg-muted'"
        >
          <span
            class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
            :class="form.autoAssignToAiFirst ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>
    </section>

    <!-- STEP 4: CREATED SUCCESS -->
    <section
      v-else-if="step === 4 && createdInbox"
      class="bg-card border border-border rounded-2xl p-10 text-center space-y-5 shadow-xs"
    >
      <div class="w-14 h-14 rounded-full bg-success/15 text-success flex items-center justify-center mx-auto">
        <CheckCircle2 class="w-8 h-8" />
      </div>
      <div class="space-y-1 max-w-md mx-auto">
        <h2 class="text-lg font-semibold text-foreground">Inbox Ready!</h2>
        <p class="text-xs text-muted-foreground">
          <strong class="text-foreground">{{ createdInbox.name }}</strong> ({{ channelMeta.label }}) has been connected and assigned to {{ createdInbox.team.memberIds.length }} collaborator(s).
        </p>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          @click="emit('done')"
          class="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
        >
          Back to Inboxes
        </button>
        <button
          type="button"
          @click="emit('configure-created', createdInbox.id)"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer shadow-xs"
        >
          Configure Inbox Settings
          <ArrowRight class="w-3.5 h-3.5" />
        </button>
      </div>
    </section>

    <!-- Wizard Footer Navigation -->
    <div v-if="step < 4" class="flex items-center justify-between pt-2">
      <button
        type="button"
        @click="step === 1 ? emit('cancel') : (step -= 1)"
        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
      >
        <ArrowLeft class="w-3.5 h-3.5" />
        {{ step === 1 ? 'Cancel' : 'Back' }}
      </button>

      <button
        v-if="step < 3"
        type="button"
        :disabled="!canProceed"
        @click="step += 1"
        class="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer shadow-xs disabled:opacity-50"
      >
        Continue
        <ArrowRight class="w-3.5 h-3.5" />
      </button>

      <button
        v-else
        type="button"
        @click="createInboxNow"
        class="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer shadow-xs"
      >
        <Check class="w-3.5 h-3.5" />
        Create Inbox
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronRight,
} from 'lucide-vue-next';
import { useInboxesStore, WORKSPACE_AGENTS, WORKSPACE_TEAMS } from '@/stores/inboxes';
import type { ChannelType, InboxItem } from '@/types/inboxes';
import { CHANNEL_LIST, getChannelMeta, WIDGET_COLOR_PRESETS } from './channelMeta';
import ChannelLogo from './ChannelLogo.vue';

const emit = defineEmits<{
  (e: 'cancel'): void;
  (e: 'done'): void;
  (e: 'configure-created', inboxId: string): void;
  (e: 'toast', title: string, message: string, type: 'success' | 'warning' | 'info'): void;
}>();

const store = useInboxesStore();

const STEPS = [
  { num: 1, label: 'Choose Channel' },
  { num: 2, label: 'Configure' },
  { num: 3, label: 'Assign Team' },
];

const step = ref(1);
const selectedChannel = ref<ChannelType>('website');
const waProvider = ref<'qr' | 'meta'>('qr');
const waConnected = ref(false);
const twilioSid = ref('AC_demo_twilio_sid_0000');
const twilioAuthToken = ref('demo_twilio_token_9481');
const createdInbox = ref<InboxItem | null>(null);

const form = reactive({
  name: 'Website Live Chat',
  subtitle: 'company.com',
  websiteDomain: 'company.com',
  widgetColor: '#23B750',
  welcomeHeading: 'Hi there! 👋',
  welcomeTagline: 'Ask us anything — our team typically replies in a few minutes.',
  greetingEnabled: true,
  emailProvider: 'google' as 'google' | 'imap',
  emailAddress: 'hello@company.com',
  imapHost: 'imap.gmail.com',
  imapPort: '993',
  phoneNumber: '+60 3-2789 4420',
  transcriptLanguage: 'auto',
  memberIds: [1, 2],
  teamIds: [1],
  autoAssignToAiFirst: true,
});

const channelMeta = computed(() => getChannelMeta(selectedChannel.value));

function selectChannel(type: ChannelType) {
  selectedChannel.value = type;
  const meta = getChannelMeta(type);
  form.name = `${meta.label} Inbox`;
  waConnected.value = false;
  if (type === 'website') {
    form.websiteDomain = 'company.com';
    form.subtitle = 'company.com';
  } else if (type === 'email') {
    form.emailAddress = 'support@company.com';
    form.subtitle = 'support@company.com';
  } else if (type === 'voice') {
    form.phoneNumber = '+60 3-2789 4420';
    form.subtitle = '+60 3-2789 4420';
  } else if (type === 'whatsapp') {
    form.subtitle = '+60 12-889 2040';
  } else if (type === 'api') {
    form.subtitle = 'https://api.yourapp.com/webhook';
  } else {
    form.subtitle = `@rakansales_${type}`;
  }
}

const canProceed = computed(() => {
  if (step.value === 1) return Boolean(selectedChannel.value);
  if (step.value === 2) return Boolean(form.name.trim());
  return true;
});

function simulateWhatsAppConnect() {
  waConnected.value = true;
  form.subtitle = '+60 12-889 2040';
  emit('toast', 'WhatsApp Linked', 'WhatsApp Business session verified.', 'success');
}

function toggleTeam(teamId: number) {
  const idx = form.teamIds.indexOf(teamId);
  if (idx === -1) form.teamIds.push(teamId);
  else form.teamIds.splice(idx, 1);
}

function createInboxNow() {
  const subtitle =
    selectedChannel.value === 'website'
      ? form.websiteDomain
      : selectedChannel.value === 'email'
        ? form.emailAddress
        : selectedChannel.value === 'voice'
          ? form.phoneNumber
          : form.subtitle;

  const inbox = store.addInbox({
    name: form.name,
    channel: selectedChannel.value,
    subtitle,
    websiteDomain: form.websiteDomain,
    widgetColor: form.widgetColor,
    welcomeHeading: form.welcomeHeading,
    welcomeTagline: form.welcomeTagline,
    greetingEnabled: form.greetingEnabled,
    emailProvider: form.emailProvider,
    emailAddress: form.emailAddress,
    imapHost: form.imapHost,
    imapPort: form.imapPort,
    phoneNumber: form.phoneNumber,
    transcriptLanguage: form.transcriptLanguage,
    memberIds: form.memberIds,
    teamIds: form.teamIds,
    autoAssignToAiFirst: form.autoAssignToAiFirst,
  });

  createdInbox.value = inbox;
  step.value = 4;
  emit('toast', 'Inbox Created', `"${inbox.name}" has been added to your workspace.`, 'success');
}
</script>
