<template>
  <div class="space-y-6">
    <!-- MODE 1: FLOW OVERVIEW -->
    <template v-if="!editingFlow">
      <!-- Enable Guided Flow Card -->
      <section class="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-xs">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h3 class="text-sm font-semibold text-foreground">Enable Guided Flow Widget</h3>
            <p class="text-xs text-muted-foreground mt-0.5">
              Guide visitors through structured interactive buttons and qualification forms before routing to an agent.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="draft.guidedFlow.enabled"
            aria-label="Enable Guided Flow Widget"
            @click="draft.guidedFlow.enabled = !draft.guidedFlow.enabled"
            class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
            :class="draft.guidedFlow.enabled ? 'bg-primary' : 'bg-muted'"
          >
            <span
              class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-card shadow-xs transition"
              :class="draft.guidedFlow.enabled ? 'translate-x-4' : 'translate-x-0'"
            />
          </button>
        </div>

        <div class="flex items-start gap-2.5 p-3.5 rounded-xl bg-info/10 border border-info/20 text-xs text-info">
          <Info class="w-4 h-4 shrink-0 mt-0.5" />
          <span>When enabled, visitors interact via guided buttons instead of free-text chat until handed off.</span>
        </div>
      </section>

      <!-- Your Flows List -->
      <section class="bg-card border border-border rounded-2xl overflow-hidden shadow-xs">
        <div class="px-6 py-4 border-b border-border bg-muted/40 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-semibold text-foreground">Your Flows</h3>
            <p class="text-[11px] text-muted-foreground mt-0.5">
              {{ draft.guidedFlow.flows.length }} flow{{ draft.guidedFlow.flows.length === 1 ? '' : 's' }} configured for this inbox.
            </p>
          </div>
          <button
            type="button"
            @click="createNewFlow"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer shadow-xs transition-colors"
          >
            <Plus class="w-3.5 h-3.5" />
            Create New Flow
          </button>
        </div>

        <div v-if="draft.guidedFlow.flows.length > 0" class="divide-y divide-border">
          <div
            v-for="flow in draft.guidedFlow.flows"
            :key="flow.id"
            class="px-6 py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 hover:bg-muted/30 transition-colors"
          >
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <GitBranch class="w-4 h-4" />
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-xs font-semibold text-foreground truncate">{{ flow.name }}</span>
                  <span
                    class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    :class="flow.status === 'active' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'"
                  >
                    {{ flow.status === 'active' ? 'Active' : 'Draft' }}
                  </span>
                </div>
                <p class="text-[11px] text-muted-foreground mt-0.5">
                  {{ flow.nodes.length }} nodes • Updated {{ flow.updatedAt }}
                </p>
              </div>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                @click="openFlowEditor(flow)"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground cursor-pointer transition-colors"
              >
                <Pencil class="w-3.5 h-3.5 text-muted-foreground" />
                Edit Flow
              </button>
              <button
                type="button"
                aria-label="Duplicate flow"
                title="Duplicate flow"
                @click="duplicateFlow(flow)"
                class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
              >
                <Copy class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Delete flow"
                title="Delete flow"
                @click="deleteFlow(flow.id)"
                class="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-colors"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div v-else class="p-10 text-center space-y-2">
          <GitBranch class="w-8 h-8 text-muted-foreground mx-auto" />
          <div class="text-xs font-semibold text-foreground">No guided flows yet</div>
          <p class="text-[11px] text-muted-foreground max-w-sm mx-auto">
            Create your first visual flow to triage inquiries, collect contact details, and hand off leads automatically.
          </p>
        </div>
      </section>
    </template>

    <!-- MODE 2: VISUAL FLOW BUILDER -->
    <template v-else>
      <div class="bg-card border border-border rounded-2xl overflow-hidden shadow-xs">
        <!-- Builder Top Bar -->
        <div class="px-4 py-3 border-b border-border bg-muted/40 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Back to flows list"
              @click="requestExitEditor"
              class="p-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <ArrowLeft class="w-4 h-4" />
            </button>
            <input
              v-model="editingFlow.name"
              type="text"
              aria-label="Flow name"
              class="text-xs font-bold text-foreground bg-card border border-input rounded-lg px-2.5 py-1.5 w-52 focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <span class="text-[11px] text-muted-foreground hidden sm:inline">
              {{ editingFlow.nodes.length }} nodes • {{ totalConnections }} connections
            </span>
            <span
              v-if="isFlowDirty"
              class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-warning/15 text-warning"
            >
              Unsaved changes
            </span>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="autoLayoutNodes"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium text-foreground cursor-pointer"
            >
              <LayoutGrid class="w-3.5 h-3.5 text-muted-foreground" />
              Auto-layout
            </button>
            <button
              type="button"
              @click="requestExitEditor"
              class="px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-muted-foreground cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              @click="saveEditingFlow"
              class="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer shadow-xs"
            >
              Save Flow
            </button>
          </div>
        </div>

        <!-- 3-Pane Builder Workspace -->
        <div class="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
          <!-- Left Palette (5 Node Types) -->
          <div class="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-border p-4 space-y-2.5 bg-muted/20">
            <div class="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Add Node
            </div>
            <button
              v-for="item in NODE_PALETTE"
              :key="item.type"
              type="button"
              @click="addNode(item.type)"
              class="w-full p-2.5 rounded-xl border border-border bg-card hover:border-primary/50 hover:bg-primary/5 text-left flex items-start gap-2.5 cursor-pointer transition-colors"
            >
              <div
                class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                :class="[item.bg, item.text]"
              >
                <component :is="item.icon" class="w-3.5 h-3.5" />
              </div>
              <div class="min-w-0">
                <div class="text-xs font-semibold text-foreground">{{ item.label }}</div>
                <div class="text-[10px] text-muted-foreground leading-snug">{{ item.desc }}</div>
              </div>
            </button>
          </div>

          <!-- Center Visual Canvas (Draggable Background Panning + Visible SVG Connectors) -->
          <div
            ref="canvasRef"
            class="lg:col-span-6 relative overflow-hidden bg-muted/15 min-h-[460px] select-none touch-none"
            :class="isPanning ? 'cursor-grabbing' : 'cursor-grab'"
            :style="canvasGridStyle"
            @pointerdown="onCanvasPointerDown"
            @pointermove="onCanvasPointerMove"
            @pointerup="onCanvasPointerUp"
            @pointercancel="onCanvasPointerUp"
            @pointerleave="onCanvasPointerUp"
          >
            <!-- Subtle Helper Hint -->
            <div class="absolute top-3 left-3 z-20 pointer-events-none inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card/90 border border-border text-[10px] font-medium text-muted-foreground shadow-xs backdrop-blur-xs">
              <Move class="w-3 h-3 text-primary" />
              Drag background to pan • Drag nodes to move
            </div>

            <!-- Floating Zoom & Reset Controls -->
            <div
              class="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 p-1 rounded-xl bg-card/95 border border-border shadow-sm backdrop-blur-xs"
              @pointerdown.stop
            >
              <button
                type="button"
                aria-label="Zoom out"
                title="Zoom out"
                @click="adjustZoom(-0.1)"
                class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
              >
                <Minus class="w-3.5 h-3.5" />
              </button>
              <span class="px-1.5 text-[11px] font-semibold text-foreground tabular-nums min-w-[40px] text-center">
                {{ Math.round(zoom * 100) }}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                title="Zoom in"
                @click="adjustZoom(0.1)"
                class="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
              >
                <Plus class="w-3.5 h-3.5" />
              </button>
              <div class="w-px h-4 bg-border mx-0.5" />
              <button
                type="button"
                aria-label="Reset view"
                title="Reset view"
                @click="resetView"
                class="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 cursor-pointer transition-colors"
              >
                <LocateFixed class="w-3.5 h-3.5" />
              </button>
            </div>

            <!-- Transformed World Layer -->
            <div
              class="absolute top-0 left-0 origin-top-left"
              :style="{ transform: `translate(${panX}px, ${panY}px) scale(${zoom})` }"
            >
              <!-- Unclipped SVG Connecting Lines -->
              <svg
                width="1"
                height="1"
                class="absolute top-0 left-0 overflow-visible pointer-events-none z-0"
              >
                <defs>
                  <marker
                    id="flow-arrow"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6.5"
                    markerHeight="6.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" class="fill-primary/70" />
                  </marker>
                  <marker
                    id="flow-arrow-active"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" class="fill-primary" />
                  </marker>
                </defs>

                <g v-for="edge in flowEdges" :key="edge.id">
                  <!-- Soft halo for readability across grids/cards -->
                  <path
                    :d="edge.path"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="6"
                    stroke-linecap="round"
                    class="text-background/70"
                  />
                  <!-- Main flow curve -->
                  <path
                    :d="edge.path"
                    fill="none"
                    stroke="currentColor"
                    :stroke-width="edge.isHighlighted ? 2.75 : 2.25"
                    stroke-linecap="round"
                    :class="edge.isHighlighted ? 'text-primary' : 'text-primary/65'"
                    :marker-end="edge.isHighlighted ? 'url(#flow-arrow-active)' : 'url(#flow-arrow)'"
                  />
                  <!-- Origin port dot -->
                  <circle
                    :cx="edge.fromX"
                    :cy="edge.fromY"
                    r="3.5"
                    :class="edge.isHighlighted ? 'fill-primary' : 'fill-primary/75'"
                  />
                </g>
              </svg>

              <!-- Optional Branch Labels on Menu Edges -->
              <div
                v-for="edge in flowEdges.filter((e) => e.label)"
                :key="`lbl-${edge.id}`"
                class="absolute z-10 pointer-events-none -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full border text-[10px] font-semibold whitespace-nowrap shadow-xs"
                :class="
                  edge.isHighlighted
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card text-foreground border-border'
                "
                :style="{ left: `${edge.midX}px`, top: `${edge.midY}px` }"
              >
                {{ edge.label }}
              </div>

              <!-- Draggable Node Cards -->
              <div
                v-for="node in editingFlow.nodes"
                :key="node.id"
                @pointerdown.stop="startDragNode($event, node)"
                @click.stop="selectedNodeId = node.id"
                class="absolute z-10 w-[210px] rounded-xl border-2 bg-card p-3 shadow-xs cursor-grab active:cursor-grabbing transition-shadow"
                :class="
                  selectedNodeId === node.id
                    ? 'border-primary shadow-md'
                    : 'border-border hover:border-primary/40'
                "
                :style="{ left: `${node.x}px`, top: `${node.y}px` }"
              >
                <!-- Left Input Port Handle -->
                <span
                  v-if="node.type !== 'start'"
                  class="absolute -left-[6px] top-[46px] w-2.5 h-2.5 rounded-full border-2 border-primary bg-card pointer-events-none"
                />
                <!-- Right Output Port Handle (non-menu, non-end nodes) -->
                <span
                  v-if="node.type !== 'end' && node.type !== 'menu'"
                  class="absolute -right-[6px] top-[46px] w-2.5 h-2.5 rounded-full border-2 border-primary bg-card pointer-events-none"
                />

                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold"
                    :class="[getNodeMeta(node.type).bg, getNodeMeta(node.type).text]"
                  >
                    <component :is="getNodeMeta(node.type).icon" class="w-3 h-3" />
                    {{ getNodeMeta(node.type).label }}
                  </span>
                </div>
                <div class="text-xs font-semibold text-foreground truncate">{{ node.title }}</div>
                <p class="text-[11px] text-muted-foreground line-clamp-2 mt-0.5 leading-snug">
                  {{ node.message }}
                </p>
                <div v-if="node.type === 'menu' && node.options?.length" class="mt-2 space-y-1">
                  <div
                    v-for="opt in node.options"
                    :key="opt.id"
                    class="relative px-2 py-1 rounded-md bg-muted/60 border border-border text-[10px] font-medium text-foreground flex items-center justify-between gap-1.5"
                  >
                    <span class="truncate">{{ opt.label }}</span>
                    <span
                      class="w-2 h-2 rounded-full shrink-0"
                      :class="opt.targetNodeId ? 'bg-primary' : 'bg-muted-foreground/40'"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Node Inspector -->
          <div class="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-border p-4 bg-card space-y-4">
            <template v-if="selectedNode">
              <div class="flex items-center justify-between border-b border-border pb-2.5">
                <span class="text-xs font-bold text-foreground">Node Inspector</span>
                <button
                  v-if="selectedNode.type !== 'start'"
                  type="button"
                  aria-label="Delete selected node"
                  @click="deleteSelectedNode"
                  class="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <div class="space-y-1.5">
                <label class="block text-[11px] font-semibold text-foreground">Title</label>
                <input
                  v-model="selectedNode.title"
                  type="text"
                  class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground"
                />
              </div>

              <div class="space-y-1.5">
                <label class="block text-[11px] font-semibold text-foreground">Message</label>
                <textarea
                  v-model="selectedNode.message"
                  rows="3"
                  class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground resize-none"
                />
              </div>

              <!-- Menu Options -->
              <div v-if="selectedNode.type === 'menu'" class="space-y-2">
                <div class="flex items-center justify-between">
                  <label class="text-[11px] font-semibold text-foreground">Button Options</label>
                  <button
                    type="button"
                    @click="addMenuOption"
                    class="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    + Add option
                  </button>
                </div>
                <div
                  v-for="opt in selectedNode.options"
                  :key="opt.id"
                  class="p-2.5 rounded-lg bg-muted/40 border border-border space-y-1.5"
                >
                  <div class="flex items-center gap-1.5">
                    <input
                      v-model="opt.label"
                      type="text"
                      placeholder="Button label"
                      class="flex-1 px-2 py-1 text-xs bg-card border border-input rounded-md text-foreground"
                    />
                    <button
                      type="button"
                      aria-label="Remove option"
                      @click="removeMenuOption(opt.id)"
                      class="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <X class="w-3 h-3" />
                    </button>
                  </div>
                  <select
                    v-model="opt.targetNodeId"
                    class="w-full px-2 py-1 text-[11px] bg-card border border-input rounded-md text-foreground"
                  >
                    <option :value="null">No next step</option>
                    <option
                      v-for="target in otherNodes"
                      :key="target.id"
                      :value="target.id"
                    >
                      → {{ target.title }}
                    </option>
                  </select>
                </div>
              </div>

              <!-- Input Node Fields -->
              <div v-else-if="selectedNode.type === 'input'" class="space-y-2.5">
                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-foreground">Input Label</label>
                  <input
                    v-model="selectedNode.inputFieldLabel"
                    type="text"
                    class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground"
                  />
                </div>
                <div class="space-y-1">
                  <label class="block text-[11px] font-semibold text-foreground">Next Node</label>
                  <select
                    v-model="selectedNode.nextNodeId"
                    class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground"
                  >
                    <option :value="null">None</option>
                    <option v-for="target in otherNodes" :key="target.id" :value="target.id">
                      → {{ target.title }}
                    </option>
                  </select>
                </div>
              </div>

              <!-- End Node Handoff -->
              <div v-else-if="selectedNode.type === 'end'" class="space-y-1.5">
                <label class="block text-[11px] font-semibold text-foreground">Completion Action</label>
                <select
                  v-model="selectedNode.handoffMode"
                  class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground"
                >
                  <option value="agent">Hand off to Human Agent</option>
                  <option value="ai">Hand off to AI Assistant</option>
                  <option value="resolve">End &amp; Resolve Flow</option>
                </select>
              </div>

              <!-- Start / Contact Form Next Node -->
              <div v-else class="space-y-1.5">
                <label class="block text-[11px] font-semibold text-foreground">Next Node</label>
                <select
                  v-model="selectedNode.nextNodeId"
                  class="w-full px-2.5 py-1.5 text-xs bg-card border border-input rounded-lg text-foreground"
                >
                  <option :value="null">None</option>
                  <option v-for="target in otherNodes" :key="target.id" :value="target.id">
                    → {{ target.title }}
                  </option>
                </select>
              </div>
            </template>

            <div v-else class="py-12 text-center text-xs text-muted-foreground">
              Select a node on the canvas to edit its message and connections.
            </div>
          </div>
        </div>
      </div>

      <!-- Discard Changes Confirmation Modal (only shown when actually dirty!) -->
      <div
        v-if="showDiscardConfirm"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs"
        @keydown.escape="showDiscardConfirm = false"
      >
        <div class="bg-card border border-border rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-xl">
          <div class="space-y-1">
            <h4 class="text-sm font-semibold text-foreground">Discard unsaved flow edits?</h4>
            <p class="text-xs text-muted-foreground">
              You have made changes to "{{ editingFlow.name }}". Leaving now will discard them.
            </p>
          </div>
          <div class="flex justify-end gap-2">
            <button
              type="button"
              @click="showDiscardConfirm = false"
              class="px-3.5 py-1.5 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
            >
              Keep Editing
            </button>
            <button
              type="button"
              @click="confirmDiscardExit"
              class="px-3.5 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-semibold cursor-pointer"
            >
              Discard Changes
            </button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Copy,
  GitBranch,
  Info,
  LayoutGrid,
  ListChecks,
  LocateFixed,
  Minus,
  Move,
  Pencil,
  Play,
  Plus,
  TextCursorInput,
  Trash2,
  X,
} from 'lucide-vue-next';
import type { GuidedFlow, GuidedFlowNode, GuidedFlowNodeType, InboxItem } from '@/types/inboxes';

