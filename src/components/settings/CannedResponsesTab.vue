<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  Bold,
  ChevronDown,
  Code,
  Copy,
  Files,
  ImagePlus,
  Italic,
  LayoutGrid,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  MessageSquareQuote,
  Pencil,
  Play,
  Plus,
  Redo2,
  Search,
  Strikethrough,
  Table2,
  Trash2,
  Underline,
  Undo2,
  Video,
  X,
} from 'lucide-vue-next';
import {
  extractPlainText,
  sanitizeCannedHtml,
  useWorkspaceSettingsStore,
  type CannedImage,
  type CannedResponseItem,
} from '@/stores/workspaceSettings';

const emit = defineEmits<{
  (e: 'toast', title: string, message: string, type?: 'success' | 'warning' | 'info'): void;
}>();

const store = useWorkspaceSettingsStore();

// ─────────────────────── View, Search & Pagination ───────────────────────

const searchQuery = ref('');
const viewMode = ref<'table' | 'cards'>('table');
const currentPage = ref(1);
const PAGE_SIZE = 10;

const filteredResponses = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return store.cannedResponses;
  return store.cannedResponses.filter(
    (item) =>
      item.shortCode.toLowerCase().includes(q) ||
      item.plainText.toLowerCase().includes(q) ||
      (item.videoTitle && item.videoTitle.toLowerCase().includes(q))
  );
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredResponses.value.length / PAGE_SIZE)));

const paginatedResponses = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return filteredResponses.value.slice(start, start + PAGE_SIZE);
});

watch(searchQuery, () => {
  currentPage.value = 1;
});

watch(totalPages, (tp) => {
  if (currentPage.value > tp) currentPage.value = tp;
});

function copyShortCode(item: CannedResponseItem) {
  const text = `/${item.shortCode}`;
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    navigator.clipboard.writeText(item.plainText || text).catch(() => {});
  }
  emit('toast', 'Copied Reply', `"/${item.shortCode}" content copied to clipboard.`, 'success');
}

function handleDuplicate(item: CannedResponseItem) {
  const copy = store.duplicateCannedResponse(item.id);
  if (copy) {
    emit('toast', 'Duplicated', `Created "/${copy.shortCode}" from "/${item.shortCode}".`, 'info');
  }
}

// ─────────────────────── Video Preview Modal ───────────────────────

const videoPreviewItem = ref<CannedResponseItem | null>(null);

function openVideoPreview(item: CannedResponseItem) {
  videoPreviewItem.value = item;
}

// ─────────────────────── Add / Edit Modal & Rich Editor ───────────────────────

const modalOpen = ref(false);
const editingId = ref<string | null>(null);
const editorRef = ref<HTMLDivElement | null>(null);
const imageInputRef = ref<HTMLInputElement | null>(null);

const form = ref({
  shortCode: '',
  contentHtml: '',
  images: [] as CannedImage[],
  showVideoSection: false,
  videoTitle: '',
  videoUrl: '',
});

const linkPopoverOpen = ref(false);
const linkUrlInput = ref('');
const linkTextInput = ref('');
const savedRange = ref<Range | null>(null);

const VARIABLES = ['{{contact.name}}', '{{agent.name}}', '{{company.name}}'];

const cleanedShortCode = computed(() =>
  form.value.shortCode.trim().replace(/^\/+/, '').replace(/\s+/g, '-')
);

const shortCodeError = computed(() => {
  const code = cleanedShortCode.value;
  if (!code) return '';
  const dup = store.cannedResponses.find(
    (c) => c.shortCode.toLowerCase() === code.toLowerCase() && c.id !== editingId.value
  );
  return dup ? `Short code "/${code}" already exists.` : '';
});

const editorPlainText = computed(() => extractPlainText(form.value.contentHtml));

const canSubmit = computed(() => {
  if (!cleanedShortCode.value || Boolean(shortCodeError.value)) return false;
  return editorPlainText.value.length > 0 || form.value.images.length > 0 || Boolean(form.value.videoUrl.trim());
});

async function openAddModal() {
  editingId.value = null;
  linkPopoverOpen.value = false;
  form.value = {
    shortCode: '',
    contentHtml: '',
    images: [],
    showVideoSection: false,
    videoTitle: '',
    videoUrl: '',
  };
  modalOpen.value = true;
  await nextTick();
  if (editorRef.value) {
    editorRef.value.innerHTML = '';
  }
}

