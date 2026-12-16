<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  Check,
  ChevronDown,
  FolderPlus,
  Layers,
  Pencil,
  Pipette,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-vue-next';
import {
  getLabelPillStyle,
  getSwatchStyle,
  isValidHex,
  LABEL_COLOR_PRESETS,
  normalizeHex,
  useWorkspaceSettingsStore,
  type LabelCategory,
  type WorkspaceLabel,
} from '@/stores/workspaceSettings';
import { useTheme } from '@/composables/useTheme';

const emit = defineEmits<{
  (e: 'toast', title: string, message: string, type?: 'success' | 'warning' | 'info'): void;
}>();

const store = useWorkspaceSettingsStore();
const { isDark } = useTheme();

// ─────────────────────── Navigation & Filters ───────────────────────

// 'all' | 'uncategorized' | <categoryId>
const activeCategoryFilter = ref<string>('all');
const searchQuery = ref('');
const currentPage = ref(1);
const PAGE_SIZE = 10;

const activeCategoryObj = computed<LabelCategory | null>(() => {
  if (activeCategoryFilter.value === 'all' || activeCategoryFilter.value === 'uncategorized') {
    return null;
  }
  return store.categories.find((c) => c.id === activeCategoryFilter.value) ?? null;
});

function countForCategory(catId: string | null): number {
  return store.labels.filter((l) => l.categoryId === catId).length;
}

function getCategoryName(catId: string | null): string {
  if (!catId) return 'No Category';
  return store.categories.find((c) => c.id === catId)?.name ?? 'No Category';
}

const filteredLabels = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return store.labels.filter((lbl) => {
    const matchCat =
      activeCategoryFilter.value === 'all'
        ? true
        : activeCategoryFilter.value === 'uncategorized'
          ? lbl.categoryId === null
          : lbl.categoryId === activeCategoryFilter.value;
    if (!matchCat) return false;
    if (!q) return true;
    const catName = getCategoryName(lbl.categoryId).toLowerCase();
    return (
      lbl.name.toLowerCase().includes(q) ||
      lbl.description.toLowerCase().includes(q) ||
      catName.includes(q)
    );
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredLabels.value.length / PAGE_SIZE)));

const paginatedLabels = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return filteredLabels.value.slice(start, start + PAGE_SIZE);
});

watch([activeCategoryFilter, searchQuery], () => {
  currentPage.value = 1;
});

watch(totalPages, (tp) => {
  if (currentPage.value > tp) currentPage.value = tp;
});

// ─────────────────────── Label Modal (Add / Edit) ───────────────────────

const labelModalOpen = ref(false);
const editingLabelId = ref<string | null>(null);
const labelForm = ref({
  name: '',
  description: '',
  color: LABEL_COLOR_PRESETS[0].hex,
  hexInput: LABEL_COLOR_PRESETS[0].hex,
  categoryId: null as string | null,
  showOnSidebar: true,
});

const categoryDropdownOpen = ref(false);
const categorySearchQuery = ref('');

const filteredCategoryOptions = computed(() => {
  const q = categorySearchQuery.value.trim().toLowerCase();
  if (!q) return store.categories;
  return store.categories.filter((c) => c.name.toLowerCase().includes(q));
});

const canQuickCreateCategory = computed(() => {
  const q = categorySearchQuery.value.trim();
  if (!q) return false;
  if (q.toLowerCase() === 'no category') return false;
  return !store.categories.some((c) => c.name.toLowerCase() === q.toLowerCase());
});

const labelNameError = computed(() => {
  const trimmed = labelForm.value.name.trim();
  if (!trimmed) return '';
  const dup = store.labels.find(
    (l) => l.name.toLowerCase() === trimmed.toLowerCase() && l.id !== editingLabelId.value
  );
  return dup ? 'A label with this name already exists.' : '';
});

const canSaveLabel = computed(() => {
  return labelForm.value.name.trim().length > 0 && !labelNameError.value;
});

function openAddLabelModal() {
  editingLabelId.value = null;
  const defaultCat =
    activeCategoryFilter.value !== 'all' && activeCategoryFilter.value !== 'uncategorized'
      ? activeCategoryFilter.value
      : null;
  const defaultHex = LABEL_COLOR_PRESETS[0].hex;
  labelForm.value = {
    name: '',
    description: '',
    color: defaultHex,
    hexInput: defaultHex,
    categoryId: defaultCat,
    showOnSidebar: true,
  };
  categorySearchQuery.value = '';
  categoryDropdownOpen.value = false;
  labelModalOpen.value = true;
}