const props = defineProps<{
  draft: InboxItem;
}>();

const NODE_PALETTE = [
  {
    type: 'start' as const,
    label: 'Start Node',
    desc: 'Entry greeting when flow begins.',
    icon: Play,
    bg: 'bg-success/15',
    text: 'text-success',
  },
  {
    type: 'menu' as const,
    label: 'Menu Node',
    desc: 'Clickable button options.',
    icon: ListChecks,
    bg: 'bg-info/15',
    text: 'text-info',
  },
  {
    type: 'input' as const,
    label: 'Input Node',
    desc: 'Collect text or email response.',
    icon: TextCursorInput,
    bg: 'bg-tag-3',
    text: 'text-tag-3-foreground',
  },
  {
    type: 'contact_form' as const,
    label: 'Contact Form',
    desc: 'Collect name, email & phone.',
    icon: ClipboardList,
    bg: 'bg-tag-4',
    text: 'text-tag-4-foreground',
  },
  {
    type: 'end' as const,
    label: 'End Node',
    desc: 'Resolve or hand off to agent/AI.',
    icon: CheckCircle2,
    bg: 'bg-destructive/15',
    text: 'text-destructive',
  },
];

function getNodeMeta(type: GuidedFlowNodeType) {
  return NODE_PALETTE.find((n) => n.type === type) || NODE_PALETTE[0];
}

