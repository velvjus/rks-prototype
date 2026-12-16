<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  Briefcase,
  Building2,
  Calendar,
  Check,
  Copy,
  Hash,
  Link2,
  ListChecks,
  ListFilter,
  Lock,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  ToggleLeft,
  Trash2,
  Type,
  Users,
  X,
} from 'lucide-vue-next';
import {
  ATTRIBUTE_ENTITIES,
  ATTRIBUTE_TYPES,
  useWorkspaceSettingsStore,
  type AttributeEntity,
  type AttributeType,
  type CustomAttributeItem,
} from '@/stores/workspaceSettings';

const emit = defineEmits<{
  (e: 'toast', title: string, message: string, type?: 'success' | 'warning' | 'info'): void;
}>();

const store = useWorkspaceSettingsStore();

// ─────────────────────── Filters & Pagination ───────────────────────

const activeEntity = ref<AttributeEntity>('contact');
const searchQuery = ref('');
const typeFilter = ref<AttributeType | 'all'>('all');
const currentPage = ref(1);
const PAGE_SIZE = 10;

const entityIcons: Record<AttributeEntity, typeof MessageSquare> = {
  conversation: MessageSquare,
  contact: Users,
  company: Building2,
  deal: Briefcase,
};

const typeIcons: Record<AttributeType, typeof Type> = {
  text: Type,
  number: Hash,
  link: Link2,
  date: Calendar,
  list: ListFilter,
  checkbox: ToggleLeft,
  multi_select: ListChecks,
};

function getEntityCount(entity: AttributeEntity): number {
  return store.customAttributes.filter((a) => a.entity === entity).length;
}

function getTypeLabel(type: AttributeType): string {
  return ATTRIBUTE_TYPES.find((t) => t.id === type)?.label ?? type;
}

const activeEntityMeta = computed(
  () => ATTRIBUTE_ENTITIES.find((e) => e.id === activeEntity.value) ?? ATTRIBUTE_ENTITIES[0]
);

const filteredAttributes = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return store.customAttributes.filter((attr) => {
    if (attr.entity !== activeEntity.value) return false;
    if (typeFilter.value !== 'all' && attr.type !== typeFilter.value) return false;
    if (!q) return true;
    return (
      attr.displayName.toLowerCase().includes(q) ||
      attr.key.toLowerCase().includes(q) ||
      attr.description.toLowerCase().includes(q)
    );
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredAttributes.value.length / PAGE_SIZE)));

const paginatedAttributes = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return filteredAttributes.value.slice(start, start + PAGE_SIZE);
});

watch([activeEntity, searchQuery, typeFilter], () => {
  currentPage.value = 1;
});

watch(totalPages, (tp) => {
  if (currentPage.value > tp) currentPage.value = tp;
});

function copyKey(key: string) {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    navigator.clipboard.writeText(key).catch(() => {});
  }
  emit('toast', 'Key Copied', `"${key}" copied to clipboard.`, 'info');
}

// ─────────────────────── Add / Edit Modal ───────────────────────

const modalOpen = ref(false);
const editingId = ref<string | null>(null);
const keyManuallyEdited = ref(false);
const listValueDraft = ref('');
const regexTestSample = ref('');
const previewToggleOn = ref(true);

const form = ref<{
  entity: AttributeEntity;
  displayName: string;
  key: string;
  description: string;
  type: AttributeType;
  regexEnabled: boolean;
  regexPattern: string;
  regexCue: string;
  listValues: string[];
}>({
  entity: 'contact',
  displayName: '',
  key: '',
  description: '',
  type: 'text',
  regexEnabled: false,
  regexPattern: '',
  regexCue: '',
  listValues: [],
});

function slugifyKey(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
}

function handleDisplayNameInput() {
  if (!editingId.value && !keyManuallyEdited.value) {
    form.value.key = slugifyKey(form.value.displayName);
  }
}

function handleKeyInput() {
  keyManuallyEdited.value = true;
}