function openEditLabelModal(lbl: WorkspaceLabel) {
  editingLabelId.value = lbl.id;
  const norm = normalizeHex(lbl.color);
  labelForm.value = {
    name: lbl.name,
    description: lbl.description,
    color: norm,
    hexInput: norm,
    categoryId: lbl.categoryId,
    showOnSidebar: lbl.showOnSidebar,
  };
  categorySearchQuery.value = '';
  categoryDropdownOpen.value = false;
  labelModalOpen.value = true;
}

function selectPresetColor(hex: string) {
  const norm = normalizeHex(hex);
  labelForm.value.color = norm;
  labelForm.value.hexInput = norm;
}

function handleNativeColorInput(e: Event) {
  const val = (e.target as HTMLInputElement).value;
  selectPresetColor(val);
}

function handleHexInputChange() {
  if (isValidHex(labelForm.value.hexInput)) {
    labelForm.value.color = normalizeHex(labelForm.value.hexInput);
  }
}

function normalizeHexOnBlur() {
  if (isValidHex(labelForm.value.hexInput)) {
    const norm = normalizeHex(labelForm.value.hexInput);
    labelForm.value.color = norm;
    labelForm.value.hexInput = norm;
  } else {
    labelForm.value.hexInput = labelForm.value.color;
  }
}

function selectCategoryOption(catId: string | null) {
  labelForm.value.categoryId = catId;
  categoryDropdownOpen.value = false;
  categorySearchQuery.value = '';
}

function quickCreateAndSelectCategory() {
  const name = categorySearchQuery.value.trim();
  if (!name) return;
  const created = store.addCategory({ name, description: '' });
  labelForm.value.categoryId = created.id;
  categoryDropdownOpen.value = false;
  categorySearchQuery.value = '';
  emit('toast', 'Category Created', `"${created.name}" added and selected.`, 'success');
}

function submitLabelModal() {
  if (!canSaveLabel.value) return;
  const payload = {
    name: labelForm.value.name,
    description: labelForm.value.description,
    color: labelForm.value.color,
    categoryId: labelForm.value.categoryId,
    showOnSidebar: labelForm.value.showOnSidebar,
  };
  if (editingLabelId.value) {
    store.updateLabel(editingLabelId.value, payload);
    emit('toast', 'Label Updated', `"${payload.name.trim()}" saved.`, 'success');
  } else {
    store.addLabel(payload);
    emit('toast', 'Label Created', `"${payload.name.trim()}" is ready to use.`, 'success');
  }
  labelModalOpen.value = false;
}

function handleToggleSidebar(lbl: WorkspaceLabel) {
  store.toggleLabelSidebar(lbl.id);
  emit(
    'toast',
    lbl.showOnSidebar ? 'Shown on Sidebar' : 'Hidden from Sidebar',
    `"${lbl.name}" sidebar visibility updated.`,
    'info'
  );
}

// ─────────────────────── Category Modal (Add / Edit) ───────────────────────

const categoryModalOpen = ref(false);
const editingCategoryId = ref<string | null>(null);
const categoryForm = ref({
  name: '',
  description: '',
});

const categoryNameError = computed(() => {
  const trimmed = categoryForm.value.name.trim();
  if (!trimmed) return '';
  if (trimmed.toLowerCase() === 'no category') return 'Reserved category name.';
  const dup = store.categories.find(
    (c) => c.name.toLowerCase() === trimmed.toLowerCase() && c.id !== editingCategoryId.value
  );
  return dup ? 'A category with this name already exists.' : '';
});

const canSaveCategory = computed(() => {
  return categoryForm.value.name.trim().length > 0 && !categoryNameError.value;
});

function openAddCategoryModal() {
  editingCategoryId.value = null;
  categoryForm.value = { name: '', description: '' };
  categoryModalOpen.value = true;
}

function openEditCategoryModal(cat: LabelCategory) {
  editingCategoryId.value = cat.id;
  categoryForm.value = { name: cat.name, description: cat.description };
  categoryModalOpen.value = true;
}