const editingFlow = ref<GuidedFlow | null>(null);
const initialFlowSnapshot = ref<string>('');
const isCreatingNew = ref(false);
const selectedNodeId = ref<string | null>(null);
const showDiscardConfirm = ref(false);

const isFlowDirty = computed(() => {
  if (!editingFlow.value) return false;
  return JSON.stringify(editingFlow.value) !== initialFlowSnapshot.value;
});

const selectedNode = computed<GuidedFlowNode | null>(() => {
  if (!editingFlow.value || !selectedNodeId.value) return null;
  return editingFlow.value.nodes.find((n) => n.id === selectedNodeId.value) || null;
});

const otherNodes = computed(() => {
  if (!editingFlow.value || !selectedNodeId.value) return [];
  return editingFlow.value.nodes.filter((n) => n.id !== selectedNodeId.value);
});

const flowEdges = computed(() => {
  if (!editingFlow.value) return [];
  const nodeMap = new Map(editingFlow.value.nodes.map((n) => [n.id, n]));
  const edges: {
    id: string;
    path: string;
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    midX: number;
    midY: number;
    label?: string;
    isHighlighted: boolean;
  }[] = [];

  for (const node of editingFlow.value.nodes) {
    const connections: { targetId: string; label?: string; fromYOffset: number }[] = [];
    if (node.type === 'menu' && node.options) {
      node.options.forEach((o, idx) => {
        if (o.targetNodeId) {
          connections.push({
            targetId: o.targetNodeId,
            label: o.label,
            fromYOffset: 108 + idx * 28,
          });
        }
      });
    } else if (node.nextNodeId) {
      connections.push({ targetId: node.nextNodeId, fromYOffset: 51 });
    }

    connections.forEach((conn, idx) => {
      const target = nodeMap.get(conn.targetId);
      if (!target) return;
      const fromX = node.x + 210;
      const fromY = node.y + conn.fromYOffset;
      const toX = target.x - 4;
      const toY = target.y + 51;
      const dx = Math.max(56, Math.abs(toX - fromX) * 0.5);
      const c1x = fromX + dx;
      const c2x = toX - dx;
      const midX = (fromX + toX) / 2;
      const midY = (fromY + toY) / 2;
      const isHighlighted =
        selectedNodeId.value === node.id || selectedNodeId.value === target.id;
      edges.push({
        id: `${node.id}-${target.id}-${idx}`,
        path: `M ${fromX} ${fromY} C ${c1x} ${fromY}, ${c2x} ${toY}, ${toX} ${toY}`,
        fromX,
        fromY,
        toX,
        toY,
        midX,
        midY,
        label: conn.label,
        isHighlighted,
      });
    });
  }
  return edges;
});