const keyError = computed(() => {
  const k = form.value.key.trim();
  if (!k) return '';
  if (!/^[a-zA-Z0-9_]+$/.test(k)) {
    return 'Use only letters, numbers, and underscores (no spaces).';
  }
  const dup = store.customAttributes.find(
    (a) =>
      a.entity === form.value.entity &&
      a.key.toLowerCase() === k.toLowerCase() &&
      a.id !== editingId.value
  );
  return dup ? `Key "${k}" already exists on ${form.value.entity}.` : '';
});

const regexCompilation = computed<{ valid: boolean; regex: RegExp | null; error: string }>(() => {
  const pattern = form.value.regexPattern.trim();
  if (!form.value.regexEnabled || !pattern) {
    return { valid: true, regex: null, error: '' };
  }
  try {
    return { valid: true, regex: new RegExp(pattern), error: '' };
  } catch (err) {
    return {
      valid: false,
      regex: null,
      error: err instanceof Error ? err.message : 'Invalid regular expression',
    };
  }
});

const regexTestOutcome = computed<'idle' | 'match' | 'mismatch' | 'invalid'>(() => {
  if (!form.value.regexEnabled || !form.value.regexPattern.trim()) return 'idle';
  if (!regexCompilation.value.valid || !regexCompilation.value.regex) return 'invalid';
  if (!regexTestSample.value) return 'idle';
  return regexCompilation.value.regex.test(regexTestSample.value) ? 'match' : 'mismatch';
});

const listValueDuplicate = computed(() => {
  const val = listValueDraft.value.trim().toLowerCase();
  if (!val) return false;
  return form.value.listValues.some((v) => v.toLowerCase() === val);
});

const requiresListValues = computed(
  () => form.value.type === 'list' || form.value.type === 'multi_select'
);

const canSubmit = computed(() => {
  if (!form.value.displayName.trim()) return false;
  if (!form.value.key.trim() || Boolean(keyError.value)) return false;
  if (!form.value.description.trim()) return false;
  if (form.value.type === 'text' && form.value.regexEnabled && !regexCompilation.value.valid) {
    return false;
  }
  if (requiresListValues.value && form.value.listValues.length === 0) return false;
  return true;
});

function openAddModal() {
  editingId.value = null;
  keyManuallyEdited.value = false;
  listValueDraft.value = '';
  regexTestSample.value = '';
  previewToggleOn.value = true;
  form.value = {
    entity: activeEntity.value,
    displayName: '',
    key: '',
    description: '',
    type: 'text',
    regexEnabled: false,
    regexPattern: '',
    regexCue: '',
    listValues: [],
  };
  modalOpen.value = true;
}

function openEditModal(attr: CustomAttributeItem) {
  editingId.value = attr.id;
  keyManuallyEdited.value = true;
  listValueDraft.value = '';
  regexTestSample.value = '';
  previewToggleOn.value = true;
  form.value = {
    entity: attr.entity,
    displayName: attr.displayName,
    key: attr.key,
    description: attr.description,
    type: attr.type,
    regexEnabled: Boolean(attr.regexEnabled),
    regexPattern: attr.regexPattern || '',
    regexCue: attr.regexCue || '',
    listValues: [...(attr.listValues || [])],
  };
  modalOpen.value = true;
}

function addListValueChip() {
  const val = listValueDraft.value.trim();
  if (!val) return;
  if (form.value.listValues.some((v) => v.toLowerCase() === val.toLowerCase())) {
    return;
  }
  form.value.listValues.push(val);
  listValueDraft.value = '';
}

function removeListValueChip(idx: number) {
  form.value.listValues.splice(idx, 1);
}

