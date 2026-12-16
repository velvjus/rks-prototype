<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <!-- Left Column: Configuration (~62%) -->
    <section class="lg:col-span-7 bg-card border border-border rounded-2xl p-6 space-y-6 shadow-xs">
      <div class="flex items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <h3 class="text-sm font-semibold text-foreground">Pre-Chat Form</h3>
          <p class="text-xs text-muted-foreground mt-0.5">
            Capture visitor details before a live chat conversation begins.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="draft.preChat.enabled"
          aria-label="Enable Pre-Chat Form"
          @click="draft.preChat.enabled = !draft.preChat.enabled"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
          :class="draft.preChat.enabled ? 'bg-primary' : 'bg-muted'"
        >
          <span
            class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
            :class="draft.preChat.enabled ? 'translate-x-4' : 'translate-x-0'"
          />
        </button>
      </div>

      <!-- Intro Message -->
      <div class="space-y-1.5">
        <label class="block text-xs font-semibold text-foreground">Greeting / Intro Message</label>
        <textarea
          v-model="draft.preChat.introMessage"
          rows="2"
          placeholder="Share your queries or comments so we can connect you with the right team."
          class="w-full px-3 py-2 text-xs bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>

      <!-- Fields Header + Filter + Add Custom Field -->
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-foreground">Form Fields</span>
            <div class="inline-flex rounded-lg bg-muted p-0.5 text-[11px]">
              <button
                type="button"
                @click="fieldFilter = 'all'"
                class="px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors"
                :class="fieldFilter === 'all' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
              >
                All ({{ draft.preChat.fields.length }})
              </button>
              <button
                type="button"
                @click="fieldFilter = 'enabled'"
                class="px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors"
                :class="fieldFilter === 'enabled' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
              >
                Enabled ({{ enabledFields.length }})
              </button>
            </div>
          </div>

          <button
            type="button"
            @click="showAddField = !showAddField"
            class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer transition-colors"
          >
            <Plus class="w-3.5 h-3.5 text-primary" />
            Add Custom Field
          </button>
        </div>

        <!-- Inline Add Custom Field Creator -->
        <div
          v-if="showAddField"
          class="p-4 rounded-xl bg-muted/40 border border-border space-y-3"
        >
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-[10px] font-semibold text-muted-foreground uppercase mb-1">Field Label</label>
              <input
                v-model="newField.label"
                type="text"
                placeholder="e.g. Order Number"
                class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground"
              />
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-muted-foreground uppercase mb-1">Type</label>
              <select
                v-model="newField.type"
                class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground"
              >
                <option value="text">Text</option>
                <option value="email">Email</option>
                <option value="phone">Phone</option>
                <option value="select">Dropdown</option>
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-semibold text-muted-foreground uppercase mb-1">Placeholder</label>
              <input
                v-model="newField.placeholder"
                type="text"
                placeholder="e.g. ORD-2026-001"
                class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground"
              />
            </div>
          </div>
          <div class="flex justify-end gap-2">
            <button
              type="button"
              @click="showAddField = false"
              class="px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:bg-muted cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              :disabled="!newField.label.trim()"
              @click="createCustomField"
              class="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              Add Field
            </button>
          </div>
        </div>

        <!-- Fields List -->
        <div class="space-y-2.5">
          <div
            v-for="field in visibleFields"
            :key="field.id"
            class="p-3.5 rounded-xl border border-border bg-card space-y-3 transition-colors"
            :class="{ 'opacity-65 bg-muted/20': !field.enabled }"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <!-- Reorder buttons -->
                <div class="flex flex-col">
                  <button
                    type="button"
                    aria-label="Move field up"
                    :disabled="indexOfField(field.id) === 0"
                    @click="moveField(field.id, -1)"
                    class="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronUp class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move field down"
                    :disabled="indexOfField(field.id) === draft.preChat.fields.length - 1"
                    @click="moveField(field.id, 1)"
                    class="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronDown class="w-3.5 h-3.5" />
                  </button>
                </div>

                <!-- Enable Switch -->
                <button
                  type="button"
                  role="switch"
                  :aria-checked="field.enabled"
                  :aria-label="`Enable ${field.label}`"
                  @click="field.enabled = !field.enabled"
                  class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
                  :class="field.enabled ? 'bg-primary' : 'bg-muted'"
                >
                  <span
                    class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
                    :class="field.enabled ? 'translate-x-4' : 'translate-x-0'"
                  />
                </button>

                <span class="text-xs font-semibold text-foreground">{{ field.label }}</span>
                <span class="px-2 py-0.5 rounded-md bg-muted text-muted-foreground text-[10px] font-semibold uppercase">
                  {{ field.type }}
                </span>
              </div>

              <div class="flex items-center gap-3">
                <label class="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground cursor-pointer select-none">
                  <input
                    v-model="field.required"
                    type="checkbox"
                    :disabled="!field.enabled"
                    class="w-3.5 h-3.5 rounded border-input text-primary focus:ring-ring cursor-pointer"
                  />
                  Required
                </label>
                <button
                  v-if="field.isCustom"
                  type="button"
                  :aria-label="`Delete custom field ${field.label}`"
                  @click="deleteCustomField(field.id)"
                  class="p-1 text-muted-foreground hover:text-destructive rounded cursor-pointer"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-6">
              <div>
                <label class="block text-[10px] font-medium text-muted-foreground mb-0.5">Label</label>
                <input
                  v-model="field.label"
                  type="text"
                  class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label class="block text-[10px] font-medium text-muted-foreground mb-0.5">Placeholder</label>
                <input
                  v-model="field.placeholder"
                  type="text"
                  class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Right Column: Sticky Live Form Preview (~38%) -->
    <aside class="lg:col-span-5 lg:sticky lg:top-6">
      <div class="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <!-- Widget Header using user brand color -->
        <div
          class="p-5 text-primary-foreground space-y-1"
          :style="{ backgroundColor: draft.widget.color }"
        >
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-full bg-card/20 flex items-center justify-center text-xs font-bold">
              {{ draft.name.charAt(0).toUpperCase() }}
            </div>
            <div>
              <div class="text-sm font-semibold">{{ draft.name }}</div>
              <div class="text-[11px] opacity-90">Live Pre-Chat Form Preview</div>
            </div>
          </div>
        </div>

        <div class="p-5 space-y-4">
          <div
            v-if="!draft.preChat.enabled"
            class="p-3 rounded-xl bg-warning/10 border border-warning/20 text-[11px] text-warning font-medium"
          >
            Pre-Chat Form is currently disabled. Visitors will go straight to chat.
          </div>

          <p class="text-xs text-muted-foreground leading-relaxed">
            {{ draft.preChat.introMessage || 'Share your details so we can connect you with the right team.' }}
          </p>

          <div v-if="enabledFields.length > 0" class="space-y-3">
            <div v-for="field in enabledFields" :key="field.id" class="space-y-1">
              <label class="block text-[11px] font-semibold text-foreground">
                {{ field.label }}
                <span v-if="field.required" class="text-destructive">*</span>
              </label>
              <select
                v-if="field.type === 'select'"
                class="w-full px-3 py-2 text-xs bg-muted/30 border border-input rounded-lg text-foreground"
              >
                <option value="">{{ field.placeholder || `Select ${field.label}` }}</option>
                <option v-for="opt in field.options || ['Option 1', 'Option 2']" :key="opt">
                  {{ opt }}
                </option>
              </select>
              <input
                v-else
                :type="field.type === 'phone' ? 'tel' : field.type"
                :placeholder="field.placeholder"
                class="w-full px-3 py-2 text-xs bg-muted/30 border border-input rounded-lg text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>
          <div v-else class="p-4 rounded-xl bg-muted/40 text-center text-xs text-muted-foreground">
            Enable at least one field on the left to preview the form.
          </div>

          <button
            type="button"
            class="w-full py-2.5 rounded-xl text-xs font-semibold text-primary-foreground shadow-xs cursor-default"
            :style="{ backgroundColor: draft.widget.color }"
          >
            Start Conversation
          </button>
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-vue-next';
import type { InboxItem, PreChatFieldType } from '@/types/inboxes';