const totalConnections = computed(() => flowEdges.value.length);

function openFlowEditor(flow: GuidedFlow) {
  const clone: GuidedFlow = JSON.parse(JSON.stringify(flow));
  editingFlow.value = clone;
  initialFlowSnapshot.value = JSON.stringify(clone);
  isCreatingNew.value = false;
  selectedNodeId.value = clone.nodes[0]?.id || null;
  resetView();
}

function createNewFlow() {
  const fresh: GuidedFlow = {
    id: `flow-${Date.now().toString(36)}`,
    name: 'Untitled Guided Flow',
    status: 'draft',
    updatedAt: new Date().toISOString().slice(0, 10),
    nodes: [
      {
        id: 'node-start',
        type: 'start',
        title: 'Start Greeting',
        message: 'Hi! Select an option below to get started.',
        x: 48,
        y: 130,
        nextNodeId: null,
      },
    ],
  };
  editingFlow.value = fresh;
  initialFlowSnapshot.value = JSON.stringify(fresh);
  isCreatingNew.value = true;
  selectedNodeId.value = fresh.nodes[0].id;
  resetView();
}

function requestExitEditor() {
  if (isFlowDirty.value) {
    showDiscardConfirm.value = true;
  } else {
    editingFlow.value = null;
  }
}

function confirmDiscardExit() {
  showDiscardConfirm.value = false;
  editingFlow.value = null;
}