async function openEditModal(item: CannedResponseItem) {
  editingId.value = item.id;
  linkPopoverOpen.value = false;
  form.value = {
    shortCode: item.shortCode,
    contentHtml: item.contentHtml,
    images: JSON.parse(JSON.stringify(item.images || [])),
    showVideoSection: Boolean(item.videoUrl),
    videoTitle: item.videoTitle || '',
    videoUrl: item.videoUrl || '',
  };
  modalOpen.value = true;
  await nextTick();
  if (editorRef.value) {
    editorRef.value.innerHTML = sanitizeCannedHtml(item.contentHtml);
  }
}

function syncEditorHtml() {
  if (!editorRef.value) return;
  form.value.contentHtml = editorRef.value.innerHTML;
}

function saveSelection() {
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0 && editorRef.value?.contains(sel.anchorNode)) {
    savedRange.value = sel.getRangeAt(0).cloneRange();
  }
}

function restoreSelection() {
  if (!editorRef.value) return;
  editorRef.value.focus();
  const sel = window.getSelection();
  if (sel && savedRange.value) {
    sel.removeAllRanges();
    sel.addRange(savedRange.value);
  }
}

function execFormat(command: string) {
  if (!editorRef.value) return;
  editorRef.value.focus();
  document.execCommand(command, false);
  syncEditorHtml();
}

function applyInlineCode() {
  if (!editorRef.value) return;
  editorRef.value.focus();
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  const selectedText = range.toString();
  const codeEl = document.createElement('code');
  codeEl.textContent = selectedText || 'code';
  range.deleteContents();
  range.insertNode(codeEl);
  range.setStartAfter(codeEl);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
  syncEditorHtml();
}

function toggleLinkPopover() {
  if (linkPopoverOpen.value) {
    linkPopoverOpen.value = false;
    return;
  }
  saveSelection();
  const sel = window.getSelection();
  linkTextInput.value = sel ? sel.toString() : '';
  linkUrlInput.value = 'https://';
  linkPopoverOpen.value = true;
}

function insertLinkFromPopover() {
  const rawUrl = linkUrlInput.value.trim();
  if (!rawUrl || !/^(https?:|mailto:)/i.test(rawUrl)) return;
  restoreSelection();
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0) {
    const range = sel.getRangeAt(0);
    const anchor = document.createElement('a');
    anchor.href = rawUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = linkTextInput.value.trim() || range.toString() || rawUrl;
    range.deleteContents();
    range.insertNode(anchor);
    range.setStartAfter(anchor);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }
  linkPopoverOpen.value = false;
  syncEditorHtml();
}

function insertVariableChip(token: string) {
  if (!editorRef.value) return;
  restoreSelection();
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0 && editorRef.value.contains(sel.anchorNode)) {
    const range = sel.getRangeAt(0);
    const node = document.createTextNode(`${token} `);
    range.deleteContents();
    range.insertNode(node);
    range.setStartAfter(node);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  } else {
    editorRef.value.appendChild(document.createTextNode(`${token} `));
  }
  syncEditorHtml();
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function handleImageUpload(e: Event) {
  const input = e.target as HTMLInputElement;
  const files = Array.from(input.files || []);
  if (!files.length) return;

  for (const file of files) {
    if (!file.type.startsWith('image/')) continue;
    if (file.size > 1.5 * 1024 * 1024) {
      emit('toast', 'Image Too Large', `${file.name} exceeds 1.5 MB prototype limit.`, 'warning');
      continue;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        form.value.images.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          dataUrl: reader.result,
          sizeLabel: formatFileSize(file.size),
        });
      }
    };
    reader.readAsDataURL(file);
  }
  input.value = '';
}

function removeImage(id: string) {
  form.value.images = form.value.images.filter((img) => img.id !== id);
}

function submitModal() {
  if (!canSubmit.value) return;
  syncEditorHtml();
  const payload = {
    shortCode: cleanedShortCode.value,
    contentHtml: form.value.contentHtml,
    images: form.value.images,
    videoUrl: form.value.showVideoSection ? form.value.videoUrl : undefined,
    videoTitle: form.value.showVideoSection ? form.value.videoTitle : undefined,
  };

  if (editingId.value) {
    store.updateCannedResponse(editingId.value, payload);
    emit('toast', 'Canned Response Updated', `"/ ${payload.shortCode}" saved.`.replace('/ ', '/'), 'success');
  } else {
    store.addCannedResponse(payload);
    emit('toast', 'Canned Response Created', `"/${payload.shortCode}" is ready in chat.`, 'success');
  }
  modalOpen.value = false;
}