const props = defineProps<{
  draft: InboxItem;
}>();

const fieldFilter = ref<'all' | 'enabled'>('all');
const showAddField = ref(false);
const newField = ref<{ label: string; type: PreChatFieldType; placeholder: string }>({
  label: '',
  type: 'text',
  placeholder: '',
});

const enabledFields = computed(() => props.draft.preChat.fields.filter((f) => f.enabled));
const visibleFields = computed(() =>
  fieldFilter.value === 'enabled' ? enabledFields.value : props.draft.preChat.fields,
);

function indexOfField(id: string): number {
  return props.draft.preChat.fields.findIndex((f) => f.id === id);
}

function moveField(id: string, delta: number) {
  const list = props.draft.preChat.fields;
  const idx = list.findIndex((f) => f.id === id);
  const next = idx + delta;
  if (idx === -1 || next < 0 || next >= list.length) return;
  const [item] = list.splice(idx, 1);
  list.splice(next, 0, item);
}

function createCustomField() {
  const label = newField.value.label.trim();
  if (!label) return;
  props.draft.preChat.fields.push({
    id: `fld-custom-${Date.now().toString(36)}`,
    key: label.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    label,
    placeholder: newField.value.placeholder.trim() || `Enter ${label.toLowerCase()}`,
    type: newField.value.type,
    enabled: true,
    required: false,
    options: newField.value.type === 'select' ? ['Option A', 'Option B', 'Option C'] : undefined,
    isCustom: true,
  });
  newField.value = { label: '', type: 'text', placeholder: '' };
  showAddField.value = false;
}

function deleteCustomField(id: string) {
  props.draft.preChat.fields = props.draft.preChat.fields.filter((f) => f.id !== id);
}
</script>