function saveEditingFlow() {
  if (!editingFlow.value) return;
  editingFlow.value.updatedAt = new Date().toISOString().slice(0, 10);
  editingFlow.value.status = 'active';
  const saved: GuidedFlow = JSON.parse(JSON.stringify(editingFlow.value));
  const idx = props.draft.guidedFlow.flows.findIndex((f) => f.id === saved.id);
  if (idx !== -1) {
    props.draft.guidedFlow.flows[idx] = saved;
  } else {
    props.draft.guidedFlow.flows.unshift(saved);
  }
  editingFlow.value = null;
}

function duplicateFlow(flow: GuidedFlow) {
  const copy: GuidedFlow = JSON.parse(JSON.stringify(flow));
  copy.id = `flow-${Date.now().toString(36)}`;
  copy.name = `${flow.name} (Copy)`;
  copy.status = 'draft';
  props.draft.guidedFlow.flows.unshift(copy);
}

function deleteFlow(id: string) {
  props.draft.guidedFlow.flows = props.draft.guidedFlow.flows.filter((f) => f.id !== id);
}

function addNode(type: GuidedFlowNodeType) {
  if (!editingFlow.value) return;
  const count = editingFlow.value.nodes.length;
  const newNode: GuidedFlowNode = {
    id: `node-${Date.now().toString(36)}`,
    type,
    title: getNodeMeta(type).label,
    message:
      type === 'menu'
        ? 'Please select an option:'
        : type === 'contact_form'
          ? 'Please share your contact details.'
          : type === 'end'
            ? 'Thank you! Connecting you now.'
            : 'Enter your message here.',
    x: 60 + (count % 4) * 240,
    y: 50 + Math.floor(count / 4) * 180,
    options:
      type === 'menu'
        ? [
            { id: `opt-${Date.now()}-1`, label: 'Option 1', targetNodeId: null },
            { id: `opt-${Date.now()}-2`, label: 'Option 2', targetNodeId: null },
          ]
        : undefined,
    inputFieldLabel: type === 'input' ? 'Your Response' : undefined,
    nextNodeId: null,
    handoffMode: type === 'end' ? 'agent' : undefined,
  };
  editingFlow.value.nodes.push(newNode);
  selectedNodeId.value = newNode.id;
}