function submitCategoryModal() {
  if (!canSaveCategory.value) return;
  if (editingCategoryId.value) {
    store.updateCategory(editingCategoryId.value, categoryForm.value);
    emit('toast', 'Category Updated', `"${categoryForm.value.name.trim()}" updated.`, 'success');
  } else {
    const created = store.addCategory(categoryForm.value);
    activeCategoryFilter.value = created.id;
    emit('toast', 'Category Created', `"${created.name}" added.`, 'success');
  }
  categoryModalOpen.value = false;
}

// ─────────────────────── Delete Confirm Modal ───────────────────────

const deleteTarget = ref<
  | { kind: 'label'; id: string; name: string }
  | { kind: 'category'; id: string; name: string; count: number }
  | null
>(null);

function confirmDeleteLabel(lbl: WorkspaceLabel) {
  deleteTarget.value = { kind: 'label', id: lbl.id, name: lbl.name };
}

function confirmDeleteCategory(cat: LabelCategory) {
  deleteTarget.value = {
    kind: 'category',
    id: cat.id,
    name: cat.name,
    count: countForCategory(cat.id),
  };
}

function executeDelete() {
  if (!deleteTarget.value) return;
  if (deleteTarget.value.kind === 'label') {
    store.deleteLabel(deleteTarget.value.id);
    emit('toast', 'Label Deleted', `"${deleteTarget.value.name}" was removed.`, 'warning');
  } else {
    const deletedId = deleteTarget.value.id;
    store.deleteCategory(deletedId);
    if (activeCategoryFilter.value === deletedId) {
      activeCategoryFilter.value = 'all';
    }
    emit(
      'toast',
      'Category Deleted',
      `"${deleteTarget.value.name}" removed. Labels moved to No Category.`,
      'warning'
    );
  }
  deleteTarget.value = null;
}

// ─────────────────────── Keyboard Escape Handling ───────────────────────