function submitModal() {
  if (!canSubmit.value) return;
  if (editingId.value) {
    store.updateAttribute(editingId.value, {
      displayName: form.value.displayName,
      key: form.value.key,
      description: form.value.description,
      regexEnabled: form.value.regexEnabled,
      regexPattern: form.value.regexPattern,
      regexCue: form.value.regexCue,
      listValues: form.value.listValues,
    });
    emit('toast', 'Attribute Updated', `"${form.value.displayName.trim()}" saved.`, 'success');
  } else {
    store.addAttribute({
      entity: form.value.entity,
      displayName: form.value.displayName,
      key: form.value.key,
      description: form.value.description,
      type: form.value.type,
      regexEnabled: form.value.regexEnabled,
      regexPattern: form.value.regexPattern,
      regexCue: form.value.regexCue,
      listValues: form.value.listValues,
    });
    activeEntity.value = form.value.entity;
    emit('toast', 'Attribute Created', `"${form.value.displayName.trim()}" added.`, 'success');
  }
  modalOpen.value = false;
}

// ─────────────────────── Delete Confirm ───────────────────────

const deleteTarget = ref<CustomAttributeItem | null>(null);

function requestDelete(attr: CustomAttributeItem) {
  if (attr.isDefault) return;
  deleteTarget.value = attr;
}

function confirmDelete() {
  if (!deleteTarget.value) return;
  const name = deleteTarget.value.displayName;
  const ok = store.deleteAttribute(deleteTarget.value.id);
  deleteTarget.value = null;
  if (ok) {
    emit('toast', 'Attribute Deleted', `"${name}" was removed.`, 'warning');
  }
}

// ─────────────────────── Escape Key ───────────────────────