function deleteSelectedNode() {
  if (!editingFlow.value || !selectedNodeId.value) return;
  const idToRemove = selectedNodeId.value;
  editingFlow.value.nodes = editingFlow.value.nodes.filter((n) => n.id !== idToRemove);
  editingFlow.value.nodes.forEach((n) => {
    if (n.nextNodeId === idToRemove) n.nextNodeId = null;
    if (n.options) {
      n.options.forEach((o) => {
        if (o.targetNodeId === idToRemove) o.targetNodeId = null;
      });
    }
  });
  selectedNodeId.value = editingFlow.value.nodes[0]?.id || null;
}

function addMenuOption() {
  if (!selectedNode.value || selectedNode.value.type !== 'menu') return;
  if (!selectedNode.value.options) selectedNode.value.options = [];
  selectedNode.value.options.push({
    id: `opt-${Date.now().toString(36)}`,
    label: `Option ${selectedNode.value.options.length + 1}`,
    targetNodeId: null,
  });
}

function removeMenuOption(optId: string) {
  if (!selectedNode.value?.options) return;
  selectedNode.value.options = selectedNode.value.options.filter((o) => o.id !== optId);
}

function autoLayoutNodes() {
  if (!editingFlow.value) return;
  editingFlow.value.nodes.forEach((node, idx) => {
    node.x = 40 + (idx % 3) * 300;
    node.y = 60 + Math.floor(idx / 3) * 200;
  });
  resetView();
}