function handleKeydown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return;
  if (deleteTarget.value) {
    deleteTarget.value = null;
  } else if (categoryDropdownOpen.value) {
    categoryDropdownOpen.value = false;
  } else if (labelModalOpen.value) {
    labelModalOpen.value = false;
  } else if (categoryModalOpen.value) {
    categoryModalOpen.value = false;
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
          <h1 class="text-xl font-semibold text-foreground tracking-tight">Labels</h1>
          <p class="text-xs text-muted-foreground mt-1">
            Categorize and prioritize conversations, contacts, and deals with color-coded labels.
          </p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            @click="openAddCategoryModal"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 border border-border bg-card hover:bg-muted text-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
          >
            <FolderPlus class="w-3.5 h-3.5 text-muted-foreground" />
            Add Category
          </button>
          <button
            type="button"
            @click="openAddLabelModal"
            class="inline-flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer shadow-xs transition-colors"
          >
            <Plus class="w-3.5 h-3.5" />
            Add Label
          </button>
        </div>
      </div>
    </div>

    <!-- 2-Column Layout: Category Rail + Labels Table -->
    <div class="flex flex-col lg:flex-row gap-5 items-start">
      <!-- Left Category Rail -->
      <aside class="w-full lg:w-56 shrink-0 bg-card border border-border rounded-xl p-2 space-y-1">
        <button
          type="button"
          @click="activeCategoryFilter = 'all'"
          class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer"
          :class="
            activeCategoryFilter === 'all'
              ? 'bg-primary/10 text-primary font-semibold'
              : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground font-medium'
          "
        >
          <span class="flex items-center gap-2 truncate">
            <Layers class="w-3.5 h-3.5 shrink-0" />
            <span class="truncate">All Labels</span>
          </span>
          <span
            class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums shrink-0"
            :class="
              activeCategoryFilter === 'all'
                ? 'bg-primary/15 text-primary'
                : 'bg-muted text-muted-foreground'
            "
          >
            {{ store.labels.length }}
          </span>
        </button>

        <div class="pt-1 pb-0.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Categories
        </div>

        <div class="space-y-0.5 max-h-[380px] overflow-y-auto">
          <div
            v-for="cat in store.categories"
            :key="cat.id"
            class="group flex items-center gap-1 rounded-lg transition-colors"
            :class="
              activeCategoryFilter === cat.id
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            "
          >
            <button
              type="button"
              @click="activeCategoryFilter = cat.id"
              class="flex-1 min-w-0 flex items-center justify-between gap-2 pl-3 pr-1.5 py-2 text-xs text-left cursor-pointer"
              :class="activeCategoryFilter === cat.id ? 'font-semibold' : 'font-medium'"
            >
              <span class="truncate">{{ cat.name }}</span>
              <span
                class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums shrink-0"
                :class="
                  activeCategoryFilter === cat.id
                    ? 'bg-primary/15 text-primary'
                    : 'bg-muted text-muted-foreground'
                "
              >
                {{ countForCategory(cat.id) }}
              </span>
            </button>
            <div class="flex items-center pr-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
              <button
                type="button"
                @click.stop="openEditCategoryModal(cat)"
                class="p-1 rounded hover:bg-background/80 text-muted-foreground hover:text-foreground cursor-pointer"
                title="Edit category"
              >
                <Pencil class="w-3 h-3" />
              </button>
              <button
                type="button"
                @click.stop="confirmDeleteCategory(cat)"
                class="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive cursor-pointer"
                title="Delete category"
              >
                <Trash2 class="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        <div class="border-t border-border my-1.5 pt-1.5">
          <button
            type="button"
            @click="activeCategoryFilter = 'uncategorized'"
            class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer"
            :class="
              activeCategoryFilter === 'uncategorized'
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground font-medium'
            "
          >
            <span class="truncate">No Category</span>
            <span
              class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums shrink-0"
              :class="
                activeCategoryFilter === 'uncategorized'
                  ? 'bg-primary/15 text-primary'
                  : 'bg-muted text-muted-foreground'
              "
            >
              {{ countForCategory(null) }}
            </span>
          </button>
        </div>
      </aside>

      <!-- Right Table Area -->
      <div class="flex-1 min-w-0 w-full space-y-4">
        <!-- Search & Active Category Context -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="relative flex-1">
            <Search class="w-3.5 h-3.5 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search labels by name or description..."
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

          <div
            v-if="activeCategoryObj"
            class="flex items-center gap-2 px-3 py-1.5 bg-muted/50 border border-border rounded-xl text-xs shrink-0"
          >
            <span class="font-medium text-foreground">{{ activeCategoryObj.name }}</span>
            <span
              v-if="activeCategoryObj.description"
              class="text-muted-foreground hidden xl:inline truncate max-w-[200px]"
            >
              · {{ activeCategoryObj.description }}
            </span>
            <button
              type="button"
              @click="openEditCategoryModal(activeCategoryObj)"
              class="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              title="Edit category"
            >
              <Pencil class="w-3 h-3" />
            </button>
            <button
              type="button"
              @click="confirmDeleteCategory(activeCategoryObj)"
              class="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
              title="Delete category"
            >
              <Trash2 class="w-3 h-3" />
            </button>
          </div>
        </div>

        <!-- Table -->
        <div class="bg-card border border-border rounded-xl overflow-hidden">
          <div v-if="paginatedLabels.length > 0" class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-border bg-muted/40 text-[11px] font-semibold text-muted-foreground">
                  <th class="py-3 px-4">Label</th>
                  <th class="py-3 px-4">Description</th>
                  <th class="py-3 px-4 text-center">Sidebar</th>
                  <th class="py-3 px-4">Color</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr
                  v-for="lbl in paginatedLabels"
                  :key="lbl.id"
                  class="hover:bg-muted/35 transition-colors"
                >
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span
                        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border"
                        :style="getLabelPillStyle(lbl.color, isDark)"
                      >
                        <span
                          class="w-2 h-2 rounded-full shrink-0"
                          :style="getSwatchStyle(lbl.color)"
                        ></span>
                        <span>{{ lbl.name }}</span>
                      </span>
                      <span
                        v-if="activeCategoryFilter === 'all' && lbl.categoryId"
                        class="text-[10px] font-medium px-2 py-0.5 rounded-md bg-muted text-muted-foreground"
                      >
                        {{ getCategoryName(lbl.categoryId) }}
                      </span>
                    </div>
                  </td>
                  <td class="py-3 px-4 text-muted-foreground max-w-xs">
                    <span class="line-clamp-1">{{ lbl.description || '—' }}</span>
                  </td>
                  <td class="py-3 px-4 text-center">
                    <button
                      type="button"
                      role="switch"
                      :aria-checked="lbl.showOnSidebar"
                      :aria-label="`Show ${lbl.name} on sidebar`"
                      @click="handleToggleSidebar(lbl)"
                      class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40"
                      :class="lbl.showOnSidebar ? 'bg-primary' : 'bg-muted-foreground/30'"
                    >
                      <span
                        class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-primary-foreground shadow-xs transition-transform"
                        :class="lbl.showOnSidebar ? 'translate-x-4' : 'translate-x-0'"
                      />
                    </button>
                  </td>
                  <td class="py-3 px-4">
                    <div class="inline-flex items-center gap-2">
                      <span
                        class="w-4 h-4 rounded-md border border-border shrink-0"
                        :style="getSwatchStyle(lbl.color)"
                      ></span>
                      <span class="font-mono text-[11px] text-muted-foreground uppercase">
                        {{ lbl.color }}
                      </span>
                    </div>
                  </td>
                  <td class="py-3 px-4 text-right whitespace-nowrap">
                    <div class="inline-flex items-center gap-1">
                      <button
                        type="button"
                        @click="openEditLabelModal(lbl)"
                        class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
                        title="Edit label"
                      >
                        <Pencil class="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        @click="confirmDeleteLabel(lbl)"
                        class="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-colors"
                        title="Delete label"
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
              <Tag class="w-5 h-5" />
            </div>
            <div>
              <p class="text-sm font-medium text-foreground">
                {{ searchQuery ? 'No matching labels found' : 'No labels in this category yet' }}
              </p>
              <p class="text-xs text-muted-foreground mt-1">
                {{
                  searchQuery
                    ? 'Try another keyword or switch back to All Labels.'
                    : 'Create a label to help your team organize conversations and leads.'
                }}
              </p>
            </div>
            <button
              type="button"
              @click="searchQuery ? (searchQuery = '') : openAddLabelModal()"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
            >
              <Plus v-if="!searchQuery" class="w-3.5 h-3.5" />
              {{ searchQuery ? 'Clear Search' : 'Add Label' }}
            </button>
          </div>

          <!-- Pagination Footer (only when > 10 records) -->
          <div
            v-if="filteredLabels.length > PAGE_SIZE"
            class="px-4 py-3 border-t border-border bg-muted/25 flex items-center justify-between text-xs text-muted-foreground"
          >
            <span>
              Showing {{ (currentPage - 1) * PAGE_SIZE + 1 }}–{{
                Math.min(currentPage * PAGE_SIZE, filteredLabels.length)
              }}
              of {{ filteredLabels.length }}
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
      </div>
    </div>

    <!-- ══════════════ MODAL: ADD / EDIT LABEL ══════════════ -->
    <Teleport to="body">
      <div
        v-if="labelModalOpen"
        class="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs animate-fade-in"
        @click.self="labelModalOpen = false"
      >
        <div
          role="dialog"
          aria-modal="true"
          class="bg-card border border-border rounded-2xl w-full max-w-md shadow-xl overflow-hidden"
        >
          <header class="px-5 py-4 border-b border-border flex items-start justify-between gap-3">
            <div>
              <h3 class="text-sm font-semibold text-foreground">
                {{ editingLabelId ? `Edit Label — ${labelForm.name || 'Label'}` : 'Add Label' }}
              </h3>
              <p class="text-xs text-muted-foreground mt-0.5">
                Labels let you group conversations and leads together.
              </p>
            </div>
            <button
              type="button"
              @click="labelModalOpen = false"
              class="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              aria-label="Close"
            >
              <X class="w-4 h-4" />
            </button>
          </header>

          <form @submit.prevent="submitLabelModal" class="p-5 space-y-4">
            <!-- Live Preview Strip -->
            <div class="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-muted/40 border border-border">
              <span class="text-[11px] font-medium text-muted-foreground">Preview</span>
              <span
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border"
                :style="getLabelPillStyle(labelForm.color, isDark)"
              >
                <span class="w-2 h-2 rounded-full" :style="getSwatchStyle(labelForm.color)"></span>
                <span>{{ labelForm.name.trim() || 'label-name' }}</span>
              </span>
            </div>

            <!-- Label Name -->
            <div>
              <label class="block text-xs font-medium text-foreground mb-1.5">
                Label Name <span class="text-destructive">*</span>
              </label>
              <input
                v-model="labelForm.name"
                type="text"
                placeholder="e.g. vip-lead or enterprise"
                autofocus
                class="w-full px-3 py-2 bg-card border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <p v-if="labelNameError" class="text-[11px] text-destructive mt-1">
                {{ labelNameError }}
              </p>
            </div>

            <!-- Description -->
            <div>
              <label class="block text-xs font-medium text-foreground mb-1.5">
                Description <span class="text-muted-foreground font-normal">(optional)</span>
              </label>
              <input
                v-model="labelForm.description"
                type="text"
                placeholder="Briefly describe when to apply this label"
                class="w-full px-3 py-2 bg-card border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <!-- Color Picker (Presets + Native Picker + Hex Input) -->
            <div>
              <label class="block text-xs font-medium text-foreground mb-1.5">Color</label>
              <div class="grid grid-cols-6 gap-2 mb-2.5">
                <button
                  v-for="preset in LABEL_COLOR_PRESETS"
                  :key="preset.hex"
                  type="button"
                  @click="selectPresetColor(preset.hex)"
                  class="h-7 rounded-lg cursor-pointer transition-transform hover:scale-[1.04] flex items-center justify-center border"
                  :class="
                    labelForm.color === preset.hex
                      ? 'ring-2 ring-primary ring-offset-1 ring-offset-card border-card'
                      : 'border-border/50'
                  "
                  :style="getSwatchStyle(preset.hex)"
                  :title="preset.name"
                >
                  <Check
                    v-if="labelForm.color === preset.hex"
                    class="w-3.5 h-3.5 text-primary-foreground drop-shadow-xs"
                  />
                </button>
              </div>
              <div class="flex items-center gap-2">
                <label
                  class="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/60 hover:bg-muted border border-border rounded-lg text-xs text-foreground cursor-pointer transition-colors shrink-0"
                  title="Pick any custom color"
                >
                  <span
                    class="w-4 h-4 rounded border border-border"
                    :style="getSwatchStyle(labelForm.color)"
                  ></span>
                  <Pipette class="w-3.5 h-3.5 text-muted-foreground" />
                  <span class="text-[11px] font-medium">Custom</span>
                  <input
                    type="color"
                    :value="labelForm.color"
                    @input="handleNativeColorInput"
                    class="sr-only"
                  />
                </label>
                <input
                  v-model="labelForm.hexInput"
                  @input="handleHexInputChange"
                  @blur="normalizeHexOnBlur"
                  type="text"
                  maxlength="7"
                  placeholder="Hex code (e.g. 16BA33)"
                  class="flex-1 px-3 py-1.5 bg-card border border-border rounded-lg font-mono text-xs text-foreground uppercase focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <!-- Category Combobox -->
            <div class="relative">
              <label class="block text-xs font-medium text-foreground mb-1.5">Category</label>
              <button
                type="button"
                @click="categoryDropdownOpen = !categoryDropdownOpen"
                class="w-full flex items-center justify-between px-3 py-2 bg-card border border-border rounded-xl text-xs text-foreground hover:bg-muted/40 cursor-pointer transition-colors"
              >
                <span>{{ getCategoryName(labelForm.categoryId) }}</span>
                <ChevronDown class="w-3.5 h-3.5 text-muted-foreground" />
              </button>

              <div
                v-if="categoryDropdownOpen"
                class="absolute left-0 right-0 mt-1 bg-popover border border-border rounded-xl shadow-lg z-20 overflow-hidden"
              >
                <div class="p-2 border-b border-border">
                  <input
                    v-model="categorySearchQuery"
                    type="text"
                    placeholder="Search or create category..."
                    class="w-full px-2.5 py-1.5 bg-background border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div class="max-h-44 overflow-y-auto p-1">
                  <button
                    type="button"
                    @click="selectCategoryOption(null)"
                    class="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-left hover:bg-muted cursor-pointer"
                    :class="labelForm.categoryId === null ? 'text-primary font-semibold' : 'text-foreground'"
                  >
                    <span>No Category</span>
                    <Check v-if="labelForm.categoryId === null" class="w-3.5 h-3.5" />
                  </button>
                  <button
                    v-for="cat in filteredCategoryOptions"
                    :key="cat.id"
                    type="button"
                    @click="selectCategoryOption(cat.id)"
                    class="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-left hover:bg-muted cursor-pointer"
                    :class="labelForm.categoryId === cat.id ? 'text-primary font-semibold' : 'text-foreground'"
                  >
                    <span class="truncate">{{ cat.name }}</span>
                    <Check v-if="labelForm.categoryId === cat.id" class="w-3.5 h-3.5 shrink-0" />
                  </button>
                  <button
                    v-if="canQuickCreateCategory"
                    type="button"
                    @click="quickCreateAndSelectCategory"
                    class="w-full flex items-center gap-1.5 px-2.5 py-1.5 mt-1 rounded-lg text-xs text-primary font-medium hover:bg-primary/10 cursor-pointer border-t border-border"
                  >
                    <Plus class="w-3.5 h-3.5" />
                    <span>Create "{{ categorySearchQuery.trim() }}"</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Show Label on Sidebar -->
            <label class="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
              <input
                v-model="labelForm.showOnSidebar"
                type="checkbox"
                class="w-4 h-4 rounded border-border accent-primary cursor-pointer"
              />
              <span class="text-xs text-foreground font-medium">Show label on sidebar</span>
            </label>

            <footer class="pt-3 border-t border-border flex items-center justify-end gap-2">
              <button
                type="button"
                @click="labelModalOpen = false"
                class="px-4 py-2 border border-border bg-card hover:bg-muted text-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="!canSaveLabel"
                class="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer shadow-xs disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                {{ editingLabelId ? 'Update' : 'Create' }}
              </button>
            </footer>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- ══════════════ MODAL: ADD / EDIT CATEGORY ══════════════ -->
    <Teleport to="body">
      <div
        v-if="categoryModalOpen"
        class="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs animate-fade-in"
        @click.self="categoryModalOpen = false"
      >
        <div
          role="dialog"
          aria-modal="true"
          class="bg-card border border-border rounded-2xl w-full max-w-sm shadow-xl overflow-hidden"
        >
          <header class="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 class="text-sm font-semibold text-foreground">
              {{ editingCategoryId ? 'Edit Category' : 'Add Category' }}
            </h3>
            <button
              type="button"
              @click="categoryModalOpen = false"
              class="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              aria-label="Close"
            >
              <X class="w-4 h-4" />
            </button>
          </header>
          <form @submit.prevent="submitCategoryModal" class="p-5 space-y-4">
            <div>
              <label class="block text-xs font-medium text-foreground mb-1.5">
                Category Name <span class="text-destructive">*</span>
              </label>
              <input
                v-model="categoryForm.name"
                type="text"
                placeholder="e.g. Region or Campaign"
                autofocus
                class="w-full px-3 py-2 bg-card border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <p v-if="categoryNameError" class="text-[11px] text-destructive mt-1">
                {{ categoryNameError }}
              </p>
            </div>
            <div>
              <label class="block text-xs font-medium text-foreground mb-1.5">
                Description <span class="text-muted-foreground font-normal">(optional)</span>
              </label>
              <input
                v-model="categoryForm.description"
                type="text"
                placeholder="What labels belong in this group?"
                class="w-full px-3 py-2 bg-card border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <footer class="pt-3 border-t border-border flex items-center justify-end gap-2">
              <button
                type="button"
                @click="categoryModalOpen = false"
                class="px-4 py-2 border border-border bg-card hover:bg-muted text-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="!canSaveCategory"
                class="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer shadow-xs disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                {{ editingCategoryId ? 'Update' : 'Create' }}
              </button>
            </footer>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- ══════════════ MODAL: CONFIRM DELETE ══════════════ -->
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
            <h3 class="text-sm font-semibold text-foreground">
              Delete {{ deleteTarget.kind === 'label' ? 'Label' : 'Category' }}?
            </h3>
            <p class="text-xs text-muted-foreground mt-1.5 leading-relaxed">
              <template v-if="deleteTarget.kind === 'label'">
                Are you sure you want to delete
                <strong class="text-foreground">{{ deleteTarget.name }}</strong>? This cannot be undone.
              </template>
              <template v-else>
                Are you sure you want to delete
                <strong class="text-foreground">{{ deleteTarget.name }}</strong>?
                <span v-if="deleteTarget.count > 0">
                  Its {{ deleteTarget.count }} label(s) will be moved to
                  <strong class="text-foreground">No Category</strong>.
                </span>
              </template>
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
              @click="executeDelete"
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