function handleKeydown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return;
  if (deleteTarget.value) {
    deleteTarget.value = null;
  } else if (modalOpen.value) {
    modalOpen.value = false;
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="border-b border-border pb-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-xl font-semibold text-foreground tracking-tight">Custom Attributes</h1>
          <p class="text-xs text-muted-foreground mt-1">
            Track extra fields on conversations, contacts, companies, and deals.
          </p>
        </div>
        <button
          type="button"
          @click="openAddModal"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer shadow-xs transition-colors shrink-0"
        >
          <Plus class="w-3.5 h-3.5" />
          Add Custom Attribute
        </button>
      </div>
    </div>

    <!-- Entity Tabs + Search / Type Filter -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="Attribute target entity"
        class="inline-flex flex-wrap items-center gap-1 p-1 bg-muted/80 border border-border/60 rounded-xl w-fit"
      >
        <button
          v-for="ent in ATTRIBUTE_ENTITIES"
          :key="ent.id"
          role="tab"
          type="button"
          :aria-selected="activeEntity === ent.id"
          @click="activeEntity = ent.id"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer"
          :class="
            activeEntity === ent.id
              ? 'bg-card text-primary font-semibold shadow-xs'
              : 'text-muted-foreground hover:text-foreground font-medium'
          "
        >
          <component :is="entityIcons[ent.id]" class="w-3.5 h-3.5 shrink-0" />
          <span>{{ ent.label }}</span>
          <span
            class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums leading-none"
            :class="
              activeEntity === ent.id
                ? 'bg-primary/10 text-primary'
                : 'bg-background/80 text-muted-foreground'
            "
          >
            {{ getEntityCount(ent.id) }}
          </span>
        </button>
      </div>

      <div class="flex items-center gap-2 w-full md:w-auto">
        <div class="relative flex-1 md:w-60">
          <Search class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search attributes..."
            class="w-full pl-8 pr-7 py-2 bg-card border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Clear search"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <select
          v-model="typeFilter"
          aria-label="Filter by type"
          class="px-3 py-2 bg-card border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
        >
          <option value="all">All types</option>
          <option v-for="t in ATTRIBUTE_TYPES" :key="t.id" :value="t.id">
            {{ t.label }}
          </option>
        </select>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-card border border-border rounded-xl overflow-hidden">
      <div v-if="paginatedAttributes.length > 0" class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-border bg-muted/40 text-[11px] font-semibold text-muted-foreground">
              <th class="py-3 px-4">Attribute</th>
              <th class="py-3 px-4">Key</th>
              <th class="py-3 px-4">Type</th>
              <th class="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr
              v-for="attr in paginatedAttributes"
              :key="attr.id"
              @click="openEditModal(attr)"
              class="hover:bg-muted/35 transition-colors cursor-pointer group"
            >
              <td class="py-3 px-4 max-w-md">
                <div class="flex items-center gap-2">
                  <span class="font-semibold text-foreground">{{ attr.displayName }}</span>
                  <span
                    v-if="attr.isDefault"
                    class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-muted text-muted-foreground border border-border"
                  >
                    Default
                  </span>
                </div>
                <p class="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                  {{ attr.description }}
                </p>
              </td>
              <td class="py-3 px-4" @click.stop>
                <button
                  type="button"
                  @click="copyKey(attr.key)"
                  class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-muted/60 hover:bg-muted border border-border/70 font-mono text-[11px] text-foreground cursor-pointer transition-colors"
                  title="Copy attribute key"
                >
                  <span>{{ attr.key }}</span>
                  <Copy class="w-3 h-3 text-muted-foreground opacity-60 group-hover:opacity-100" />
                </button>
              </td>
              <td class="py-3 px-4">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-muted text-foreground border border-border">
                    <component :is="typeIcons[attr.type]" class="w-3 h-3 text-primary" />
                    {{ getTypeLabel(attr.type) }}
                  </span>
                  <span
                    v-if="attr.type === 'text' && attr.regexEnabled"
                    class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-info/10 text-info"
                  >
                    Regex
                  </span>
                  <span
                    v-else-if="(attr.type === 'list' || attr.type === 'multi_select') && attr.listValues?.length"
                    class="text-[11px] text-muted-foreground"
                  >
                    {{ attr.listValues.length }} options
                  </span>
                </div>
              </td>
              <td class="py-3 px-4 text-right whitespace-nowrap" @click.stop>
                <div class="inline-flex items-center gap-1">
                  <button
                    type="button"
                    @click="openEditModal(attr)"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
                    title="Edit attribute"
                  >
                    <Pencil class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    :disabled="attr.isDefault"
                    @click="requestDelete(attr)"
                    class="p-1.5 rounded-lg transition-colors"
                    :class="
                      attr.isDefault
                        ? 'text-muted-foreground/35 cursor-not-allowed'
                        : 'text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer'
                    "
                    :title="attr.isDefault ? 'Default attributes cannot be deleted' : 'Delete attribute'"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div v-else class="py-12 px-6 text-center space-y-3">
        <div class="w-10 h-10 rounded-xl bg-muted mx-auto flex items-center justify-center text-muted-foreground">
          <SlidersHorizontal class="w-5 h-5" />
        </div>
        <div>
          <p class="text-sm font-medium text-foreground">
            {{
              searchQuery || typeFilter !== 'all'
                ? 'No matching attributes'
                : `No ${activeEntityMeta.singular.toLowerCase()} attributes yet`
            }}
          </p>
          <p class="text-xs text-muted-foreground mt-1">
            {{
              searchQuery || typeFilter !== 'all'
                ? 'Try clearing your search or type filter.'
                : activeEntityMeta.description
            }}
          </p>
        </div>
        <button
          type="button"
          @click="
            searchQuery || typeFilter !== 'all'
              ? ((searchQuery = ''), (typeFilter = 'all'))
              : openAddModal()
          "
          class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
        >
          <Plus v-if="!searchQuery && typeFilter === 'all'" class="w-3.5 h-3.5" />
          {{ searchQuery || typeFilter !== 'all' ? 'Reset Filters' : 'Add Custom Attribute' }}
        </button>
      </div>

      <!-- Pagination Footer (only when > 10 records) -->
      <div
        v-if="filteredAttributes.length > PAGE_SIZE"
        class="px-4 py-3 border-t border-border bg-muted/25 flex items-center justify-between text-xs text-muted-foreground"
      >
        <span>
          Showing {{ (currentPage - 1) * PAGE_SIZE + 1 }}–{{
            Math.min(currentPage * PAGE_SIZE, filteredAttributes.length)
          }}
          of {{ filteredAttributes.length }}
        </span>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            :disabled="currentPage === 1"
            @click="currentPage--"
            class="px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Prev
          </button>
          <span class="px-2 font-medium text-foreground tabular-nums">
            {{ currentPage }} / {{ totalPages }}
          </span>
          <button
            type="button"
            :disabled="currentPage === totalPages"
            @click="currentPage++"
            class="px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- ══════════════ MODAL: ADD / EDIT CUSTOM ATTRIBUTE ══════════════ -->
    <Teleport to="body">
      <div
        v-if="modalOpen"
        class="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs animate-fade-in"
        @click.self="modalOpen = false"
      >
        <div
          role="dialog"
          aria-modal="true"
          class="bg-card border border-border rounded-2xl w-full max-w-xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <header class="px-5 py-4 border-b border-border flex items-start justify-between gap-3 shrink-0">
            <div>
              <h3 class="text-sm font-semibold text-foreground">
                {{ editingId ? 'Edit Custom Attribute' : 'Add Custom Attribute' }}
              </h3>
              <p class="text-xs text-muted-foreground mt-0.5">
                {{
                  editingId
                    ? 'Update attribute details. Target object and data type stay locked after creation.'
                    : 'Define a structured custom field for your workspace records.'
                }}
              </p>
            </div>
            <button
              type="button"
              @click="modalOpen = false"
              class="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              aria-label="Close"
            >
              <X class="w-4 h-4" />
            </button>
          </header>

          <form @submit.prevent="submitModal" class="flex flex-col flex-1 min-h-0">
            <div class="p-5 space-y-4 overflow-y-auto flex-1 min-h-0">
            <!-- Applies To -->
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="text-xs font-medium text-foreground">Applies to</label>
                <span
                  v-if="editingId"
                  class="inline-flex items-center gap-1 text-[11px] text-muted-foreground"
                >
                  <Lock class="w-3 h-3" /> Locked
                </span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                <button
                  v-for="ent in ATTRIBUTE_ENTITIES"
                  :key="ent.id"
                  type="button"
                  :disabled="Boolean(editingId)"
                  @click="form.entity = ent.id"
                  class="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs transition-colors"
                  :class="[
                    form.entity === ent.id
                      ? 'bg-primary/10 border-primary text-primary font-semibold'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground font-medium',
                    editingId ? 'opacity-65 cursor-not-allowed' : 'cursor-pointer',
                  ]"
                >
                  <component :is="entityIcons[ent.id]" class="w-3.5 h-3.5 shrink-0" />
                  <span>{{ ent.label }}</span>
                </button>
              </div>
            </div>

            <!-- Display Name + Key -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-xs font-medium text-foreground mb-1.5">
                  Display Name <span class="text-destructive">*</span>
                </label>
                <input
                  v-model="form.displayName"
                  @input="handleDisplayNameInput"
                  type="text"
                  placeholder="e.g. Account Tier"
                  autofocus
                  class="w-full px-3 py-2 bg-card border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-foreground mb-1.5">
                  Key <span class="text-destructive">*</span>
                </label>
                <input
                  v-model="form.key"
                  @input="handleKeyInput"
                  type="text"
                  placeholder="e.g. account_tier"
                  class="w-full px-3 py-2 bg-card border border-border rounded-xl font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <p v-if="keyError" class="text-[11px] text-destructive mt-1">{{ keyError }}</p>
              </div>
            </div>
            <p class="text-[11px] text-muted-foreground -mt-2">
              Used when referencing this attribute in automations and the API. Letters, numbers, and underscores only.
            </p>

            <!-- Description -->
            <div>
              <label class="block text-xs font-medium text-foreground mb-1.5">
                Description <span class="text-destructive">*</span>
              </label>
              <textarea
                v-model="form.description"
                rows="2"
                placeholder="Explain what this field captures for your team"
                class="w-full px-3 py-2 bg-card border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>

            <!-- Type -->
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="text-xs font-medium text-foreground">Type</label>
                <span
                  v-if="editingId"
                  class="inline-flex items-center gap-1 text-[11px] text-muted-foreground"
                >
                  <Lock class="w-3 h-3" /> Locked
                </span>
              </div>
              <select
                v-model="form.type"
                :disabled="Boolean(editingId)"
                class="w-full px-3 py-2 bg-card border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-65 disabled:cursor-not-allowed"
              >
                <option v-for="t in ATTRIBUTE_TYPES" :key="t.id" :value="t.id">
                  {{ t.label }} — {{ t.hint }}
                </option>
              </select>
            </div>

            <!-- Conditional: Text Regex Validation -->
            <div
              v-if="form.type === 'text'"
              class="rounded-xl border border-border bg-muted/30 p-3.5 space-y-3"
            >
              <label class="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  v-model="form.regexEnabled"
                  type="checkbox"
                  class="w-4 h-4 rounded border-border accent-primary cursor-pointer"
                />
                <span class="text-xs font-medium text-foreground">Enable regex validation</span>
              </label>

              <div v-if="form.regexEnabled" class="space-y-3 pt-1">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[11px] font-medium text-muted-foreground mb-1">
                      Regex Pattern
                    </label>
                    <input
                      v-model="form.regexPattern"
                      type="text"
                      placeholder="e.g. ^[0-9]{12}$"
                      class="w-full px-3 py-1.5 bg-card border border-border rounded-lg font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <p v-if="!regexCompilation.valid" class="text-[11px] text-destructive mt-1">
                      {{ regexCompilation.error }}
                    </p>
                  </div>
                  <div>
                    <label class="block text-[11px] font-medium text-muted-foreground mb-1">
                      Regex Cue (optional)
                    </label>
                    <input
                      v-model="form.regexCue"
                      type="text"
                      placeholder="Hint shown if format fails"
                      class="w-full px-3 py-1.5 bg-card border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                <!-- Live Regex Tester -->
                <div class="flex items-center gap-2 pt-1">
                  <input
                    v-model="regexTestSample"
                    type="text"
                    placeholder="Test a sample value against pattern..."
                    class="flex-1 px-3 py-1.5 bg-card border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <span
                    v-if="regexTestOutcome === 'match'"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-success/10 text-success shrink-0"
                  >
                    <Check class="w-3 h-3" /> Matches
                  </span>
                  <span
                    v-else-if="regexTestOutcome === 'mismatch'"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-destructive/10 text-destructive shrink-0"
                  >
                    <X class="w-3 h-3" /> No match
                  </span>
                </div>
              </div>
            </div>

            <!-- Conditional: List / Multi Select Values -->
            <div
              v-if="requiresListValues"
              class="rounded-xl border border-border bg-muted/30 p-3.5 space-y-2.5"
            >
              <div>
                <label class="block text-xs font-medium text-foreground">
                  List Values <span class="text-destructive">*</span>
                </label>
                <p class="text-[11px] text-muted-foreground mt-0.5">
                  {{
                    form.type === 'list'
                      ? 'Members pick exactly one value from this list.'
                      : 'Members will be able to select more than one value.'
                  }}
                </p>
              </div>

              <div class="flex items-center gap-2">
                <input
                  v-model="listValueDraft"
                  type="text"
                  placeholder="Enter an option and press Enter..."
                  @keydown.enter.prevent="addListValueChip"
                  class="flex-1 px-3 py-1.5 bg-card border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  @click="addListValueChip"
                  :disabled="!listValueDraft.trim() || listValueDuplicate"
                  class="px-3 py-1.5 bg-card hover:bg-muted border border-border rounded-lg text-xs font-medium text-foreground disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  Add
                </button>
              </div>
              <p v-if="listValueDuplicate" class="text-[11px] text-warning">
                This value is already in the list.
              </p>

              <div v-if="form.listValues.length > 0" class="flex flex-wrap gap-1.5 pt-1">
                <span
                  v-for="(val, idx) in form.listValues"
                  :key="val"
                  class="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-card border border-border text-xs text-foreground font-medium"
                >
                  <span>{{ val }}</span>
                  <button
                    type="button"
                    @click="removeListValueChip(idx)"
                    class="p-0.5 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                    aria-label="Remove option"
                  >
                    <X class="w-3 h-3" />
                  </button>
                </span>
              </div>
              <p v-else class="text-[11px] text-muted-foreground italic">
                Add at least one option to save this {{ getTypeLabel(form.type).toLowerCase() }} attribute.
              </p>
            </div>

            <!-- Quiet Live CRM Record Preview -->
            <div class="rounded-xl border border-border bg-muted/25 p-3.5 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Record Sidebar Preview
                </span>
                <span class="text-[10px] font-mono text-muted-foreground">
                  {{ form.entity }}.{{ form.key || 'attribute_key' }}
                </span>
              </div>

              <div class="flex items-center justify-between gap-3 bg-card border border-border rounded-lg px-3 py-2">
                <span class="text-xs font-medium text-foreground truncate">
                  {{ form.displayName.trim() || 'Attribute Name' }}
                </span>

                <span v-if="form.type === 'text'" class="text-xs text-muted-foreground truncate max-w-[200px]">
                  {{ form.regexCue || 'Enter text value...' }}
                </span>
                <span v-else-if="form.type === 'number'" class="text-xs font-mono text-muted-foreground">
                  0.00
                </span>
                <span v-else-if="form.type === 'link'" class="text-xs text-info underline truncate max-w-[180px]">
                  https://example.com
                </span>
                <span v-else-if="form.type === 'date'" class="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar class="w-3 h-3" /> Dec 16, 2026
                </span>
                <span
                  v-else-if="form.type === 'list'"
                  class="px-2 py-0.5 rounded-md bg-muted border border-border text-[11px] text-foreground truncate max-w-[160px]"
                >
                  {{ form.listValues[0] || 'Select option' }}
                </span>
                <button
                  v-else-if="form.type === 'checkbox'"
                  type="button"
                  @click="previewToggleOn = !previewToggleOn"
                  class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
                  :class="previewToggleOn ? 'bg-primary' : 'bg-muted-foreground/30'"
                >
                  <span
                    class="inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition-transform"
                    :class="previewToggleOn ? 'translate-x-4' : 'translate-x-0'"
                  />
                </button>
                <div v-else class="flex items-center gap-1 flex-wrap justify-end">
                  <span
                    v-for="chip in (form.listValues.length ? form.listValues.slice(0, 2) : ['Option A', 'Option B'])"
                    :key="chip"
                    class="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium"
                  >
                    {{ chip }}
                  </span>
                  <span
                    v-if="form.listValues.length > 2"
                    class="text-[10px] text-muted-foreground"
                  >
                    +{{ form.listValues.length - 2 }}
                  </span>
                </div>
              </div>
            </div>

            </div>

            <footer class="px-5 py-3.5 border-t border-border bg-card flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                @click="modalOpen = false"
                class="px-4 py-2 border border-border bg-card hover:bg-muted text-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="!canSubmit"
                class="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer shadow-xs disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                {{ editingId ? 'Update' : 'Create' }}
              </button>
            </footer>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- ══════════════ MODAL: DELETE CONFIRM ══════════════ -->
    <Teleport to="body">
      <div
        v-if="deleteTarget"
        class="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs animate-fade-in"
        @click.self="deleteTarget = null"
      >
        <div
          role="dialog"
          aria-modal="true"
          class="bg-card border border-border rounded-2xl w-full max-w-sm shadow-xl p-5 space-y-4"
        >
          <div>
            <h3 class="text-sm font-semibold text-foreground">Delete Custom Attribute?</h3>
            <p class="text-xs text-muted-foreground mt-1.5 leading-relaxed">
              Are you sure you want to delete
              <strong class="text-foreground">{{ deleteTarget.displayName }}</strong>
              (<code class="font-mono text-[11px]">{{ deleteTarget.key }}</code>)? Existing automations referencing this key will stop matching.
            </p>
          </div>
          <div class="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              @click="deleteTarget = null"
              class="px-4 py-2 border border-border bg-card hover:bg-muted text-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              @click="confirmDelete"
              class="px-4 py-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