// Canvas Pan, Zoom & Node Dragging State
const canvasRef = ref<HTMLElement | null>(null);
const panX = ref(0);
const panY = ref(0);
const zoom = ref(1);
const isPanning = ref(false);
const panOrigin = ref({ startX: 0, startY: 0, initialPanX: 0, initialPanY: 0 });
const draggingNode = ref<{ node: GuidedFlowNode; offsetX: number; offsetY: number } | null>(null);

const canvasGridStyle = computed(() => {
  const spacing = 22 * zoom.value;
  return {
    backgroundImage: 'radial-gradient(var(--border) 1.25px, transparent 1.25px)',
    backgroundSize: `${spacing}px ${spacing}px`,
    backgroundPosition: `${panX.value}px ${panY.value}px`,
  };
});

function adjustZoom(delta: number) {
  zoom.value = Math.min(1.5, Math.max(0.5, Math.round((zoom.value + delta) * 10) / 10));
}

function resetView() {
  panX.value = 0;
  panY.value = 0;
  zoom.value = 1;
}

function onCanvasPointerDown(e: PointerEvent) {
  if (e.button !== 0) return;
  isPanning.value = true;
  panOrigin.value = {
    startX: e.clientX,
    startY: e.clientY,
    initialPanX: panX.value,
    initialPanY: panY.value,
  };
}

function startDragNode(e: PointerEvent, node: GuidedFlowNode) {
  if (!canvasRef.value) return;
  const rect = canvasRef.value.getBoundingClientRect();
  const worldX = (e.clientX - rect.left - panX.value) / zoom.value;
  const worldY = (e.clientY - rect.top - panY.value) / zoom.value;
  draggingNode.value = {
    node,
    offsetX: worldX - node.x,
    offsetY: worldY - node.y,
  };
  selectedNodeId.value = node.id;
}

function onCanvasPointerMove(e: PointerEvent) {
  if (draggingNode.value && canvasRef.value) {
    const rect = canvasRef.value.getBoundingClientRect();
    const worldX = (e.clientX - rect.left - panX.value) / zoom.value;
    const worldY = (e.clientY - rect.top - panY.value) / zoom.value;
    draggingNode.value.node.x = Math.round(worldX - draggingNode.value.offsetX);
    draggingNode.value.node.y = Math.round(worldY - draggingNode.value.offsetY);
    return;
  }
  if (isPanning.value) {
    panX.value = Math.round(panOrigin.value.initialPanX + (e.clientX - panOrigin.value.startX));
    panY.value = Math.round(panOrigin.value.initialPanY + (e.clientY - panOrigin.value.startY));
  }
}

function onCanvasPointerUp() {
  draggingNode.value = null;
  isPanning.value = false;
}
</script>