// ─────────────────────── Delete Confirm Modal ───────────────────────

const deleteTarget = ref<CannedResponseItem | null>(null);

function requestDelete(item: CannedResponseItem) {
  deleteTarget.value = item;
}

function confirmDelete() {
  if (!deleteTarget.value) return;
  const code = deleteTarget.value.shortCode;
  store.deleteCannedResponse(deleteTarget.value.id);
  deleteTarget.value = null;
  emit('toast', 'Canned Response Deleted', `"/${code}" was removed.`, 'warning');
}

// ─────────────────────── Escape Handling ───────────────────────

function handleKeydown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return;
  if (deleteTarget.value) {
    deleteTarget.value = null;
  } else if (videoPreviewItem.value) {
    videoPreviewItem.value = null;
  } else if (linkPopoverOpen.value) {
    linkPopoverOpen.value = false;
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
          <h1 class="text-xl font-semibold text-foreground tracking-tight">Canned Responses</h1>
          <p class="text-xs text-muted-foreground mt-1">
            Pre-written replies you can insert in any conversation by typing <code class="font-mono bg-muted px-1 py-0.5 rounded">/</code> followed by a short code.
          </p>
        </div>
        <button
          type="button"
          @click="openAddModal"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer shadow-xs transition-colors shrink-0"
        >
          <Plus class="w-3.5 h-3.5" />
          Add Canned Response
        </button>
      </div>
    </div>

    <!-- Toolbar: Search, Count & View Toggle -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="relative flex-1 max-w-md">
        <Search class="w-3.5 h-3.5 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search short code or content..."
          class="w-full pl-9 pr-8 py-2 bg-card border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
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

      <div class="flex items-center gap-3 self-end sm:self-auto">
        <span class="text-xs text-muted-foreground tabular-nums">
          {{ filteredResponses.length }} template{{ filteredResponses.length === 1 ? '' : 's' }}
        </span>
        <div class="inline-flex items-center p-0.5 bg-muted/80 border border-border rounded-xl">
          <button
            type="button"
            @click="viewMode = 'table'"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs cursor-pointer transition-colors"
            :class="viewMode === 'table' ? 'bg-card text-foreground font-medium shadow-xs' : 'text-muted-foreground hover:text-foreground'"
            title="Table view"
          >
            <Table2 class="w-3.5 h-3.5" />
            <span>Table</span>
          </button>
          <button
            type="button"
            @click="viewMode = 'cards'"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs cursor-pointer transition-colors"
            :class="viewMode === 'cards' ? 'bg-card text-foreground font-medium shadow-xs' : 'text-muted-foreground hover:text-foreground'"
            title="Card view"
          >
            <LayoutGrid class="w-3.5 h-3.5" />
            <span>Cards</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Table View (Default, Staging Parity) -->
    <div v-if="viewMode === 'table'" class="bg-card border border-border rounded-xl overflow-hidden">
      <div v-if="paginatedResponses.length > 0" class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-border bg-muted/40 text-[11px] font-semibold text-muted-foreground">
              <th class="py-3 px-4 w-48">Short code</th>
              <th class="py-3 px-4">Content</th>
              <th class="py-3 px-4 text-right w-36">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr
              v-for="item in paginatedResponses"
              :key="item.id"
              class="hover:bg-muted/35 transition-colors align-top group"
            >
              <td class="py-3.5 px-4">
                <button
                  type="button"
                  @click="copyShortCode(item)"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 hover:bg-primary/15 text-primary font-mono text-xs font-semibold cursor-pointer transition-colors"
                  title="Copy reply content"
                >
                  <span>/{{ item.shortCode }}</span>
                  <Copy class="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </td>
              <td class="py-3.5 px-4 space-y-2.5 max-w-2xl">
                <div
                  class="canned-rich-content text-xs text-foreground leading-relaxed"
                  v-html="sanitizeCannedHtml(item.contentHtml)"
                ></div>

                <!-- Attached Images Strip -->
                <div v-if="item.images.length > 0" class="flex flex-wrap gap-2">
                  <div
                    v-for="img in item.images"
                    :key="img.id"
                    class="flex items-center gap-2 pr-2.5 bg-muted/40 border border-border rounded-lg overflow-hidden"
                  >
                    <img :src="img.dataUrl" :alt="img.name" class="w-9 h-9 object-cover shrink-0" />
                    <div class="min-w-0">
                      <div class="text-[11px] font-medium text-foreground truncate max-w-[140px]">{{ img.name }}</div>
                      <div class="text-[10px] text-muted-foreground">{{ img.sizeLabel }}</div>
                    </div>
                  </div>
                </div>

                <!-- Compact Video Attachment Card -->
                <div
                  v-if="item.videoUrl"
                  class="flex items-center justify-between gap-3 max-w-md px-3 py-2 rounded-xl bg-muted/40 border border-border"
                >
                  <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Play class="w-4 h-4 fill-current" />
                    </div>
                    <div class="min-w-0">
                      <div class="text-xs font-medium text-foreground truncate">
                        {{ item.videoTitle || 'Attached Video' }}
                      </div>
                      <div class="text-[11px] text-muted-foreground truncate">{{ item.videoUrl }}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    @click="openVideoPreview(item)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card hover:bg-muted border border-border text-[11px] font-medium text-foreground cursor-pointer shrink-0 transition-colors"
                  >
                    <Maximize2 class="w-3 h-3" />
                    Expand video
                  </button>
                </div>
              </td>
              <td class="py-3.5 px-4 text-right whitespace-nowrap">
                <div class="inline-flex items-center gap-1">
                  <button
                    type="button"
                    @click="copyShortCode(item)"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
                    title="Copy content"
                  >
                    <Copy class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @click="openEditModal(item)"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
                    title="Edit"
                  >
                    <Pencil class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @click="handleDuplicate(item)"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
                    title="Duplicate"
                  >
                    <Files class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @click="requestDelete(item)"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-colors"
                    title="Delete"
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
          <MessageSquareQuote class="w-5 h-5" />
        </div>
        <div>
          <p class="text-sm font-medium text-foreground">
            {{ searchQuery ? 'No matching canned responses' : 'No canned responses yet' }}
          </p>
          <p class="text-xs text-muted-foreground mt-1">
            {{
              searchQuery
                ? 'Try searching by a different short code or phrase.'
                : 'Save frequent replies so your team can respond in seconds using / shortcuts.'
            }}
          </p>
        </div>
        <button
          type="button"
          @click="searchQuery ? (searchQuery = '') : openAddModal()"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
        >
          <Plus v-if="!searchQuery" class="w-3.5 h-3.5" />
          {{ searchQuery ? 'Clear Search' : 'Add Canned Response' }}
        </button>
      </div>

      <!-- Pagination (only when > 10 records) -->
      <div
        v-if="filteredResponses.length > PAGE_SIZE"
        class="px-4 py-3 border-t border-border bg-muted/25 flex items-center justify-between text-xs text-muted-foreground"
      >
        <span>
          Showing {{ (currentPage - 1) * PAGE_SIZE + 1 }}–{{
            Math.min(currentPage * PAGE_SIZE, filteredResponses.length)
          }}
          of {{ filteredResponses.length }}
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

    <!-- Optional Card View -->
    <div v-else>
      <div v-if="paginatedResponses.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="item in paginatedResponses"
          :key="item.id"
          class="bg-card border border-border rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-primary/40 transition-colors"
        >
          <div class="space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-1 rounded-lg bg-primary/10 text-primary font-mono text-xs font-semibold">
                /{{ item.shortCode }}
              </span>
              <span class="text-[11px] text-muted-foreground">{{ item.updatedAt }}</span>
            </div>
            <div
              class="canned-rich-content text-xs text-foreground leading-relaxed bg-muted/35 p-3 rounded-xl border border-border"
              v-html="sanitizeCannedHtml(item.contentHtml)"
            ></div>
            <div v-if="item.videoUrl" class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-muted/40 border border-border">
              <span class="text-[11px] font-medium text-foreground truncate flex items-center gap-1.5">
                <Video class="w-3.5 h-3.5 text-primary shrink-0" />
                {{ item.videoTitle || 'Attached Video' }}
              </span>
              <button
                type="button"
                @click="openVideoPreview(item)"
                class="text-[11px] font-medium text-primary hover:underline cursor-pointer shrink-0"
              >
                Expand video
              </button>
            </div>
          </div>
          <div class="flex items-center justify-between pt-2.5 border-t border-border">
            <span class="text-[11px] text-muted-foreground">
              {{ item.images.length ? `${item.images.length} image(s)` : 'Text template' }}
            </span>
            <div class="inline-flex items-center gap-1">
              <button
                type="button"
                @click="copyShortCode(item)"
                class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                title="Copy"
              >
                <Copy class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                @click="openEditModal(item)"
                class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                title="Edit"
              >
                <Pencil class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                @click="handleDuplicate(item)"
                class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                title="Duplicate"
              >
                <Files class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                @click="requestDelete(item)"
                class="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                title="Delete"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="bg-card border border-border rounded-xl py-12 px-6 text-center space-y-3">
        <p class="text-sm font-medium text-foreground">No matching canned responses</p>
        <button
          type="button"
          @click="searchQuery = ''"
          class="px-3.5 py-2 bg-primary text-primary-foreground text-xs font-medium rounded-xl cursor-pointer"
        >
          Clear Search
        </button>
      </div>
    </div>

    <!-- ══════════════ MODAL: ADD / EDIT CANNED RESPONSE ══════════════ -->
    <Teleport to="body">
      <div
        v-if="modalOpen"
        class="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs animate-fade-in"
        @click.self="modalOpen = false"
      >
        <div
          role="dialog"
          aria-modal="true"
          class="bg-card border border-border rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <header class="px-5 py-4 border-b border-border flex items-start justify-between gap-3 shrink-0">
            <div>
              <h3 class="text-sm font-semibold text-foreground">
                {{
                  editingId
                    ? `Edit Canned Response — /${cleanedShortCode || 'template'}`
                    : 'Add Canned Response'
                }}
              </h3>
              <p v-if="!editingId" class="text-xs text-muted-foreground mt-0.5">
                Create a reusable reply template triggered by typing <code class="font-mono">/</code> in any conversation.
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
            <!-- Short code -->
            <div>
              <label class="block text-xs font-medium text-foreground mb-1.5">
                Short code <span class="text-destructive">*</span>
              </label>
              <div class="flex items-center bg-card border border-border rounded-xl overflow-hidden focus-within:ring-1 focus-within:ring-primary">
                <span class="px-3 py-2 bg-muted/60 border-r border-border font-mono text-xs font-semibold text-muted-foreground">
                  /
                </span>
                <input
                  v-model="form.shortCode"
                  type="text"
                  placeholder="e.g. pricing or welcome"
                  autofocus
                  class="flex-1 px-3 py-2 bg-transparent font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <p v-if="shortCodeError" class="text-[11px] text-destructive mt-1">
                {{ shortCodeError }}
              </p>
            </div>

            <!-- Message Rich-Text Editor -->
            <div>
              <label class="block text-xs font-medium text-foreground mb-1.5">
                Message <span class="text-destructive">*</span>
              </label>
              <div class="border border-border rounded-xl bg-card overflow-hidden focus-within:ring-1 focus-within:ring-primary">
                <!-- 10-Tool Formatting Toolbar -->
                <div class="relative flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-border bg-muted/40">
                  <button
                    type="button"
                    @mousedown.prevent="execFormat('bold')"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                    title="Bold"
                  >
                    <Bold class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @mousedown.prevent="execFormat('italic')"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                    title="Italic"
                  >
                    <Italic class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @mousedown.prevent="execFormat('underline')"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                    title="Underline"
                  >
                    <Underline class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @mousedown.prevent="execFormat('strikeThrough')"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                    title="Strikethrough"
                  >
                    <Strikethrough class="w-3.5 h-3.5" />
                  </button>
                  <span class="w-px h-4 bg-border mx-1" />
                  <button
                    type="button"
                    @mousedown.prevent="toggleLinkPopover"
                    class="p-1.5 rounded-lg cursor-pointer"
                    :class="linkPopoverOpen ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'"
                    title="Insert link"
                  >
                    <Link2 class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @mousedown.prevent="execFormat('insertUnorderedList')"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                    title="Bullet list"
                  >
                    <List class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @mousedown.prevent="execFormat('insertOrderedList')"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                    title="Ordered list"
                  >
                    <ListOrdered class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @mousedown.prevent="applyInlineCode"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                    title="Inline code"
                  >
                    <Code class="w-3.5 h-3.5" />
                  </button>
                  <span class="w-px h-4 bg-border mx-1" />
                  <button
                    type="button"
                    @mousedown.prevent="execFormat('undo')"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                    title="Undo"
                  >
                    <Undo2 class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @mousedown.prevent="execFormat('redo')"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                    title="Redo"
                  >
                    <Redo2 class="w-3.5 h-3.5" />
                  </button>

                  <!-- Inline Link Popover -->
                  <div
                    v-if="linkPopoverOpen"
                    class="w-full mt-1.5 p-2.5 rounded-lg bg-popover border border-border flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                  >
                    <input
                      v-model="linkTextInput"
                      type="text"
                      placeholder="Link text (optional)"
                      class="sm:w-36 px-2.5 py-1 bg-background border border-border rounded-md text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <input
                      v-model="linkUrlInput"
                      type="url"
                      placeholder="https://..."
                      @keydown.enter.prevent="insertLinkFromPopover"
                      class="flex-1 px-2.5 py-1 bg-background border border-border rounded-md text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <div class="flex items-center gap-1.5 justify-end">
                      <button
                        type="button"
                        @click="linkPopoverOpen = false"
                        class="px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        @click="insertLinkFromPopover"
                        class="px-2.5 py-1 rounded-md bg-primary text-primary-foreground text-[11px] font-medium cursor-pointer"
                      >
                        Insert
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Editable Canvas -->
                <div
                  ref="editorRef"
                  contenteditable="true"
                  @input="syncEditorHtml"
                  @keyup="saveSelection"
                  @mouseup="saveSelection"
                  data-placeholder="Write the message you want to save as a template..."
                  class="canned-rich-editor canned-rich-content min-h-[140px] max-h-60 overflow-y-auto px-3.5 py-3 text-xs text-foreground leading-relaxed focus:outline-none"
                ></div>

                <!-- Quiet Variable Helper Row -->
                <div class="px-3 py-2 border-t border-border bg-muted/25 flex flex-wrap items-center gap-1.5">
                  <span class="text-[11px] text-muted-foreground mr-1">Insert variable:</span>
                  <button
                    v-for="v in VARIABLES"
                    :key="v"
                    type="button"
                    @mousedown.prevent="insertVariableChip(v)"
                    class="px-2 py-0.5 rounded-md bg-card hover:bg-muted border border-border font-mono text-[10px] text-foreground cursor-pointer transition-colors"
                  >
                    {{ v }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Images -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-xs font-medium text-foreground">Images</label>
                <input
                  ref="imageInputRef"
                  type="file"
                  accept="image/*"
                  multiple
                  class="hidden"
                  @change="handleImageUpload"
                />
                <button
                  type="button"
                  @click="imageInputRef?.click()"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium text-foreground cursor-pointer transition-colors"
                >
                  <ImagePlus class="w-3.5 h-3.5 text-muted-foreground" />
                  Add image
                </button>
              </div>

              <div v-if="form.images.length > 0" class="flex flex-wrap gap-2">
                <div
                  v-for="img in form.images"
                  :key="img.id"
                  class="flex items-center gap-2 pr-1.5 bg-muted/40 border border-border rounded-lg overflow-hidden"
                >
                  <img :src="img.dataUrl" :alt="img.name" class="w-10 h-10 object-cover shrink-0" />
                  <div class="min-w-0">
                    <div class="text-[11px] font-medium text-foreground truncate max-w-[130px]">{{ img.name }}</div>
                    <div class="text-[10px] text-muted-foreground">{{ img.sizeLabel }}</div>
                  </div>
                  <button
                    type="button"
                    @click="removeImage(img.id)"
                    class="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                    aria-label="Remove image"
                  >
                    <X class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Optional Video Attachment Collapsible -->
            <div class="border border-border rounded-xl bg-muted/20 overflow-hidden">
              <button
                type="button"
                @click="form.showVideoSection = !form.showVideoSection"
                class="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium text-foreground hover:bg-muted/40 cursor-pointer transition-colors"
              >
                <span class="inline-flex items-center gap-2">
                  <Video class="w-3.5 h-3.5 text-muted-foreground" />
                  Attach video link <span class="text-muted-foreground font-normal">(optional)</span>
                </span>
                <ChevronDown
                  class="w-3.5 h-3.5 text-muted-foreground transition-transform"
                  :class="form.showVideoSection ? 'rotate-180' : ''"
                />
              </button>
              <div v-if="form.showVideoSection" class="px-3.5 pb-3.5 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  v-model="form.videoTitle"
                  type="text"
                  placeholder="Video title (e.g. Intro Walkthrough)"
                  class="px-3 py-1.5 bg-card border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <input
                  v-model="form.videoUrl"
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  class="px-3 py-1.5 bg-card border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <!-- Quiet Composer '/' Preview Strip -->
            <div class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-muted/35 border border-border">
              <div class="flex items-center gap-2 min-w-0">
                <span class="px-2 py-0.5 rounded-md bg-primary/10 text-primary font-mono text-[11px] font-semibold shrink-0">
                  /{{ cleanedShortCode || 'shortcode' }}
                </span>
                <span class="text-[11px] text-muted-foreground truncate">
                  {{ editorPlainText || 'Your reply text preview appears here as you type...' }}
                </span>
              </div>
              <span class="text-[10px] text-muted-foreground shrink-0">Composer trigger</span>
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

    <!-- ══════════════ MODAL: EXPAND VIDEO PREVIEW ══════════════ -->
    <Teleport to="body">
      <div
        v-if="videoPreviewItem"
        class="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs animate-fade-in"
        @click.self="videoPreviewItem = null"
      >
        <div
          role="dialog"
          aria-modal="true"
          class="bg-card border border-border rounded-2xl w-full max-w-lg shadow-xl overflow-hidden"
        >
          <header class="px-5 py-3.5 border-b border-border flex items-center justify-between">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2 py-0.5 rounded-md bg-primary/10 text-primary font-mono text-[11px] font-semibold">
                /{{ videoPreviewItem.shortCode }}
              </span>
              <h3 class="text-sm font-semibold text-foreground truncate">
                {{ videoPreviewItem.videoTitle || 'Video Preview' }}
              </h3>
            </div>
            <button
              type="button"
              @click="videoPreviewItem = null"
              class="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              aria-label="Close"
            >
              <X class="w-4 h-4" />
            </button>
          </header>
          <div class="p-5 space-y-4">
            <div class="aspect-video rounded-xl bg-rail text-rail-foreground border border-border flex flex-col items-center justify-center p-6 text-center space-y-3">
              <div class="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md">
                <Play class="w-5 h-5 fill-current ml-0.5" />
              </div>
              <div>
                <p class="text-sm font-semibold">
                  {{ videoPreviewItem.videoTitle || 'RakanSales Video Attachment' }}
                </p>
                <p class="text-[11px] text-rail-muted-foreground mt-1 break-all">
                  {{ videoPreviewItem.videoUrl }}
                </p>
              </div>
            </div>
            <div
              class="canned-rich-content text-xs text-muted-foreground leading-relaxed"
              v-html="sanitizeCannedHtml(videoPreviewItem.contentHtml)"
            ></div>
          </div>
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
            <h3 class="text-sm font-semibold text-foreground">Delete Canned Response?</h3>
            <p class="text-xs text-muted-foreground mt-1.5 leading-relaxed">
              Are you sure you want to delete
              <code class="font-mono text-foreground font-semibold">/{{ deleteTarget.shortCode }}</code>? Agents will no longer see it when typing <code class="font-mono">/</code>.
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

<style scoped>
.canned-rich-editor:empty::before {
  content: attr(data-placeholder);
  color: var(--muted-foreground);
  pointer-events: none;
}

.canned-rich-content :deep(ul) {
  list-style: disc;
  padding-left: 1.25rem;
  margin: 0.25rem 0;
}

.canned-rich-content :deep(ol) {
  list-style: decimal;
  padding-left: 1.25rem;
  margin: 0.25rem 0;
}

.canned-rich-content :deep(a) {
  color: var(--info);
  text-decoration: underline;
}

.canned-rich-content :deep(code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.9em;
  background-color: var(--muted);
  padding: 0.1rem 0.3rem;
  border-radius: 0.25rem;
}

.canned-rich-content :deep(p + p) {
  margin-top: 0.25rem;
}
</style>
