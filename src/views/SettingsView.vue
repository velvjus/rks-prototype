<template>
 <div class="h-full flex flex-col bg-background overflow-hidden text-sm">
 <div class="flex-1 flex overflow-hidden">

 <!-- ═══════════════════ MAIN CONTENT CANVAS ═══════════════════ -->
 <main class="flex-1 overflow-y-auto bg-background">

 <!-- ══════════════ HUB: SETTINGS CATEGORY TABS & CARD GRID (LIVE SITE LAYOUT) ══════════════ -->
 <div v-if="activeTab === 'hub'" class="animate-fade-in">
 <!-- Page Header Banner -->
 <div class="bg-card border-b border-border px-8 py-5">
 <div class="max-w-6xl mx-auto">
 <h1 class="text-xl font-bold text-foreground tracking-tight">Settings</h1>
 <p class="text-xs text-muted-foreground mt-1">Manage your workspace, integrations, automation and account</p>
 </div>
 </div>

 <!-- Category Tabs + Cards -->
 <div class="max-w-6xl mx-auto px-8 py-6 space-y-6">
 <!-- Segmented Category Tab Bar -->
 <div
 data-help-id="settings-sidebar"
 role="tablist"
 aria-label="Settings categories"
 class="inline-flex flex-wrap items-center gap-1 p-1 bg-muted/80 border border-border/60 rounded-xl"
 >
 <button
 v-for="group in settingsGroups"
 :key="group.id"
 role="tab"
 :aria-selected="activeCategory === group.id"
 @click="selectCategory(group.id)"
 class="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs transition-all cursor-pointer"
 :class="activeCategory === group.id
 ? 'bg-card text-primary font-semibold shadow-xs'
 : 'text-muted-foreground hover:text-foreground font-medium'"
 >
 <component :is="group.icon" class="w-3.5 h-3.5 shrink-0" />
 <span>{{ group.title }}</span>
 <span
 class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums leading-none"
 :class="activeCategory === group.id
 ? 'bg-primary/10 text-primary'
 : 'bg-background/80 text-muted-foreground'"
 >
 {{ group.items.length }}
 </span>
 </button>
 </div>

 <!-- 3-Column Settings Card Grid -->
 <div v-if="currentCategoryGroup" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
 <button
 v-for="item in currentCategoryGroup.items"
 :key="item.id"
 type="button"
 @click="switchTab(item.id)"
 class="group relative bg-card border border-border hover:border-primary/60 hover:bg-primary/[0.02] hover:shadow-xs rounded-xl p-5 text-left transition-all duration-150 cursor-pointer flex flex-col"
 >
 <div class="flex items-start justify-between gap-2 w-full">
 <div
 class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-[1.03]"
 :class="item.iconTone"
 >
 <component :is="item.icon" class="w-5 h-5" />
 </div>
 <ArrowRight class="w-4 h-4 text-primary opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shrink-0 mt-1" />
 </div>
 <div class="mt-4 flex items-center gap-2">
 <h3 class="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
 {{ item.name }}
 </h3>
 <span v-if="item.badge" class="text-[10px] font-semibold bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
 {{ item.badge }}
 </span>
 </div>
 <p class="text-xs text-muted-foreground mt-1 leading-relaxed">
 {{ item.description }}
 </p>
 </button>
 </div>
 </div>
 </div>

 <!-- ══════════════ SUB-PAGE CONTENT WRAPPER ══════════════ -->
 <div
 v-else
 class="mx-auto px-8 py-6 space-y-6 transition-all"
 :class="['inboxes', 'labels', 'custom-attributes', 'canned-responses'].includes(activeTab) ? 'max-w-6xl' : 'max-w-5xl'"
 >
 <!-- Back to Settings Breadcrumb (hidden when nested inside an Inbox detail/wizard) -->
 <div
 v-if="!(activeTab === 'inboxes' && route.query.inbox)"
 class="flex items-center gap-2 text-xs"
 >
 <button
 type="button"
 @click="backToHub"
 class="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
 >
 <ArrowLeft class="w-3.5 h-3.5" />
 <span>Settings</span>
 </button>
 <span class="text-muted-foreground/40">/</span>
 <span class="text-muted-foreground">{{ activeItemMeta?.categoryName || 'Workspace' }}</span>
 <span class="text-muted-foreground/40">/</span>
 <span class="font-semibold text-foreground">{{ activeItemMeta?.name || activeTab }}</span>
 </div>

 <!-- ══════════════ TAB: AI ASSISTANTS ══════════════ -->
 <div v-if="activeTab === 'ai-assistants'" class="space-y-6">
 <AIAssistantsTab @toast="addToast" />
 </div>

 <!-- ══════════════ TAB: AI TRAINING HUB ══════════════ -->
 <div v-if="activeTab === 'ai-training'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">AI Training Hub</h1>
 <p class="text-xs text-muted-foreground mt-1">Train your AI on product guides, pricing sheets, and internal SOPs.</p>
 </div>
 <button
 @click="loadDemoFiles"
 class="inline-flex items-center gap-2 px-3 py-1.5 bg-warning/100 text-primary-foreground font-medium text-xs rounded-lg opacity-0 pointer-events-none"
 >
 <Play class="w-3.5 h-3.5 fill-current" />
 Simulate Demo Upload
 </button>
 </div>
 </div>

 <!-- Knowledge Base Table -->
 <div class="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
 <div class="p-4 border-b border-border flex items-center justify-between bg-muted/40">
 <div>
 <h3 class="font-bold text-foreground text-xs uppercase tracking-wider">Knowledge Base Documents</h3>
 <p class="text-[10px] text-muted-foreground mt-0.5">{{ knowledgeDocs.length }} documents • Model version {{ aiModelVersion }}</p>
 </div>
 <div class="flex items-center gap-2">
 <span v-if="aiModelVersion !== 'v0.0'" class="text-[10px] bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">Active Model</span>
 <button @click="showAddDocModal = true" class="flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs rounded-lg cursor-pointer transition-colors">
 <Plus class="w-3.5 h-3.5" /> Add Document
 </button>
 </div>
 </div>
 <div v-if="knowledgeDocs.length > 0" class="divide-y divide-border">
 <div v-for="doc in knowledgeDocs" :key="doc.id" class="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors group">
 <div class="flex items-center gap-3">
 <div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" :class="doc.type === 'pdf' ? 'bg-destructive/10 text-destructive' : 'bg-info/10 text-info'">
 <FileText class="w-5 h-5" />
 </div>
 <div>
 <div class="font-bold text-xs text-foreground">{{ doc.name }}</div>
 <div class="text-[10px] text-muted-foreground mt-0.5">{{ doc.size }} • Added {{ doc.date }} • <span :class="doc.status === 'Trained' ? 'text-primary font-semibold' : 'text-warning font-semibold'">{{ doc.status }}</span></div>
 </div>
 </div>
 <div class="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
 <button @click="retrainDoc(doc)" class="px-2 py-1 bg-warning/10 hover:bg-warning/20 text-warning font-bold text-[10px] rounded cursor-pointer border border-warning/20">Re-Train</button>
 <button @click="editDocName(doc)" class="p-1.5 text-muted-foreground hover:text-primary rounded cursor-pointer"><Pencil class="w-3.5 h-3.5" /></button>
 <button @click="removeDoc(doc.id)" class="p-1.5 text-muted-foreground hover:text-destructive rounded cursor-pointer"><Trash2 class="w-3.5 h-3.5" /></button>
 </div>
 </div>
 </div>
 <div v-else class="p-8 text-center text-muted-foreground text-xs">No documents added. Drop files below to begin training.</div>
 </div>

 <!-- Training Progress (Switched positions!) -->
 <div v-if="filesList.length > 0" class="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
 <div class="flex items-center justify-between">
 <h3 class="font-bold text-foreground text-xs uppercase tracking-wider">Training Progress</h3>
 <span class="text-xs font-bold" :class="trainingProgress === 100 ? 'text-primary' : 'text-muted-foreground'">
 {{ trainingProgress === 100 ? '✓ AI Trained & Deployed' : `${trainingProgress}% complete` }}
 </span>
 </div>
 <div v-for="file in filesList" :key="file.name" class="flex items-center justify-between p-3 border border-border rounded-lg bg-muted/50">
 <div class="flex items-center gap-3">
 <FileText class="w-7 h-7 text-primary" />
 <div>
 <div class="font-semibold text-xs text-foreground">{{ file.name }}</div>
 <div class="text-[10px] text-muted-foreground mt-0.5">{{ file.size }} • {{ file.status }}</div>
 </div>
 </div>
 <div v-if="file.progress < 100" class="w-20">
 <div class="w-full bg-muted h-1.5 rounded-full overflow-hidden">
 <div class="bg-primary h-full transition-all duration-100" :style="{ width: `${file.progress}%` }"></div>
 </div>
 </div>
 <CheckCircle2 v-else class="w-5 h-5 text-primary shrink-0" />
 </div>
 <div class="w-full bg-muted h-2.5 rounded-full overflow-hidden">
 <div class="bg-primary h-full transition-all duration-300 rounded-full" :style="{ width: `${trainingProgress}%` }"></div>
 </div>
 <div class="flex items-center gap-1.5 text-[11px] text-muted-foreground">
 <Loader2 v-if="trainingProgress < 100" class="w-3.5 h-3.5 text-primary animate-spin" />
 <CheckCircle2 v-else class="w-3.5 h-3.5 text-primary" />
 {{ trainingStatus }}
 </div>
 </div>

 <!-- Upload Area (Switched positions!) -->
 <div
 @dragover.prevent="isDragging = true"
 @dragleave.prevent="isDragging = false"
 @drop.prevent="handleFileDrop"
 class="relative border-2 border-dashed rounded-2xl p-8 text-center transition-all flex flex-col items-center justify-center min-h-[180px] bg-card shadow-sm cursor-pointer"
 :class="isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-border'"
 >
 <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
 <Upload class="w-6 h-6" />
 </div>
 <h3 class="font-bold text-foreground text-sm">Drag & drop knowledge files here</h3>
 <p class="text-xs text-muted-foreground mt-1 max-w-sm">Supports PDF, DOCX, TXT up to 25MB each</p>
 <input type="file" ref="fileInput" class="hidden" multiple @change="handleFileSelect" />
 <button @click="triggerFileInput" class="mt-4 px-4 py-2 bg-muted hover:bg-muted text-foreground font-semibold text-xs rounded-lg cursor-pointer">Browse Files</button>
 </div>
 </div>

 <!-- ══════════════ TAB: AI TRAINING HISTORY ══════════════ -->
 <div v-if="activeTab === 'training-history'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <h1 class="text-xl font-semibold text-foreground tracking-tight">AI Model Training History</h1>
 <p class="text-xs text-muted-foreground mt-1">Audit log of all LLM training runs, document indexings, and deployment states.</p>
 </div>

 <!-- Training History Log -->
 <div class="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
 <div class="p-4 border-b border-border flex items-center justify-between bg-muted/40">
 <h3 class="font-bold text-foreground text-xs uppercase tracking-wider">Training Runs Audit Log</h3>
 <button v-if="trainingHistory.length > 0" @click="trainingHistory = []" class="text-[10px] text-muted-foreground hover:text-destructive cursor-pointer font-bold">Clear All History</button>
 </div>
 <div v-if="trainingHistory.length > 0" class="divide-y divide-border">
 <div v-for="entry in trainingHistory" :key="entry.id" class="px-4 py-3.5 flex items-center justify-between text-xs hover:bg-muted/50 transition-colors">
 <div class="flex items-center gap-3">
 <div class="w-2.5 h-2.5 rounded-full" :class="entry.success ? 'bg-primary animate-pulse' : 'bg-destructive'"></div>
 <div>
 <span class="font-bold text-foreground">{{ entry.action }}</span>
 <span class="text-muted-foreground ml-1.5">Model build version: <strong class="text-foreground font-mono">{{ entry.model }}</strong></span>
 </div>
 </div>
 <div class="flex items-center gap-4">
 <span class="text-[10px] bg-success/10 text-success font-extrabold px-2 py-0.5 rounded-full border border-success/20">Success</span>
 <span class="text-[10px] text-muted-foreground font-mono">{{ entry.time }}</span>
 </div>
 </div>
 </div>
 <div v-else class="p-8 text-center text-muted-foreground text-xs">No training runs recorded yet.</div>
 </div>
 </div>

 <!-- ══════════════ TAB: INBOXES ══════════════ -->
 <div v-if="activeTab === 'inboxes'" class="animate-fade-in">
 <InboxesTab @toast="addToast" />
 </div>

 <!-- ══════════════ TAB: LABELS ══════════════ -->
 <div v-if="activeTab === 'labels'" class="animate-fade-in">
 <LabelsTab @toast="addToast" />
 </div>

 <!-- ══════════════ TAB: AUTOMATION ══════════════ -->
 <div v-if="activeTab === 'automation' || activeTab === 'macros'" class="space-y-6">
 <AutomationTab @toast="addToast" />
 </div>

 <!-- ══════════════ TAB: AGENTS ══════════════ -->
 <div v-if="activeTab === 'agents'" class="space-y-6">
 <AgentsTab
 v-model:users="workspaceUsers"
 :roles="workspaceRoles"
 @toast="addToast"
 />
 </div>

 <!-- ══════════════ TAB: TEAMS ══════════════ -->
 <div v-if="activeTab === 'teams'" class="space-y-6">
 <TeamsTab
 v-model:teams="workspaceTeams"
 :users="workspaceUsers"
 @toast="addToast"
 />
 </div>

 <!-- ══════════════ TAB: ROLES ══════════════ -->
 <div v-if="activeTab === 'roles'" class="space-y-6">
 <RolesTab
 v-model:roles="workspaceRoles"
 v-model:users="workspaceUsers"
 @toast="addToast"
 />
 </div>

 <!-- ══════════════ TAB: WEB FORMS ══════════════ -->
 <div v-if="activeTab === 'web-forms'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">Web Forms</h1>
 <p class="text-xs text-muted-foreground mt-1">Manage lead capture forms with AI-powered field generation and easy embedding.</p>
 </div>
 <button
 @click="showCreateFormModal = true"
 class="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer shadow-xs transition-colors"
 >
 <Plus class="w-3.5 h-3.5" /> Create Form
 </button>
 </div>
 </div>

 <!-- Forms Stats KPI Row -->
 <div class="grid grid-cols-4 gap-4">
 <div v-for="kpi in formKpis" :key="kpi.label" class="bg-card border border-border rounded-xl p-4 shadow-sm">
 <div class="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{{ kpi.label }}</div>
 <div class="text-2xl font-extrabold text-foreground mt-1">{{ kpi.value }}</div>
 <div class="text-[10px] mt-1" :class="kpi.positive ? 'text-primary' : 'text-muted-foreground'">{{ kpi.change }}</div>
 </div>
 </div>

 <!-- Full width Table Format of Web Forms -->
 <div class="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
 <div class="overflow-x-auto">
 <table class="w-full text-left border-collapse text-xs">
 <thead>
 <tr class="border-b border-border bg-muted/50 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
 <th class="p-4">Form Name</th>
 <th class="p-4 text-center">Fields</th>
 <th class="p-4 text-center">Leads Captured</th>
 <th class="p-4 text-center">Conv. Rate</th>
 <th class="p-4 text-center">Source Type</th>
 <th class="p-4 text-right">Actions</th>
 </tr>
 </thead>
 <tbody class="divide-y divide-border font-medium">
 <tr v-for="form in activeWebforms" :key="form.id" class="hover:bg-muted/50 transition-colors">
 <td class="p-4">
 <div class="flex items-center gap-2">
 <span class="font-bold text-foreground text-xs">{{ form.name }}</span>
 <span class="text-[9px] px-1.5 py-0.2 rounded font-bold shrink-0" :class="form.active ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'">{{ form.active ? 'Active' : 'Paused' }}</span>
 </div>
 <div class="text-[10px] text-muted-foreground font-normal mt-0.5 max-w-sm leading-normal">{{ form.desc }}</div>
 </td>
 <td class="p-4 text-center text-foreground">{{ form.fields.length }} fields</td>
 <td class="p-4 text-center text-foreground font-bold">{{ form.leadsCount }}</td>
 <td class="p-4 text-center text-primary font-bold">{{ form.convRate }}%</td>
 <td class="p-4 text-center whitespace-nowrap">
 <span v-if="form.desc.toLowerCase().includes('ai') || form.name.toLowerCase().includes('enterprise')" class="bg-warning/15 text-warning font-bold px-2 py-0.5 rounded text-[9px] inline-flex items-center gap-1 border border-warning/20 animate-pulse">
 <Sparkles class="w-2.5 h-2.5 fill-current" /> AI Generated
 </span>
 <span v-else class="bg-muted text-muted-foreground px-2 py-0.5 rounded text-[9px]">Standard</span>
 </td>
 <td class="p-4 text-right whitespace-nowrap">
 <div class="flex items-center justify-end gap-1.5">
 <button
 @click="form.active = !form.active; addToast(form.active ? 'Form Activated' : 'Form Paused', `${form.name} status updated.`, 'success')"
 class="px-2 py-1 text-muted-foreground hover:text-primary hover:bg-muted rounded border border-border bg-card font-bold cursor-pointer transition-colors"
 :title="form.active ? 'Pause Form' : 'Activate Form'"
 >
 {{ form.active ? 'Pause' : 'Activate' }}
 </button>
 <button
 @click="showFormEmbedCode(form)"
 class="px-2 py-1 text-primary hover:bg-primary/5 rounded border border-primary/20 bg-card font-bold cursor-pointer transition-colors"
 >
 Embed Code
 </button>
 <button
 @click="duplicateForm(form)"
 class="p-1 text-muted-foreground hover:text-primary hover:bg-muted rounded cursor-pointer transition-colors"
 title="Duplicate"
 >
 <Copy class="w-3.5 h-3.5" />
 </button>
 <button
 @click="removeWebform(form.id)"
 class="p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded cursor-pointer transition-colors"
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
 </div>
 </div>

 <!-- ══════════════ TAB: ACCOUNT SETTINGS ══════════════ -->
 <div v-if="activeTab === 'account-settings'" class="space-y-6 animate-fade-in">
 <!-- Header matching screenshot: General info -->
 <div class="border-b border-border pb-5">
 <h1 class="text-xl font-semibold text-foreground tracking-tight">General info</h1>
 <p class="text-xs text-muted-foreground mt-1">Change general Workspace-level settings.</p>
 </div>

 <!-- Form Card -->
 <div class="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-6 w-full">
 <!-- Workspace Name -->
 <div class="space-y-1.5">
 <label class="block text-xs font-semibold text-foreground">Workspace Name</label>
 <input
 v-model="workspaceName"
 type="text"
 class="w-full px-3.5 py-2.5 bg-card border border-border rounded-lg text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
 />
 </div>

 <!-- User Inactivity Timeout -->
 <div class="space-y-1.5">
 <div class="flex items-center gap-1.5">
 <label class="block text-xs font-semibold text-foreground">User Inactivity Timeout</label>
 <Info class="w-3.5 h-3.5 text-muted-foreground" title="Minutes of inactivity before logging out an idle session" />
 </div>
 <input
 v-model.number="inactivityTimeout"
 type="number"
 class="w-full px-3.5 py-2.5 bg-card border border-border rounded-lg text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
 />
 </div>

 <!-- Time Zone -->
 <div class="space-y-1.5">
 <div class="flex items-center gap-1.5">
 <label class="block text-xs font-semibold text-foreground">Time Zone</label>
 <Info class="w-3.5 h-3.5 text-muted-foreground" title="Primary operating timezone for SLAs and business hours" />
 </div>
 <div class="relative">
 <select
 v-model="timeZone"
 class="w-full px-3.5 py-2.5 bg-card border border-border rounded-lg text-xs font-medium text-foreground appearance-none focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all cursor-pointer"
 >
 <option value="(GMT+08:00) Asia/Kuala_Lumpur">(GMT+08:00) Asia/Kuala_Lumpur</option>
 <option value="(GMT+08:00) Asia/Singapore">(GMT+08:00) Asia/Singapore</option>
 <option value="(GMT+07:00) Asia/Jakarta">(GMT+07:00) Asia/Jakarta</option>
 <option value="(GMT+00:00) UTC">(GMT+00:00) UTC</option>
 <option value="(GMT-05:00) America/New_York">(GMT-05:00) America/New_York</option>
 </select>
 <ChevronRight class="w-4 h-4 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none rotate-90" />
 </div>
 </div>

 <!-- Weekly Recap Email Box -->
 <div class="border border-border rounded-xl p-5 space-y-4 bg-muted/50">
 <div class="flex items-start justify-between gap-4">
 <div>
 <h3 class="text-xs font-bold text-foreground">Weekly Recap Email</h3>
 <p class="text-[11px] text-muted-foreground mt-0.5 max-w-lg leading-relaxed">
 Choose whether you'd like to receive a weekly email summary of your Conversations and Lifecycle performance every Monday.
 </p>
 </div>
 <!-- Switch Toggle -->
 <button
 type="button"
 @click="weeklyRecapEnabled = !weeklyRecapEnabled"
 class="w-11 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer focus:outline-none shrink-0"
 :class="weeklyRecapEnabled ? 'bg-primary' : 'bg-muted'"
 >
 <div
 class="w-4 h-4 rounded-full bg-card transition-transform duration-200 ease-in-out shadow-xs"
 :class="weeklyRecapEnabled ? 'translate-x-5' : 'translate-x-0'"
 ></div>
 </button>
 </div>

 <!-- Recipient(s) -->
 <div v-if="weeklyRecapEnabled" class="space-y-2 pt-2 border-t border-border">
 <label class="block text-[11px] font-semibold text-foreground">Recipient(s)</label>
 <div class="flex flex-wrap items-center gap-2">
 <span
 v-for="rec in recapRecipients"
 :key="rec"
 class="inline-flex items-center gap-1.5 px-3 py-1 bg-card border border-border rounded-lg text-xs text-foreground shadow-2xs font-medium"
 >
 <span>{{ rec }}</span>
 <button
 type="button"
 @click="removeRecipient(rec)"
 class="text-muted-foreground hover:text-foreground cursor-pointer"
 >
 <X class="w-3 h-3" />
 </button>
 </span>

 <!-- Add chip -->
 <div v-if="showAddRecipientInput" class="inline-flex items-center gap-1">
 <input
 v-model="newRecipientName"
 @keydown.enter.prevent="addRecipient"
 type="text"
 placeholder="Name or Email"
 class="px-2 py-1 text-xs border border-primary rounded-lg focus:outline-none w-32"
 v-focus
 />
 <button @click="addRecipient" class="p-1 bg-primary text-primary-foreground rounded hover:bg-primary/90 text-[10px] font-bold">Add</button>
 <button @click="showAddRecipientInput = false" class="p-1 text-muted-foreground hover:text-foreground"><X class="w-3.5 h-3.5" /></button>
 </div>
 <button
 v-else
 type="button"
 @click="showAddRecipientInput = true"
 class="w-7 h-7 rounded-lg border border-dashed border-border hover:border-border flex items-center justify-center text-muted-foreground hover:text-foreground text-sm font-bold transition-colors cursor-pointer"
 >
 <Plus class="w-4 h-4" />
 </button>
 </div>
 </div>
 </div>

 <!-- Save Changes Button -->
 <div class="pt-2 flex justify-end">
 <button
 type="button"
 @click="addToast('Settings Saved', 'General workspace configuration updated.', 'success')"
 class="px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
 >
 Save Changes
 </button>
 </div>
 </div>
 </div>

 <!-- ══════════════ TAB: CANNED RESPONSES ══════════════ -->
 <div v-if="activeTab === 'canned-responses'" class="animate-fade-in">
 <CannedResponsesTab @toast="addToast" />
 </div>

 <!-- ══════════════ TAB: CUSTOM ATTRIBUTES ══════════════ -->
 <div v-if="activeTab === 'custom-attributes'" class="animate-fade-in">
 <CustomAttributesTab @toast="addToast" />
 </div>

 <!-- ══════════════ TAB: SLA POLICIES ══════════════ -->
 <div v-if="activeTab === 'sla'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">Service Level Agreements (SLA)</h1>
 <p class="text-xs text-muted-foreground mt-1">Define response benchmarks, resolution targets, and automatic escalation pathways.</p>
 </div>
 <button
 @click="addToast('SLA Saved', 'Service Level Agreement targets updated.', 'success')"
 class="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
 >
 Save SLA Settings
 </button>
 </div>
 </div>

 <!-- Priority Tiers -->
 <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
 <div
 v-for="policy in slaPolicies"
 :key="policy.id"
 class="bg-card border border-border rounded-2xl p-5 shadow-xs space-y-4"
 >
 <div class="flex items-center justify-between">
 <span class="text-xs font-black uppercase px-2.5 py-0.5 rounded border" :class="policy.badgeColor">
 {{ policy.priority }} Priority
 </span>
 <span class="w-2.5 h-2.5 rounded-full bg-success animate-pulse"></span>
 </div>

 <div class="space-y-3 pt-2">
 <div>
 <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">First Response Target</label>
 <input v-model="policy.firstResponse" type="text" class="w-full text-xs font-bold text-foreground border border-border bg-muted/40 px-3 py-1.5 rounded-lg" />
 </div>
 <div>
 <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">Resolution Target</label>
 <input v-model="policy.resolveTime" type="text" class="w-full text-xs font-bold text-foreground border border-border bg-muted/40 px-3 py-1.5 rounded-lg" />
 </div>
 <div>
 <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">Breach Escalation</label>
 <input v-model="policy.escalation" type="text" class="w-full text-xs text-foreground border border-border bg-muted/40 px-3 py-1.5 rounded-lg" />
 </div>
 </div>
 </div>
 </div>

 <!-- Business Hours Schedule -->
 <div class="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
 <h3 class="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
 <Clock class="w-4 h-4 text-primary" />
 Operational Business Hours
 </h3>
 <p class="text-xs text-muted-foreground">SLA timers pause automatically outside of defined operational business hours.</p>

 <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
 <div>
 <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">Operating Days</label>
 <div class="flex flex-wrap gap-2">
 <span v-for="d in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="d" class="px-2.5 py-1 text-xs rounded-lg font-bold cursor-pointer transition-colors" :class="d !== 'Sat' && d !== 'Sun' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'">
 {{ d }}
 </span>
 </div>
 </div>
 <div class="flex items-center gap-3">
 <div class="flex-1">
 <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">Start Time</label>
 <input v-model="businessHoursStart" type="time" class="w-full text-xs border border-border rounded-lg p-2 font-sans font-medium" />
 </div>
 <div class="flex-1">
 <label class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">End Time</label>
 <input v-model="businessHoursEnd" type="time" class="w-full text-xs border border-border rounded-lg p-2 font-sans font-medium" />
 </div>
 </div>
 </div>
 </div>
 </div>

 <!-- ══════════════ TAB: REVENUE TARGETS ══════════════ -->
 <div v-if="activeTab === 'revenue-targets'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">Revenue Targets & Pipeline Quotas</h1>
 <p class="text-xs text-muted-foreground mt-1">Assign sales quotas, track closed-won attainment percentages, and monitor team benchmarks.</p>
 </div>
 <button
 @click="addToast('Quotas Updated', 'Monthly targets saved across all agents.', 'success')"
 class="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
 >
 Save Quotas
 </button>
 </div>
 </div>

 <!-- KPI Row -->
 <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
 <div class="bg-card border border-border rounded-2xl p-5 shadow-xs">
 <span class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Monthly Team Goal</span>
 <div class="text-2xl font-bold text-foreground mt-1 font-sans tabular-nums">RM {{ monthlyRevenueTarget.toLocaleString() }}</div>
 <div class="text-[10px] text-muted-foreground mt-1">Target for September 2026</div>
 </div>
 <div class="bg-card border border-border rounded-2xl p-5 shadow-xs">
 <span class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Closed Revenue So Far</span>
 <div class="text-2xl font-bold text-success mt-1 font-sans tabular-nums">RM {{ currentAchievedRevenue.toLocaleString() }}</div>
 <div class="text-[10px] text-success font-bold mt-1">✔ 26 deals closed this month</div>
 </div>
 <div class="bg-card border border-border rounded-2xl p-5 shadow-xs">
 <span class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Overall Attainment</span>
 <div class="text-2xl font-bold text-primary mt-1 font-sans tabular-nums">73.8%</div>
 <div class="w-full bg-muted h-2 rounded-full mt-2 overflow-hidden">
 <div class="bg-primary h-full rounded-full" style="width: 73.8%"></div>
 </div>
 </div>
 </div>

 <!-- Agent Quota Breakdown Table -->
 <div class="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
 <div class="p-4 border-b border-border bg-muted/40">
 <h3 class="text-xs font-bold text-foreground uppercase tracking-wider">Agent Quota Breakdown</h3>
 </div>
 <table class="w-full text-left border-collapse text-xs">
 <thead>
 <tr class="border-b border-border bg-muted/50 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
 <th class="p-4">Sales Agent</th>
 <th class="p-4">Monthly Quota</th>
 <th class="p-4">Closed Revenue</th>
 <th class="p-4 text-center">Deals Won</th>
 <th class="p-4">Quota Attainment</th>
 </tr>
 </thead>
 <tbody class="divide-y divide-border font-medium">
 <tr v-for="agent in agentQuotas" :key="agent.id" class="hover:bg-muted/50">
 <td class="p-4">
 <div class="flex items-center gap-2.5">
 <img :src="agent.avatar" class="w-7 h-7 rounded-full object-cover border border-border shadow-2xs" />
 <span class="font-bold text-foreground">{{ agent.agent }}</span>
 </div>
 </td>
 <td class="p-4 font-sans font-semibold text-foreground tabular-nums">RM {{ agent.quota.toLocaleString() }}</td>
 <td class="p-4 font-sans font-bold text-success tabular-nums">RM {{ agent.closed.toLocaleString() }}</td>
 <td class="p-4 text-center font-semibold text-foreground tabular-nums">{{ agent.deals }}</td>
 <td class="p-4">
 <div class="flex items-center gap-3">
 <div class="w-28 bg-muted h-2 rounded-full overflow-hidden">
 <div class="bg-primary h-full rounded-full" :style="{ width: `${Math.min(100, Math.round((agent.closed / agent.quota) * 100))}%` }"></div>
 </div>
 <span class="font-sans text-xs font-semibold text-foreground tabular-nums">
 {{ Math.round((agent.closed / agent.quota) * 100) }}%
 </span>
 </div>
 </td>
 </tr>
 </tbody>
 </table>
 </div>
 </div>

 <!-- ══════════════ TAB: AI BEHAVIOUR ══════════════ -->
 <div v-if="activeTab === 'ai-behaviour'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">AI Behaviour & Guardrails</h1>
 <p class="text-xs text-muted-foreground mt-1">Control how your AI copilot persona responds, qualifies leads, and complies with safety policies.</p>
 </div>
 <button
 @click="addToast('AI Guardrails Updated', 'System prompt and policies saved.', 'success')"
 class="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
 >
 Save Behaviour
 </button>
 </div>
 </div>

 <div class="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-6 w-full">
 <!-- Persona Name -->
 <div class="space-y-1.5">
 <label class="block text-xs font-bold text-foreground uppercase tracking-wider">AI Persona Name</label>
 <input v-model="aiPersonaName" type="text" class="w-full text-xs font-bold px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary" />
 </div>

 <!-- System Instructions -->
 <div class="space-y-1.5">
 <div class="flex items-center justify-between">
 <label class="block text-xs font-bold text-foreground uppercase tracking-wider">System Instructions & Prompt</label>
 <span class="text-[10px] text-muted-foreground font-mono">{{ aiSystemInstructions.length }} characters</span>
 </div>
 <textarea
 v-model="aiSystemInstructions"
 rows="4"
 class="w-full p-3 text-xs text-foreground border border-border rounded-xl leading-relaxed focus:outline-none focus:ring-1 focus:ring-primary font-sans"
 ></textarea>
 </div>

 <!-- Tone of Voice -->
 <div class="space-y-1.5">
 <label class="block text-xs font-bold text-foreground uppercase tracking-wider">Tone of Voice</label>
 <div class="grid grid-cols-3 gap-3">
 <button
 v-for="t in ['Professional & Consultative', 'Friendly & Warm', 'Direct & Concise']"
 :key="t"
 @click="aiTone = t"
 class="p-3 rounded-xl border text-xs font-bold text-center cursor-pointer transition-all"
 :class="aiTone === t ? 'border-primary bg-primary/10 text-primary shadow-xs' : 'border-border text-muted-foreground hover:bg-muted'"
 >
 {{ t }}
 </button>
 </div>
 </div>

 <!-- Guardrails -->
 <div class="space-y-4 pt-4 border-t border-border">
 <h3 class="text-xs font-bold text-foreground uppercase tracking-wider">Operational Guardrails</h3>
 
 <div class="flex items-center justify-between p-3.5 bg-muted/50 rounded-xl border border-border">
 <div>
 <div class="text-xs font-bold text-foreground">Maximum Allowed Discount Limit</div>
 <div class="text-[10px] text-muted-foreground">AI will refuse to offer concessions beyond this percentage threshold.</div>
 </div>
 <div class="flex items-center gap-1">
 <input v-model.number="maxDiscountAllowed" type="number" class="w-16 text-xs text-right font-bold border border-border rounded-lg p-1.5 bg-card" />
 <span class="text-xs font-bold text-muted-foreground">%</span>
 </div>
 </div>

 <div class="flex items-center justify-between p-3.5 bg-muted/50 rounded-xl border border-border">
 <div>
 <div class="text-xs font-bold text-foreground">Escalate Angry or Hostile Sentiment</div>
 <div class="text-[10px] text-muted-foreground">Instantly release conversation from AI bot to on-duty human supervisor.</div>
 </div>
 <button
 type="button"
 @click="escalateAngrySentiment = !escalateAngrySentiment"
 class="w-10 h-6 rounded-full p-1 transition-colors cursor-pointer"
 :class="escalateAngrySentiment ? 'bg-primary' : 'bg-muted'"
 >
 <div class="w-4 h-4 rounded-full bg-card transition-transform" :class="escalateAngrySentiment ? 'translate-x-4' : 'translate-x-0'"></div>
 </button>
 </div>
 </div>
 </div>
 </div>

 <!-- ══════════════ TAB: AI INBOXES ══════════════ -->
 <div v-if="activeTab === 'ai-inboxes'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">AI Inboxes Enablement</h1>
 <p class="text-xs text-muted-foreground mt-1">Toggle automated AI responses or suggestion draft modes per connected channel.</p>
 </div>
 <button
 @click="addToast('Inboxes Updated', 'Channel AI copilot settings saved.', 'success')"
 class="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
 >
 Save Settings
 </button>
 </div>
 </div>

 <div class="space-y-4 w-full">
 <div
 v-for="inb in aiInboxConfigs"
 :key="inb.id"
 class="bg-card border border-border rounded-2xl p-5 shadow-xs flex items-center justify-between gap-4"
 >
 <div class="flex items-center gap-3.5">
 <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" :class="inb.color">
 <component :is="inb.icon" class="w-5 h-5" />
 </div>
 <div>
 <h3 class="text-xs font-bold text-foreground">{{ inb.name }}</h3>
 <div class="text-[11px] text-muted-foreground mt-0.5">Mode: <span class="font-semibold text-foreground">{{ inb.mode }}</span> • Min confidence: {{ inb.threshold }}%</div>
 </div>
 </div>

 <div class="flex items-center gap-4">
 <select v-model="inb.mode" class="text-xs border border-border rounded-lg px-2.5 py-1.5 bg-muted/50 font-medium">
 <option value="Auto-Pilot (Direct Replies)">Auto-Pilot (Direct)</option>
 <option value="Copilot (Draft Suggestions Only)">Copilot (Drafts)</option>
 <option value="Disabled">Disabled</option>
 </select>
 <button
 type="button"
 @click="inb.enabled = !inb.enabled"
 class="w-10 h-6 rounded-full p-1 transition-colors cursor-pointer"
 :class="inb.enabled ? 'bg-primary' : 'bg-muted'"
 >
 <div class="w-4 h-4 rounded-full bg-card transition-transform" :class="inb.enabled ? 'translate-x-4' : 'translate-x-0'"></div>
 </button>
 </div>
 </div>
 </div>
 </div>

 <!-- ══════════════ TAB: AI PLAYGROUND ══════════════ -->
 <div v-if="activeTab === 'ai-playground'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">AI Testing Playground</h1>
 <p class="text-xs text-muted-foreground mt-1">Test knowledge retrieval, inspect citations, and verify model answers in a sandbox.</p>
 </div>
 <button
 @click="playgroundMessages = []"
 class="px-3.5 py-2 border border-border hover:bg-muted text-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
 >
 Clear Chat
 </button>
 </div>
 </div>

 <!-- Chat Preview Canvas -->
 <div class="bg-card border border-border rounded-2xl shadow-xs overflow-hidden flex flex-col h-[520px] w-full">
 <!-- Messages -->
 <div class="flex-1 p-5 overflow-y-auto space-y-4 bg-muted/50">
 <div v-if="playgroundMessages.length === 0" class="text-center text-muted-foreground text-xs py-20">
 Send a test query below to simulate knowledgebase answer generation.
 </div>
 <div
 v-for="msg in playgroundMessages"
 :key="msg.id"
 class="flex flex-col"
 :class="msg.role === 'user' ? 'items-end' : 'items-start'"
 >
 <div
 class="max-w-md p-3.5 rounded-2xl text-xs leading-relaxed"
 :class="msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-xs' : 'bg-card border border-border text-foreground shadow-2xs rounded-bl-xs'"
 >
 <p>{{ msg.text }}</p>
 <div v-if="msg.citations" class="mt-2.5 pt-2 border-t border-border flex flex-wrap gap-1">
 <span class="text-[9px] text-muted-foreground font-bold uppercase block w-full">Citations:</span>
 <span v-for="c in msg.citations" :key="c" class="text-[9px] bg-success/10 text-success px-1.5 py-0.5 rounded font-mono font-medium">
 {{ c }}
 </span>
 </div>
 </div>
 <span v-if="msg.latency" class="text-[9px] text-muted-foreground font-mono mt-1">Latency: {{ msg.latency }} • Confidence: {{ msg.confidence }}%</span>
 </div>

 <div v-if="isPlaygroundThinking" class="flex items-center gap-2 text-xs text-muted-foreground p-2">
 <Loader2 class="w-4 h-4 animate-spin text-primary" /> Generating consultative reply...
 </div>
 </div>

 <!-- Input bar -->
 <div class="p-3 border-t border-border bg-card flex items-center gap-2">
 <input
 v-model="playgroundQuery"
 @keydown.enter="sendPlaygroundMessage"
 type="text"
 placeholder="Ask anything (e.g. 'What is our refund window for enterprise clients?')..."
 class="flex-1 px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary"
 />
 <button
 @click="sendPlaygroundMessage"
 :disabled="!playgroundQuery.trim() || isPlaygroundThinking"
 class="p-2.5 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground rounded-xl cursor-pointer"
 >
 <Send class="w-4 h-4" />
 </button>
 </div>
 </div>
 </div>

 <!-- ══════════════ TAB: INTEGRATIONS ══════════════ -->
 <div v-if="activeTab === 'integrations'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">Integrations & Connected Apps</h1>
 <p class="text-xs text-muted-foreground mt-1">Connect external platforms to synchronize contacts, orders, payments, and calendar bookings.</p>
 </div>
 </div>
 </div>

 <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
 <div
 v-for="app in integrationsCatalog"
 :key="app.id"
 class="bg-card border border-border rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-sm transition-shadow"
 >
 <div class="space-y-3">
 <div class="flex items-center justify-between">
 <div class="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs" :class="app.iconBg">
 {{ app.name.slice(0, 2).toUpperCase() }}
 </div>
 <span
 class="text-[10px] font-bold px-2 py-0.5 rounded-full"
 :class="app.connected ? 'bg-success/10 text-success border border-success/20' : 'bg-muted text-muted-foreground'"
 >
 {{ app.connected ? 'Connected' : 'Available' }}
 </span>
 </div>
 <div>
 <h3 class="text-xs font-bold text-foreground">{{ app.name }}</h3>
 <p class="text-[11px] text-muted-foreground mt-1 leading-relaxed">{{ app.desc }}</p>
 </div>
 </div>

 <div class="pt-4 border-t border-border mt-4 flex items-center justify-between">
 <span class="text-[9px] font-semibold text-muted-foreground uppercase">{{ app.category }}</span>
 <button
 @click="app.connected = !app.connected; addToast(app.connected ? 'App Connected' : 'App Disconnected', `${app.name} integration updated.`, 'success')"
 class="text-xs font-bold px-3 py-1 rounded-lg border transition-colors cursor-pointer"
 :class="app.connected ? 'border-border text-muted-foreground hover:bg-muted' : 'bg-primary text-primary-foreground border-primary'"
 >
 {{ app.connected ? 'Configure' : 'Connect' }}
 </button>
 </div>
 </div>
 </div>
 </div>

 <!-- ══════════════ TAB: WEBHOOKS ══════════════ -->
 <div v-if="activeTab === 'webhooks'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">Webhooks</h1>
 <p class="text-xs text-muted-foreground mt-1">Send real-time HTTP event payloads to external servers when conversations or deals change.</p>
 </div>
 <button
 @click="addToast('Webhook Endpoint', 'New webhook endpoint registered.', 'success')"
 class="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
 >
 <Plus class="w-3.5 h-3.5" /> Add Webhook
 </button>
 </div>
 </div>

 <div class="space-y-4 w-full">
 <div
 v-for="wh in webhooksList"
 :key="wh.id"
 class="bg-card border border-border rounded-2xl p-5 shadow-xs space-y-3"
 >
 <div class="flex items-center justify-between">
 <div class="flex items-center gap-2">
 <span class="w-2.5 h-2.5 rounded-full bg-success animate-pulse"></span>
 <h3 class="text-xs font-bold text-foreground">{{ wh.name }}</h3>
 <span class="text-[10px] text-success bg-success/10 px-2 py-0.5 rounded font-bold">{{ wh.successRate }} Delivery</span>
 </div>
 <div class="flex items-center gap-2">
 <button
 @click="addToast('Test Ping Dispatched', `Payload sent to ${wh.name}. 200 OK received.`, 'success')"
 class="px-2.5 py-1 text-xs border border-border hover:bg-muted rounded-lg text-muted-foreground font-bold cursor-pointer"
 >
 Test Ping
 </button>
 <button
 @click="webhooksList = webhooksList.filter(w => w.id !== wh.id); addToast('Webhook Deleted', 'Endpoint removed.', 'warning')"
 class="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
 >
 <Trash2 class="w-3.5 h-3.5" />
 </button>
 </div>
 </div>

 <div class="font-mono text-xs text-foreground bg-muted/50 p-2.5 rounded-xl border border-border truncate">
 {{ wh.url }}
 </div>

 <div class="flex items-center gap-2 pt-1">
 <span class="text-[10px] font-bold text-muted-foreground uppercase">Subscribed Events:</span>
 <span v-for="ev in wh.events" :key="ev" class="text-[10px] bg-muted text-foreground px-2 py-0.5 rounded-md font-mono">
 {{ ev }}
 </span>
 </div>
 </div>
 </div>
 </div>

 <!-- ══════════════ TAB: MARKETPLACE ══════════════ -->
 <div v-if="activeTab === 'marketplace'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">Marketplace</h1>
 <p class="text-xs text-muted-foreground mt-1">Discover vetted add-on apps, power tools, and community plugins.</p>
 </div>
 </div>
 </div>

 <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
 <div
 v-for="mp in marketplaceApps"
 :key="mp.id"
 class="bg-card border border-border rounded-2xl p-5 shadow-xs flex items-start justify-between gap-4"
 >
 <div class="space-y-2 flex-1">
 <div class="flex items-center gap-2">
 <h3 class="text-xs font-bold text-foreground">{{ mp.name }}</h3>
 <span class="text-[10px] text-warning bg-warning/10 px-1.5 py-0.2 rounded font-bold">★ {{ mp.rating }}</span>
 </div>
 <p class="text-[11px] text-muted-foreground leading-relaxed">{{ mp.desc }}</p>
 <div class="text-[10px] text-muted-foreground">By {{ mp.author }}</div>
 </div>
 <button
 @click="mp.installed = !mp.installed; addToast(mp.installed ? 'App Installed' : 'App Removed', `${mp.name} updated.`, 'success')"
 class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0"
 :class="mp.installed ? 'border border-border text-muted-foreground bg-muted/50' : 'bg-primary text-primary-foreground shadow-xs'"
 >
 {{ mp.installed ? 'Installed' : 'Install' }}
 </button>
 </div>
 </div>
 </div>

 <!-- ══════════════ TAB: AUDIT LOGS ══════════════ -->
 <div v-if="activeTab === 'audit-logs'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">Security & Audit Logs</h1>
 <p class="text-xs text-muted-foreground mt-1">Immutable record of administrative actions, data exports, permissions, and security logins.</p>
 </div>
 <button
 @click="addToast('Audit Export', 'CSV security log generated.', 'success')"
 class="px-3.5 py-2 border border-border hover:bg-muted text-foreground font-medium text-xs rounded-xl cursor-pointer transition-colors"
 >
 Export CSV
 </button>
 </div>
 </div>

 <div class="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
 <table class="w-full text-left border-collapse text-xs">
 <thead>
 <tr class="border-b border-border bg-muted/50 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
 <th class="p-4">User</th>
 <th class="p-4">Action</th>
 <th class="p-4">Details</th>
 <th class="p-4">Timestamp</th>
 <th class="p-4">IP Address</th>
 <th class="p-4 text-center">Status</th>
 </tr>
 </thead>
 <tbody class="divide-y divide-border font-medium">
 <tr v-for="log in auditLogs" :key="log.id" class="hover:bg-muted/50">
 <td class="p-4 font-bold text-foreground">{{ log.user }}</td>
 <td class="p-4 font-semibold text-foreground">{{ log.action }}</td>
 <td class="p-4 text-muted-foreground">{{ log.details }}</td>
 <td class="p-4 font-sans tabular-nums text-[11px] text-muted-foreground">{{ log.time }}</td>
 <td class="p-4 font-sans tabular-nums text-[11px] text-muted-foreground">{{ log.ip }}</td>
 <td class="p-4 text-center">
 <span class="text-[10px] bg-success/10 text-success font-bold px-2 py-0.5 rounded-full">
 {{ log.status }}
 </span>
 </td>
 </tr>
 </tbody>
 </table>
 </div>
 </div>

 <!-- ══════════════ TAB: BILLING ══════════════ -->
 <div v-if="activeTab === 'billing'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
 <div>
 <h1 class="text-xl font-semibold text-foreground tracking-tight">Billing & Subscriptions</h1>
 <p class="text-xs text-muted-foreground mt-1">Manage your active subscription plan, seats count, payment cards, and download invoices.</p>
 </div>
 </div>
 </div>

 <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
 <!-- Plan Card -->
 <div class="bg-gradient-to-br from-card to-muted text-primary-foreground rounded-2xl p-6 shadow-md md:col-span-2 space-y-4">
 <div class="flex items-center justify-between">
 <span class="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full">Active Plan</span>
 <span class="text-xs text-muted-foreground">Renews {{ billingPlan.renewalDate }}</span>
 </div>
 <div>
 <h3 class="text-xl font-bold">{{ billingPlan.name }}</h3>
 <div class="text-2xl font-bold mt-1 text-primary-foreground font-sans tabular-nums">{{ billingPlan.price }} <span class="text-xs text-muted-foreground font-sans font-normal">/ month</span></div>
 </div>
 <div class="pt-2 border-t border-border flex items-center justify-between">
 <div class="text-xs text-muted-foreground">
 <span class="font-bold text-primary-foreground">{{ billingPlan.activeSeats }}</span> of {{ billingPlan.totalSeats }} seats in use
 </div>
 <button @click="addToast('Seat Upgrade', 'Additional agent seats unlocked.', 'success')" class="px-3.5 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs rounded-xl cursor-pointer">
 Upgrade Seats
 </button>
 </div>
 </div>

 <!-- Payment Method -->
 <div class="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-3 flex flex-col justify-between">
 <div class="space-y-2">
 <span class="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Payment Method</span>
 <div class="flex items-center gap-2.5 pt-1">
 <CreditCard class="w-5 h-5 text-primary" />
 <span class="text-xs font-bold text-foreground">{{ billingPlan.card }}</span>
 </div>
 <div class="text-[10px] text-muted-foreground">Expires {{ billingPlan.cardExp }}</div>
 </div>
 <button class="w-full py-2 border border-border hover:bg-muted text-xs font-medium text-foreground rounded-xl cursor-pointer">
 Update Card
 </button>
 </div>
 </div>

 <!-- Invoices Table -->
 <div class="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
 <div class="p-4 border-b border-border bg-muted/40">
 <h3 class="text-xs font-bold text-foreground uppercase tracking-wider">Invoice History</h3>
 </div>
 <table class="w-full text-left border-collapse text-xs">
 <thead>
 <tr class="border-b border-border bg-muted/50 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
 <th class="p-4">Invoice ID</th>
 <th class="p-4">Billing Date</th>
 <th class="p-4">Amount</th>
 <th class="p-4 text-center">Status</th>
 <th class="p-4 text-right">Receipt</th>
 </tr>
 </thead>
 <tbody class="divide-y divide-border font-medium">
 <tr v-for="inv in billingInvoices" :key="inv.id" class="hover:bg-muted/50">
 <td class="p-4 font-sans font-semibold text-foreground tabular-nums">{{ inv.id }}</td>
 <td class="p-4 text-muted-foreground">{{ inv.date }}</td>
 <td class="p-4 font-sans font-semibold text-foreground tabular-nums">{{ inv.amount }}</td>
 <td class="p-4 text-center">
 <span class="text-[10px] bg-success/10 text-success font-bold px-2 py-0.5 rounded-full">
 {{ inv.status }}
 </span>
 </td>
 <td class="p-4 text-right">
 <button @click="addToast('Downloading Invoice', `${inv.id} PDF saved.`, 'success')" class="text-xs font-bold text-primary hover:underline cursor-pointer">
 Download PDF
 </button>
 </td>
 </tr>
 </tbody>
 </table>
 </div>
 </div>

 <!-- ══════════════ TAB: AGENT KPI ══════════════ -->
 <div v-if="activeTab === 'agent-kpi'" class="space-y-6 animate-fade-in">
 <div class="border-b border-border pb-5">
 <h1 class="text-xl font-semibold text-foreground tracking-tight">Agent KPI</h1>
 <p class="text-xs text-muted-foreground mt-1">Set how fast agents act on chats they own, and configure follow-up alerts.</p>
 </div>

 <div class="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-5">
 <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
 <div class="space-y-1.5">
 <label class="block text-xs font-semibold text-foreground">First Action Target (minutes)</label>
 <input
 v-model.number="agentKpiSettings.firstActionMinutes"
 type="number"
 min="1"
 class="w-full px-3.5 py-2.5 bg-card border border-border rounded-lg text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
 />
 <p class="text-[11px] text-muted-foreground">Maximum time for an assigned agent to send the first reply.</p>
 </div>
 <div class="space-y-1.5">
 <label class="block text-xs font-semibold text-foreground">Follow-Up Response Target (minutes)</label>
 <input
 v-model.number="agentKpiSettings.followUpMinutes"
 type="number"
 min="1"
 class="w-full px-3.5 py-2.5 bg-card border border-border rounded-lg text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
 />
 <p class="text-[11px] text-muted-foreground">Target window to reply after a customer responds in an active chat.</p>
 </div>
 <div class="space-y-1.5">
 <label class="block text-xs font-semibold text-foreground">Idle Chat Escalation (minutes)</label>
 <input
 v-model.number="agentKpiSettings.idleEscalationMinutes"
 type="number"
 min="5"
 class="w-full px-3.5 py-2.5 bg-card border border-border rounded-lg text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
 />
 <p class="text-[11px] text-muted-foreground">Notify team leads when an owned conversation sits unanswered past this limit.</p>
 </div>
 <div class="space-y-1.5">
 <label class="block text-xs font-semibold text-foreground">Daily Resolution Target (chats/day)</label>
 <input
 v-model.number="agentKpiSettings.dailyResolutionGoal"
 type="number"
 min="1"
 class="w-full px-3.5 py-2.5 bg-card border border-border rounded-lg text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
 />
 <p class="text-[11px] text-muted-foreground">Benchmark number of resolved conversations per agent each business day.</p>
 </div>
 </div>

 <div class="flex items-center justify-between pt-4 border-t border-border">
 <div>
 <div class="text-xs font-semibold text-foreground">Apply only during Business Hours</div>
 <p class="text-[11px] text-muted-foreground mt-0.5">Pause KPI timers outside your workspace's configured operating schedule.</p>
 </div>
 <button
 type="button"
 @click="agentKpiSettings.businessHoursOnly = !agentKpiSettings.businessHoursOnly"
 class="w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0"
 :class="agentKpiSettings.businessHoursOnly ? 'bg-primary' : 'bg-muted'"
 >
 <div
 class="w-4 h-4 rounded-full bg-card transition-transform shadow-xs"
 :class="agentKpiSettings.businessHoursOnly ? 'translate-x-5' : 'translate-x-0'"
 ></div>
 </button>
 </div>

 <div class="pt-2 flex justify-end">
 <button
 type="button"
 @click="addToast('Agent KPI Saved', 'Response targets and escalation thresholds updated.', 'success')"
 class="px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
 >
 Save KPI Targets
 </button>
 </div>
 </div>
 </div>

 </div><!-- /sub-page wrapper -->
 </main>
 </div>

 <!-- ═══ MODALS ═══ -->

 <!-- Embed Code Modal -->
 <div v-if="embedModal.show" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
 <div class="bg-card rounded-2xl w-full max-w-lg shadow-2xl border border-border overflow-hidden">
 <header class="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/50">
 <h3 class="font-bold text-sm text-foreground flex items-center gap-2">
 <FileText class="w-4 h-4 text-primary" /> Embed Web Form: {{ embedModal.formName }}
 </h3>
 <button @click="embedModal.show = false" class="text-muted-foreground hover:text-foreground cursor-pointer"><X class="w-4 h-4" /></button>
 </header>
 <div class="p-6 space-y-4">
 <p class="text-xs text-muted-foreground">Copy the script or HTML embed code below to place this form on your website or portal.</p>
 
 <div class="bg-card text-xs text-success font-mono p-4 rounded-xl border border-border overflow-x-auto space-y-2 select-all">
 <div class="text-muted-foreground">/* HTML Snippet with script loader */</div>
 <div>&lt;script src="https://forms.rakansales.com/embed.js" async&gt;&lt;/script&gt;</div>
 <div>&lt;div data-rks-form="{{ embedModal.formId }}" data-theme="light"&gt;&lt;/div&gt;</div>
 </div>

 <div class="flex justify-between items-center pt-2">
 <span class="text-[10px] text-muted-foreground italic">Embed automatically tracks and creates leads in Real Time</span>
 <div class="flex gap-2">
 <button @click="embedModal.show = false" class="px-4 py-2 border border-border text-muted-foreground font-bold text-xs rounded-lg cursor-pointer">Close</button>
 <button @click="copyEmbedSnippet" class="px-4 py-2 bg-primary text-primary-foreground font-bold text-xs rounded-lg cursor-pointer shadow">Copy Snippet</button>
 </div>
 </div>
 </div>
 </div>
 </div>


 <!-- ══════ MODAL: Add Document ══════ -->
 <div v-if="showAddDocModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
 <div class="bg-card rounded-2xl w-full max-w-md shadow-2xl border border-border">
 <header class="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/50">
 <h3 class="font-bold text-sm text-foreground flex items-center gap-2">
 <FileText class="w-4 h-4 text-primary" /> Add Knowledge Document
 </h3>
 <button @click="showAddDocModal = false" class="text-muted-foreground hover:text-foreground cursor-pointer"><X class="w-4 h-4" /></button>
 </header>
 <form @submit.prevent="submitAddDoc" class="p-6 space-y-4">
 <div>
 <label class="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Document Name</label>
 <input type="text" v-model="newDocName" placeholder="e.g. Product_Catalog_2026.pdf" required class="w-full text-xs bg-card border border-border px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary" />
 </div>
 <div>
 <label class="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Document Type</label>
 <select v-model="newDocType" class="w-full text-xs bg-card border border-border px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary">
 <option value="pdf">PDF Document</option>
 <option value="docx">Word Document (.docx)</option>
 <option value="txt">Plain Text (.txt)</option>
 <option value="csv">Spreadsheet (.csv)</option>
 </select>
 </div>
 <div>
 <label class="block text-[10px] font-bold text-muted-foreground uppercase mb-1">File Size (simulated)</label>
 <select v-model="newDocSize" class="w-full text-xs bg-card border border-border px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary">
 <option>512 KB</option>
 <option>1.1 MB</option>
 <option>2.4 MB</option>
 <option>5.8 MB</option>
 <option>12.3 MB</option>
 </select>
 </div>
 <div class="p-3 bg-warning/10 border border-warning/20 rounded-lg flex items-start gap-2">
 <Sparkles class="w-4 h-4 text-warning shrink-0 mt-0.5" />
 <p class="text-[10px] text-warning font-medium">This document will be queued for AI training. The model will re-index with the new knowledge source.</p>
 </div>
 <footer class="pt-4 border-t border-border flex justify-end gap-2">
 <button type="button" @click="showAddDocModal = false" class="px-4 py-2 border border-border text-muted-foreground font-bold text-xs rounded-lg cursor-pointer">Cancel</button>
 <button type="submit" class="px-4 py-2 bg-primary text-primary-foreground font-bold text-xs rounded-lg cursor-pointer shadow">Add & Queue Training</button>
 </footer>
 </form>
 </div>
 </div>

 <!-- ══════ MODAL: Edit Document Name ══════ -->
 <div v-if="editDocModal.show" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
 <div class="bg-card rounded-2xl w-full max-w-sm shadow-2xl border border-border">
 <header class="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/50">
 <h3 class="font-bold text-sm text-foreground">Rename Document</h3>
 <button @click="editDocModal.show = false" class="text-muted-foreground hover:text-foreground cursor-pointer"><X class="w-4 h-4" /></button>
 </header>
 <div class="p-6 space-y-4">
 <div>
 <label class="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Document Name</label>
 <input type="text" v-model="editDocModal.name" class="w-full text-xs bg-card border border-border px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary" />
 </div>
 <div class="flex justify-end gap-2">
 <button @click="editDocModal.show = false" class="px-4 py-2 border border-border text-muted-foreground font-bold text-xs rounded-lg cursor-pointer">Cancel</button>
 <button @click="saveDocName" class="px-4 py-2 bg-primary text-primary-foreground font-bold text-xs rounded-lg cursor-pointer shadow">Save Name</button>
 </div>
 </div>
 </div>
 </div>

 <!-- ══════ MODAL: Create Web Form ══════ -->
 <div v-if="showCreateFormModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
 <div class="bg-card rounded-2xl w-full max-w-md shadow-2xl border border-border">
 <header class="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/50">
 <h3 class="font-bold text-sm text-foreground">Create New Web Form</h3>
 <button @click="showCreateFormModal = false" class="text-muted-foreground hover:text-foreground cursor-pointer"><X class="w-4 h-4" /></button>
 </header>
 <form @submit.prevent="createWebForm" class="p-6 space-y-4">
 <div>
 <label class="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Form Name</label>
 <input type="text" v-model="newFormName" placeholder="e.g. Enterprise Lead Capture" required class="w-full text-xs bg-card border border-border px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary" />
 </div>
 <div>
 <label class="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Description</label>
 <input type="text" v-model="newFormDesc" placeholder="Collects enterprise inquiry details" class="w-full text-xs bg-card border border-border px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary" />
 </div>
 <div>
 <label class="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Post-Submit Redirect URL</label>
 <input type="text" v-model="newFormRedirect" placeholder="https://yoursite.com/thank-you" class="w-full text-xs bg-card border border-border px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary" />
 </div>
 <div>
 <label class="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Assign Leads To</label>
 <select v-model="newFormAgent" class="w-full text-xs bg-card border border-border px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary">
 <option>Justin (Admin)</option>
 <option>Sarah (Senior Rep)</option>
 <option>David (Rep)</option>
 <option>Round Robin (All)</option>
 </select>
 </div>
 <footer class="pt-4 border-t border-border flex justify-end gap-2">
 <button type="button" @click="showCreateFormModal = false" class="px-4 py-2 border border-border text-muted-foreground font-bold text-xs rounded-lg cursor-pointer">Cancel</button>
 <button type="submit" class="px-4 py-2 bg-primary text-primary-foreground font-bold text-xs rounded-lg cursor-pointer shadow">Create Form</button>
 </footer>
 </form>
 </div>
 </div>

 <!-- Toast Notifications -->
 <div class="fixed bottom-6 right-6 z-[200] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
 <transition-group enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 translate-y-3 scale-95" leave-active-class="transition duration-200 ease-in" leave-to-class="opacity-0 translate-y-2 scale-95">
 <div
 v-for="toast in toasts"
 :key="toast.id"
 class="pointer-events-auto w-full border rounded-xl p-4 bg-card shadow-2xl flex items-start gap-3"
 :class="toast.type === 'success' ? 'border-primary/25 shadow-primary/5' : 'border-warning/30 shadow-warning/5'"
 >
 <div class="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5" :class="toast.type === 'success' ? 'bg-primary/20 text-primary' : 'bg-warning/15 text-warning'">
 <CheckCircle2 class="w-3.5 h-3.5" />
 </div>
 <div class="flex-1">
 <h4 class="font-bold text-xs text-foreground">{{ toast.title }}</h4>
 <p class="text-[10px] text-muted-foreground mt-0.5">{{ toast.message }}</p>
 </div>
 <button @click="closeToast(toast.id)" class="text-muted-foreground hover:text-foreground cursor-pointer">×</button>
 </div>
 </transition-group>
 </div>
 </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, type Component } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AgentsTab from '../components/settings/AgentsTab.vue';
import TeamsTab from '../components/settings/TeamsTab.vue';
import RolesTab from '../components/settings/RolesTab.vue';
import AutomationTab from '../components/settings/AutomationTab.vue';
import AIAssistantsTab from '../components/settings/AIAssistantsTab.vue';
import InboxesTab from '../components/settings/inboxes/InboxesTab.vue';
import LabelsTab from '../components/settings/LabelsTab.vue';
import CustomAttributesTab from '../components/settings/CustomAttributesTab.vue';
import CannedResponsesTab from '../components/settings/CannedResponsesTab.vue';
import {
 Settings, Sparkles, FileText, Upload, CheckCircle2, Play, Pause,
 Mail, MessageSquare, Tags, Zap, Shield, ShieldCheck, Users, Smartphone,
 Loader2, Plus, Pencil, Trash2, X, Search, GripVertical, Copy,
 Globe, Terminal, Check, ArrowLeft, ArrowRight, Send, Instagram,
 Bot, Clock, Timer, Target, MessageSquareQuote, Sliders, SlidersHorizontal, Webhook,
 ShoppingBag, Store, Building, CreditCard, History, ScrollText, BookOpen, Layers,
 ExternalLink, Inbox, User, UserCog, KeyRound, ListPlus, Gauge, FileInput, Blocks,
 Workflow, PlugZap, HelpCircle, ArrowUpRight, ChevronRight,
 AlertCircle, Info, RefreshCw, Cpu, Calendar
} from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const fileInput = ref<HTMLInputElement | null>(null);
function triggerFileInput() { loadDemoFiles(); }

// Focus directive helper for inline input
const vFocus = {
 mounted: (el: HTMLInputElement) => el.focus()
};

// ═══════════════════ TOAST SYSTEM ═══════════════════
interface Toast { id: number; title: string; message: string; type: 'success' | 'warning' | 'info'; }
const toasts = ref<Toast[]>([]);
let toastIdCounter = 0;
function addToast(title: string, message: string, type: 'success' | 'warning' | 'info' = 'success') {
 const id = ++toastIdCounter;
 toasts.value.push({ id, title, message, type });
 setTimeout(() => closeToast(id), 4000);
}
function closeToast(id: number) { toasts.value = toasts.value.filter(t => t.id !== id); }

// ═══════════════════ TAB 1: AI TRAINING HUB ═══════════════════
const isDragging = ref(false);
const trainingProgress = ref(0);
const trainingStatus = ref('Awaiting documents...');
const aiModelVersion = ref('v0.0');
const showAddDocModal = ref(false);
const newDocName = ref('');
const newDocType = ref('pdf');
const newDocSize = ref('2.4 MB');
const editDocModal = ref({ show: false, id: 0, name: '' });

interface KnowledgeDoc { id: number; name: string; size: string; type: string; date: string; status: string; progress: number; }
const knowledgeDocs = ref<KnowledgeDoc[]>([
 { id: 1, name: 'Company_SOPs.docx', size: '1.1 MB', type: 'docx', date: 'Jun 10, 2026', status: 'Trained', progress: 100 },
]);

let docIdCounter = 10;
function removeDoc(id: number) {
 knowledgeDocs.value = knowledgeDocs.value.filter(d => d.id !== id);
 addToast('Document Removed', 'Knowledge base updated. Re-train to apply changes.', 'warning');
}
function editDocName(doc: KnowledgeDoc) {
 editDocModal.value = { show: true, id: doc.id, name: doc.name };
}
function saveDocName() {
 const doc = knowledgeDocs.value.find(d => d.id === editDocModal.value.id);
 if (doc) { doc.name = editDocModal.value.name; addToast('Document Renamed', `File renamed to ${doc.name}.`, 'success'); }
 editDocModal.value.show = false;
}
function submitAddDoc() {
 const ext = newDocType.value === 'docx' ? '.docx' : newDocType.value === 'txt' ? '.txt' : newDocType.value === 'csv' ? '.csv' : '.pdf';
 const name = newDocName.value.includes('.') ? newDocName.value : newDocName.value + ext;
 knowledgeDocs.value.push({ id: ++docIdCounter, name, size: newDocSize.value, type: newDocType.value, date: 'Today', status: 'Queued', progress: 0 });
 addToast('Document Queued', `${name} added to training queue.`, 'success');
 showAddDocModal.value = false; newDocName.value = ''; newDocType.value = 'pdf';
 // Start training after brief delay
 setTimeout(() => {
 const d = knowledgeDocs.value.find(d => d.name === name);
 if (d) { d.status = 'Training...'; setTimeout(() => { if (d) { d.status = 'Trained'; d.progress = 100; addToast('Document Trained', `${d.name} has been indexed.`, 'success'); } }, 2500); }
 }, 500);
}
function retrainDoc(doc: KnowledgeDoc) {
 doc.status = 'Re-training...';
 setTimeout(() => { doc.status = 'Trained'; addToast('Re-trained', `${doc.name} successfully re-indexed.`, 'success'); }, 2000);
}

interface TrainingHistoryEntry { id: number; action: string; model: string; time: string; success: boolean; }
const trainingHistory = ref<TrainingHistoryEntry[]>([
 { id: 1, action: 'Initial training (Company_SOPs.docx)', model: 'v0.1', time: 'Jun 10, 10:24 AM', success: true }
]);
const activeAITrainingSubTab = ref('kb');

interface KnowledgeFile { name: string; size: string; progress: number; status: string; }
const filesList = ref<KnowledgeFile[]>([]);
const activeFeatureTab = ref('webform');
const aiFeatures = [
 { id: 'webform', label: 'Auto-Generated Webform' },
 { id: 'campaign', label: 'Email Campaign' },
 { id: 'inbox', label: 'Inbox Copilot' }
];
const aiReplyText = ref('');

function loadDemoFiles() {
 filesList.value = [
 { name: '2026_Pricing_Guide.pdf', size: '2.4 MB', progress: 0, status: 'Uploading...' },
 { name: 'Sales_Training_Manual.docx', size: '1.5 MB', progress: 0, status: 'Uploading...' }
 ];
 startTrainingProgress();
}

function startTrainingProgress() {
 trainingProgress.value = 0;
 trainingStatus.value = 'Uploading file buffers...';
 const interval = setInterval(() => {
 if (trainingProgress.value < 20) {
 trainingProgress.value += 4;
 filesList.value.forEach(f => f.progress = trainingProgress.value * 2.5);
 } else if (trainingProgress.value < 50) {
 trainingStatus.value = 'Parsing PDF structures...';
 trainingProgress.value += 6;
 filesList.value.forEach(f => { f.progress = Math.min(100, trainingProgress.value * 2); f.status = 'Ingesting...'; });
 } else if (trainingProgress.value < 85) {
 trainingStatus.value = 'Building vector embeddings...';
 trainingProgress.value += 5;
 filesList.value.forEach(f => { f.progress = 100; f.status = 'Parsed'; });
 } else if (trainingProgress.value < 100) {
 trainingStatus.value = 'Optimizing LLM response models...';
 trainingProgress.value += 3;
 } else {
 trainingProgress.value = 100;
 trainingStatus.value = 'AI model trained and deployed.';
 aiModelVersion.value = 'v1.1';
 clearInterval(interval);
 addToast('AI Trained!', 'Model v1.1 active across all channels.', 'success');
 trainingHistory.value.unshift({ id: Date.now(), action: 'Full training (2 documents)', model: 'v1.1', time: new Date().toLocaleTimeString(), success: true });
 // Add auto-generated webform
 if (!activeWebforms.value.some(wf => wf.name === '2026 Enterprise Inquiry')) {
 const newId = Date.now();
 activeWebforms.value.push({
 id: newId, name: '2026 Enterprise Inquiry', desc: 'AI-generated from pricing guide', active: true,
 fields: [
 { label: 'Company Name', type: 'Text', required: true },
 { label: 'Contact Email', type: 'Email', required: true },
 { label: 'Package Tier', type: 'Dropdown', required: true },
 { label: 'Seat Count', type: 'Text', required: false },
 ],
 leadsCount: 0, convRate: 0,
 submissions: [],
 });
 }
 // Add PDF to knowledge docs
 if (!knowledgeDocs.value.some(d => d.name === '2026_Pricing_Guide.pdf')) {
 knowledgeDocs.value.push({ id: ++docIdCounter, name: '2026_Pricing_Guide.pdf', size: '2.4 MB', type: 'pdf', date: 'Today', status: 'Trained', progress: 100 });
 }
 if (!knowledgeDocs.value.some(d => d.name === 'Sales_Training_Manual.docx')) {
 knowledgeDocs.value.push({ id: ++docIdCounter, name: 'Sales_Training_Manual.docx', size: '1.5 MB', type: 'docx', date: 'Today', status: 'Trained', progress: 100 });
 }
 // Add DOCX to knowledge docs
 if (!knowledgeDocs.value.some(d => d.name === 'Employee_Handbook.docx')) {
 knowledgeDocs.value.push({ id: ++docIdCounter, name: 'Employee_Handbook.docx', size: '1.5 MB', type: 'docx', date: 'Today', status: 'Trained', progress: 100 });
 }
 }
 }, 150);
}

function handleFileDrop(e: DragEvent) {
 isDragging.value = false;
 if (e.dataTransfer?.files?.length) loadDemoFiles();
}
function handleFileSelect() { loadDemoFiles(); }
function simulateAIReply() {
 const fullText = `Based on the 2026 Pricing Guide, Enterprise is $2,499/mo (up to 50 seats).\n\nPer SOP section 4.2:\n- Dedicated Senior Rep routing.\n- 15-minute guaranteed response SLA.`;
 aiReplyText.value = '';
 let index = 0;
 const t = setInterval(() => {
 if (index < fullText.length) { aiReplyText.value += fullText.charAt(index); index++; }
 else { clearInterval(t); addToast('AI Draft Ready', 'Matches 2026 guidelines at 99.4%.', 'success'); }
 }, 10);
}
function applyAIReply() { addToast('Reply Applied', 'AI draft applied to composer.', 'success'); }

// ═══════════════════ SETTINGS ARCHITECTURE & ROUTING ═══════════════════
const activeTab = ref('hub');
const activeCategory = ref('workspace-setup');

interface SettingsItemDef {
 id: string;
 name: string;
 category: string;
 categoryName: string;
 description: string;
 icon: Component;
 iconTone: string;
 badge?: string;
}

interface SettingsGroupDef {
 id: string;
 title: string;
 icon: Component;
 items: SettingsItemDef[];
}

const settingsGroups: SettingsGroupDef[] = [
 {
 id: 'workspace-setup',
 title: 'Workspace Setup',
 icon: SlidersHorizontal,
 items: [
 { id: 'inboxes', name: 'Inboxes', category: 'workspace-setup', categoryName: 'Workspace Setup', description: 'Manage conversation channels and routing', icon: Inbox, iconTone: 'bg-primary/10 text-primary' },
 { id: 'agents', name: 'Users', category: 'workspace-setup', categoryName: 'Workspace Setup', description: 'Configure user settings and permissions', icon: UserCog, iconTone: 'bg-info/10 text-info' },
 { id: 'teams', name: 'Teams', category: 'workspace-setup', categoryName: 'Workspace Setup', description: 'Create teams and assign members', icon: Users, iconTone: 'bg-info/10 text-info' },
 { id: 'roles', name: 'Roles', category: 'workspace-setup', categoryName: 'Workspace Setup', description: 'Define roles and access levels', icon: KeyRound, iconTone: 'bg-tag-4 text-tag-4-foreground' },
 { id: 'labels', name: 'Labels', category: 'workspace-setup', categoryName: 'Workspace Setup', description: 'Organize conversations with labels', icon: Tags, iconTone: 'bg-warning/10 text-warning' },
 { id: 'custom-attributes', name: 'Custom Attributes', category: 'workspace-setup', categoryName: 'Workspace Setup', description: 'Add custom fields to contacts', icon: ListPlus, iconTone: 'bg-primary/10 text-primary' },
 { id: 'sla', name: 'SLA', category: 'workspace-setup', categoryName: 'Workspace Setup', description: 'Set service level agreements', icon: Timer, iconTone: 'bg-destructive/10 text-destructive' },
 { id: 'agent-kpi', name: 'Agent KPI', category: 'workspace-setup', categoryName: 'Workspace Setup', description: 'Set how fast agents act on chats they own', icon: Gauge, iconTone: 'bg-primary/10 text-primary' },
 { id: 'revenue-targets', name: 'Revenue Targets', category: 'workspace-setup', categoryName: 'Workspace Setup', description: 'Set and track sales targets', icon: Target, iconTone: 'bg-primary/10 text-primary' },
 { id: 'appointments', name: 'Appointments', category: 'workspace-setup', categoryName: 'Workspace Setup', description: 'Configure booking types, rules, holidays and calendars', icon: Calendar, iconTone: 'bg-primary/10 text-primary', badge: 'New' },
 ]
 },
 {
 id: 'integration',
 title: 'Integration',
 icon: PlugZap,
 items: [
 { id: 'web-forms', name: 'Web Forms', category: 'integration', categoryName: 'Integration', description: 'Embed lead capture forms on your website', icon: FileInput, iconTone: 'bg-info/10 text-info' },
 { id: 'integrations', name: 'Integrations', category: 'integration', categoryName: 'Integration', description: 'Connect third-party apps and channels', icon: Blocks, iconTone: 'bg-muted text-muted-foreground' },
 { id: 'webhooks', name: 'Webhooks', category: 'integration', categoryName: 'Integration', description: 'Subscribe to outbound workspace HTTP events', icon: Webhook, iconTone: 'bg-info/10 text-info' },
 { id: 'marketplace', name: 'Marketplace', category: 'integration', categoryName: 'Integration', description: 'Browse and install vetted extensions', icon: ShoppingBag, iconTone: 'bg-tag-4 text-tag-4-foreground' },
 ]
 },
 {
 id: 'automation-ai',
 title: 'Automation & AI',
 icon: Sparkles,
 items: [
 { id: 'automation', name: 'Automation', category: 'automation-ai', categoryName: 'Automation & AI', description: 'Build workflow rules and triggers', icon: Workflow, iconTone: 'bg-primary/10 text-primary' },
 { id: 'canned-responses', name: 'Canned Responses', category: 'automation-ai', categoryName: 'Automation & AI', description: 'Save quick reply templates', icon: MessageSquareQuote, iconTone: 'bg-warning/10 text-warning' },
 { id: 'ai-assistants', name: 'AI Setup', category: 'automation-ai', categoryName: 'Automation & AI', description: 'Build and manage your AI assistants', icon: Bot, iconTone: 'bg-warning/10 text-warning' },
 { id: 'ai-behaviour', name: 'AI Behaviour', category: 'automation-ai', categoryName: 'Automation & AI', description: 'Configure system prompts, tone and guardrails', icon: Sliders, iconTone: 'bg-tag-4 text-tag-4-foreground' },
 { id: 'ai-inboxes', name: 'AI Inboxes', category: 'automation-ai', categoryName: 'Automation & AI', description: 'Toggle AI copilot and auto-pilot by channel', icon: Cpu, iconTone: 'bg-info/10 text-info' },
 { id: 'ai-playground', name: 'Playground', category: 'automation-ai', categoryName: 'Automation & AI', description: 'Test AI responses in an interactive sandbox', icon: Terminal, iconTone: 'bg-muted text-muted-foreground' },
 { id: 'ai-training', name: 'Knowledgebase', category: 'automation-ai', categoryName: 'Automation & AI', description: 'Upload and train AI on company documents', icon: BookOpen, iconTone: 'bg-primary/10 text-primary' },
 ]
 },
 {
 id: 'account-system',
 title: 'Account & System',
 icon: ShieldCheck,
 items: [
 { id: 'account-settings', name: 'Account Settings', category: 'account-system', categoryName: 'Account & System', description: 'Manage your account profile', icon: UserCog, iconTone: 'bg-muted text-muted-foreground' },
 { id: 'audit-logs', name: 'Audit Logs', category: 'account-system', categoryName: 'Account & System', description: 'Review system activity history', icon: ScrollText, iconTone: 'bg-info/10 text-info' },
 { id: 'billing', name: 'Billing', category: 'account-system', categoryName: 'Account & System', description: 'Manage subscriptions and invoices', icon: CreditCard, iconTone: 'bg-primary/10 text-primary' },
 { id: 'addons', name: 'Add-ons', category: 'account-system', categoryName: 'Account & System', description: 'Browse and activate add-on modules', icon: Store, iconTone: 'bg-tag-4 text-tag-4-foreground' },
 ]
 }
];

const allSettingsItems = computed(() => settingsGroups.flatMap(g => g.items));

const currentCategoryGroup = computed(() =>
 settingsGroups.find(g => g.id === activeCategory.value) ?? settingsGroups[0]
);

const activeItemMeta = computed(() =>
 allSettingsItems.value.find(item => item.id === activeTab.value)
);

function selectCategory(categoryId: string) {
 activeCategory.value = categoryId;
}

function backToHub() {
 activeTab.value = 'hub';
 router.push({ path: '/settings' });
}

function switchTab(tabId: string) {
 if (tabId === 'appointments') {
  router.push('/appointments/settings');
  return;
 }
 if (tabId === 'addons') {
  router.push('/addons');
  return;
 }
 const item = allSettingsItems.value.find(i => i.id === tabId);
 if (item) activeCategory.value = item.category;
 activeTab.value = tabId;
 router.push({ path: '/settings', query: tabId === 'hub' ? {} : { tab: tabId } });
}

watch(() => route.query.tab, (newTab) => {
 if (newTab && typeof newTab === 'string') {
  const resolved =
   newTab === 'permissions' ? 'agents'
   : newTab === 'macros' ? 'canned-responses'
   : newTab === 'search' ? 'hub'
   : newTab;
  activeTab.value = resolved;
  const item = allSettingsItems.value.find(i => i.id === resolved);
  if (item) activeCategory.value = item.category;
 } else {
  activeTab.value = 'hub';
 }
}, { immediate: true });

// Agent KPI state
const agentKpiSettings = ref({
 firstActionMinutes: 5,
 followUpMinutes: 15,
 idleEscalationMinutes: 60,
 dailyResolutionGoal: 25,
 businessHoursOnly: true,
});

// ═══════════════════ NEW TAB MOCK STATES ═══════════════════
// Account Settings
const workspaceName = ref('Content Team (Live-respond.io test)');
const inactivityTimeout = ref(10);
const timeZone = ref('(GMT+08:00) Asia/Kuala_Lumpur');
const weeklyRecapEnabled = ref(true);
const recapRecipients = ref(['Naima', 'Joshua Lim', 'Leon Lam', 'Content Team', 'Petrina Jo', 'Ryan Tan', 'Nabilah Salleh']);
const showAddRecipientInput = ref(false);
const newRecipientName = ref('');

function addRecipient() {
 if (newRecipientName.value.trim()) {
 recapRecipients.value.push(newRecipientName.value.trim());
 newRecipientName.value = '';
 showAddRecipientInput.value = false;
 addToast('Recipient Added', 'Weekly recap recipients updated.', 'success');
 }
}

function removeRecipient(name: string) {
 recapRecipients.value = recapRecipients.value.filter(r => r !== name);
 addToast('Recipient Removed', `${name} removed from recap list.`, 'warning');
}

// Canned Responses & Custom Attributes are handled by CannedResponsesTab.vue & CustomAttributesTab.vue via useWorkspaceSettingsStore

// SLA Policies
const slaPolicies = ref([
 { id: 1, priority: 'Urgent', firstResponse: '15 mins', resolveTime: '2 hours', escalation: 'Notify Squad Lead via WhatsApp & Slack', badgeColor: 'bg-destructive/10 text-destructive border-destructive/20' },
 { id: 2, priority: 'High', firstResponse: '1 hour', resolveTime: '8 hours', escalation: 'Auto-reassign to next available Senior Rep', badgeColor: 'bg-warning/10 text-warning border-warning/20' },
 { id: 3, priority: 'Normal', firstResponse: '4 hours', resolveTime: '24 hours', escalation: 'Flag in manager morning daily review', badgeColor: 'bg-info/10 text-info border-info/20' },
]);
const businessHoursDays = ref(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
const businessHoursStart = ref('09:00');
const businessHoursEnd = ref('18:00');

// Revenue Targets
const monthlyRevenueTarget = ref(250000);
const currentAchievedRevenue = ref(184500);
const agentQuotas = ref([
 { id: 1, agent: 'Sarah Tan', quota: 60000, closed: 52000, deals: 8, avatar: '/avatars/agent_1_female_hijab_teal.png' },
 { id: 2, agent: 'Alex Wong', quota: 50000, closed: 43500, deals: 6, avatar: '/avatars/agent_3_chinese_male_navy.png' },
 { id: 3, agent: 'Farah Azman', quota: 50000, closed: 38000, deals: 5, avatar: '/avatars/agent_2_malay_female_rose.png' },
 { id: 4, agent: 'Marcus Lee', quota: 45000, closed: 31000, deals: 4, avatar: '/avatars/agent_4_chinese_male_emerald.png' },
 { id: 5, agent: 'Priya Nair', quota: 45000, closed: 20000, deals: 3, avatar: '/avatars/agent_5_indian_female_purple.png' },
]);

// AI Behaviour
const aiPersonaName = ref('RakanSales Commercial Copilot');
const aiSystemInstructions = ref(`You are an expert consultative sales and support AI assistant for RakanSales. Always be helpful, concise, and professional. Proactively qualify inbound customer needs before proposing pricing.`);
const aiTone = ref('Professional & Consultative');
const maxDiscountAllowed = ref(15);
const escalateAngrySentiment = ref(true);
const bannedTopics = ref(['Internal server architecture', 'Unreleased roadmap dates', 'Competitor defamatory remarks']);

// AI Inboxes
const aiInboxConfigs = ref([
 { id: 1, name: 'Sales WhatsApp (+60 12-555 0001)', enabled: true, mode: 'Auto-Pilot (Direct Replies)', threshold: 85, icon: Smartphone, color: 'text-success bg-success/10' },
 { id: 2, name: 'Website Live Chat (rakansales.com)', enabled: true, mode: 'Copilot (Draft Suggestions Only)', threshold: 75, icon: MessageSquare, color: 'text-tag-1-foreground bg-tag-1' },
 { id: 3, name: 'Support Email (support@rakansales.com)', enabled: false, mode: 'Disabled', threshold: 90, icon: Mail, color: 'text-info bg-info/10' },
]);

// AI Playground
const playgroundQuery = ref('');
const isPlaygroundThinking = ref(false);
const playgroundMessages = ref([
 { id: 1, role: 'user', text: 'What is your enterprise package pricing and SLA commitment?' },
 { id: 2, role: 'assistant', text: 'Our Enterprise package starts at RM 2,499/month for up to 50 seats. It includes a 15-minute guaranteed first-response SLA, dedicated senior account manager, and custom webhook integrations.', citations: ['2026_Pricing_Guide.pdf (Page 3)', 'Company_SOPs.docx (Section 4.2)'], latency: '420ms', confidence: 98 }
]);

function sendPlaygroundMessage() {
 if (!playgroundQuery.value.trim() || isPlaygroundThinking.value) return;
 const q = playgroundQuery.value.trim();
 playgroundMessages.value.push({ id: Date.now(), role: 'user', text: q });
 playgroundQuery.value = '';
 isPlaygroundThinking.value = true;
 setTimeout(() => {
 isPlaygroundThinking.value = false;
 playgroundMessages.value.push({
 id: Date.now() + 1,
 role: 'assistant',
 text: `Based on your Knowledgebase documents, RakanSales supports multi-channel assignment with round-robin priority and real-time webhook sync for "${q.slice(0, 30)}...".`,
 citations: ['2026_Pricing_Guide.pdf', 'Employee_Handbook.docx'],
 latency: '380ms',
 confidence: 96
 });
 }, 900);
}

// Integrations
const integrationsCatalog = ref([
 { id: 1, name: 'Shopify', desc: 'Sync customer orders, abandoned carts, and live product catalog.', connected: true, category: 'E-Commerce', iconBg: 'bg-primary/10 text-primary' },
 { id: 2, name: 'HubSpot CRM', desc: 'Two-way sync for deal pipelines, stages, and customer contacts.', connected: true, category: 'CRM', iconBg: 'bg-tag-3 text-tag-3-foreground' },
 { id: 3, name: 'Stripe Payments', desc: 'Generate secure payment links in chat and track invoice payments.', connected: true, category: 'Payments', iconBg: 'bg-tag-1 text-tag-1-foreground' },
 { id: 4, name: 'Google Calendar', desc: 'Auto-schedule product demos and booking meeting slots.', connected: false, category: 'Productivity', iconBg: 'bg-info/15 text-info' },
 { id: 5, name: 'WooCommerce', desc: 'Real-time order notifications and customer inquiry lookup.', connected: false, category: 'E-Commerce', iconBg: 'bg-tag-1 text-tag-1-foreground' },
 { id: 6, name: 'Zapier', desc: 'Connect RakanSales to over 5,000+ third-party business apps.', connected: false, category: 'Automation', iconBg: 'bg-warning/15 text-warning' },
]);

// Webhooks
const webhooksList = ref([
 { id: 1, name: 'ERP Inbound Sync', url: 'https://api.internal-erp.com/v1/rakansales-events', secret: 'whsec_89df2...a19', events: ['conversation.created', 'deal.won'], active: true, successRate: '99.8%' },
 { id: 2, name: 'Slack Alerts Bot', url: 'https://hooks.slack.com/services/T00/B00/XXXX', secret: 'whsec_410bb...e32', events: ['lead.vip_created', 'sla.breached'], active: true, successRate: '100%' }
]);

// Marketplace
const marketplaceApps = ref([
 { id: 1, name: 'WhatsApp Broadcast Pro', desc: 'High-volume segmented campaign sender with opt-out handling.', installed: true, rating: '4.9', author: 'VeecoTech Official' },
 { id: 2, name: 'AI Sentiment Classifier', desc: 'Real-time tone & urgency detector with automatic supervisor alerts.', installed: false, rating: '4.8', author: 'RakanLabs' },
 { id: 3, name: 'Commission Calculator', desc: 'Auto-calculate monthly agent commissions based on closed deals.', installed: false, rating: '4.7', author: 'SalesMetrics' },
 { id: 4, name: 'Multi-Currency Live Rate', desc: 'Automatic quotation conversions in USD, SGD, and MYR.', installed: false, rating: '4.9', author: 'FinSync' },
]);

// Audit Logs
const auditLogs = ref([
 { id: 1, user: 'Sarah Tan', action: 'Exported customer data', details: 'Exported 420 contact records to CSV', time: '12 mins ago', ip: '175.143.12.88', status: 'Success' },
 { id: 2, user: 'Alex Wong', action: 'Modified SLA Policy', details: 'Updated Urgent first-response target from 30m to 15m', time: '1 hour ago', ip: '115.164.55.21', status: 'Success' },
 { id: 3, user: 'System Bot', action: 'Refreshed WhatsApp Session', details: 'Multi-device QR session handshake verified', time: '3 hours ago', ip: '10.0.4.12', status: 'Success' },
 { id: 4, user: 'Sarah Tan', action: 'Promoted Agent Role', details: 'Promoted Marcus Lee to Senior Sales Rep', time: 'Yesterday', ip: '175.143.12.88', status: 'Success' },
 { id: 5, user: 'Farah Azman', action: 'Created Canned Response', details: 'Added new macro shortcut "/meeting"', time: '2 days ago', ip: '60.50.12.99', status: 'Success' },
]);

// Billing
const billingPlan = ref({
 name: 'RakanSales Growth Suite',
 price: 'RM 499',
 billingCycle: 'monthly',
 activeSeats: 12,
 totalSeats: 20,
 renewalDate: 'Oct 01, 2026',
 card: 'Visa ending in 4242',
 cardExp: '12/28'
});
const billingInvoices = ref([
 { id: 'INV-2026-009', date: 'Sep 01, 2026', amount: 'RM 499.00', status: 'Paid' },
 { id: 'INV-2026-008', date: 'Aug 01, 2026', amount: 'RM 499.00', status: 'Paid' },
 { id: 'INV-2026-007', date: 'Jul 01, 2026', amount: 'RM 499.00', status: 'Paid' },
]);

// ═══════════════════ INBOXES MODULE ═══════════════════
// Handled by src/components/settings/inboxes/InboxesTab.vue + src/stores/inboxes.ts

// ═══════════════════ TAB 3: LABELS ═══════════════════
// Handled by src/components/settings/LabelsTab.vue + src/stores/workspaceSettings.ts

// ═══════════════════ TAB 4: AUTOMATION & MACROS ═══════════════════
// Handled by AutomationTab.vue component

// ═══════════════════ TAB 5: USER PERMISSIONS (WITH REAL AVATARS) ═══════════════════
interface UserPermission { name: string; desc: string; category: string; value: boolean; }
interface WorkspaceUser { id: number; name: string; role: string; avatarBg: string; avatar: string; online: boolean; lastSeen: string; active: boolean; dealCount: number; convCount: number; permissions: UserPermission[]; }

const permCategories = [
 { name: 'CRM Access' },
 { name: 'AI & Training' },
 { name: 'Billing & Admin' },
 { name: 'Channels' },
 { name: 'Reporting' },
];

function makeDefaultPerms(isAdmin: boolean): UserPermission[] {
 return [
 { name: 'View All Deals', desc: 'Access to full deal pipeline across all users.', category: 'CRM Access', value: isAdmin },
 { name: 'Edit Deals', desc: 'Can create, update, and delete deals.', category: 'CRM Access', value: isAdmin },
 { name: 'Bulk Export Contacts', desc: 'Export full contact list as CSV/Excel.', category: 'CRM Access', value: isAdmin },
 { name: 'AI Model Training', desc: 'Upload docs and trigger AI re-training.', category: 'AI & Training', value: isAdmin },
 { name: 'AI Feature Config', desc: 'Configure AI-powered replies and campaigns.', category: 'AI & Training', value: isAdmin },
 { name: 'Billing Controls', desc: 'Modify subscription plan and seat count.', category: 'Billing & Admin', value: isAdmin },
 { name: 'Workspace Settings', desc: 'Access and modify workspace configuration.', category: 'Billing & Admin', value: isAdmin },
 { name: 'Invite Users', desc: 'Send invitations to new team members.', category: 'Billing & Admin', value: isAdmin },
 { name: 'Add Inbox Channels', desc: 'Connect new email, WhatsApp, or chat channels.', category: 'Channels', value: true },
 { name: 'Configure Routing', desc: 'Set up inbox routing rules and assignments.', category: 'Channels', value: isAdmin },
 { name: 'View Analytics', desc: 'Access workspace-level performance reports.', category: 'Reporting', value: true },
 { name: 'Export Reports', desc: 'Download analytics data and MRR reports.', category: 'Reporting', value: isAdmin },
 ];
}

const workspaceUsers = ref<WorkspaceUser[]>([
 { id: 1, name: 'Justin', role: 'Workspace Admin', avatarBg: 'bg-primary/20 text-primary', avatar: '/avatars/agent_14_chinese_male_skyblue.png', online: true, lastSeen: '', active: true, dealCount: 12, convCount: 87, permissions: makeDefaultPerms(true) },
 { id: 2, name: 'Sarah', role: 'Senior Sales Rep', avatarBg: 'bg-tag-3 text-tag-3-foreground', avatar: '/avatars/agent_18_malay_female_hijab_rose.png', online: true, lastSeen: '', active: true, dealCount: 34, convCount: 142, permissions: [
 ...makeDefaultPerms(false).map(p => p.name === 'View All Deals' || p.name === 'Edit Deals' || p.name === 'View Analytics' || p.name === 'Add Inbox Channels' ? { ...p, value: true } : p)
 ]},
 { id: 3, name: 'David', role: 'Sales Rep', avatarBg: 'bg-info/15 text-info', avatar: '/avatars/agent_12_indian_male_lavender.png', online: false, lastSeen: '2h ago', active: true, dealCount: 18, convCount: 64, permissions: [
 ...makeDefaultPerms(false).map(p => p.name === 'View Analytics' || p.name === 'Add Inbox Channels' ? { ...p, value: true } : p)
 ]},
 { id: 4, name: 'Emma', role: 'Junior Rep', avatarBg: 'bg-warning/15 text-warning', avatar: '/avatars/agent_11_chinese_female_mint.png', online: false, lastSeen: 'Yesterday', active: true, dealCount: 7, convCount: 23, permissions: makeDefaultPerms(false) },
]);

interface WorkspaceTeam {
 id: number;
 name: string;
 description: string;
 iconName: string;
 color: 'emerald' | 'blue' | 'violet' | 'amber' | 'rose';
 members: number[];
 channels: string[];
 routingStrategy: 'round-robin' | 'least-busy' | 'broadcast';
}

const workspaceRoles = ref<any[]>([
 { name: 'Workspace Admin', colorBg: 'bg-primary/10', colorText: 'text-primary', description: 'Full administrative access to settings, billing, team setup, and reporting.', permissions: makeDefaultPerms(true) },
 { name: 'Senior Sales Rep', colorBg: 'bg-tag-3', colorText: 'text-tag-3-foreground', description: 'Access to deals, CRM controls, analytics reports, and channel configurations.', permissions: [
 ...makeDefaultPerms(false).map(p => p.name === 'View All Deals' || p.name === 'Edit Deals' || p.name === 'View Analytics' || p.name === 'Add Inbox Channels' ? { ...p, value: true } : p)
 ]},
 { name: 'Sales Rep', colorBg: 'bg-info/15', colorText: 'text-info', description: 'Standard sales rep access to deals, contacts, and messaging inboxes.', permissions: [
 ...makeDefaultPerms(false).map(p => p.name === 'View Analytics' || p.name === 'Add Inbox Channels' ? { ...p, value: true } : p)
 ]},
 { name: 'Junior Rep', colorBg: 'bg-warning/15', colorText: 'text-warning', description: 'Basic workspace access for ticket response, lead capture, and read-only reports.', permissions: makeDefaultPerms(false) },
]);

const workspaceTeams = ref<WorkspaceTeam[]>([
 {
 id: 1,
 name: 'Sales Team',
 description: 'Handles general inbound inquiries, WhatsApp follow-ups, and active deals.',
 iconName: 'MessageSquare',
 color: 'emerald',
 members: [1, 2, 3], // Justin, Sarah, David
 channels: ['Website Live Chat', 'Sales WhatsApp'],
 routingStrategy: 'round-robin',
 },
 {
 id: 2,
 name: 'Support Team',
 description: 'Resolves technical requests, billing issues, and support SLAs.',
 iconName: 'Inbox',
 color: 'blue',
 members: [1, 4], // Justin, Emma
 channels: ['Support Email'],
 routingStrategy: 'least-busy',
 },
 {
 id: 3,
 name: 'Enterprise Team',
 description: 'Exclusive team for VIP pricing, SLA compliance, and high-value partnerships.',
 iconName: 'Shield',
 color: 'violet',
 members: [2, 3], // Sarah, David
 channels: [],
 routingStrategy: 'broadcast',
 },
]);

// ═══════════════════ TAB 6: WEB FORMS ═══════════════════
interface FormField { label: string; type: string; required: boolean; }
interface FormSubmission { id: number; name: string; email: string; date: string; }
interface WebForm { id: number; name: string; desc: string; active: boolean; fields: FormField[]; leadsCount: number; convRate: number; submissions: FormSubmission[]; }

const activeWebforms = ref<WebForm[]>([
 {
 id: 1, name: 'General Lead Capture', desc: 'Main site inquiry form', active: true,
 fields: [
 { label: 'Full Name', type: 'Text', required: true },
 { label: 'Email', type: 'Email', required: true },
 { label: 'Company Name', type: 'Text', required: false },
 { label: 'How did you hear?', type: 'Dropdown', required: false },
 ],
 leadsCount: 142, convRate: 18,
 submissions: [
 { id: 1, name: 'James Torres', email: 'james@acmecorp.com', date: 'Jul 6, 09:12' },
 { id: 2, name: 'Priya Singh', email: 'priya@techstart.io', date: 'Jul 5, 14:30' },
 { id: 3, name: 'Leo Nguyen', email: 'leo@finbridge.co', date: 'Jul 4, 11:05' },
 ]
 },
 {
 id: 2, name: 'Newsletter Signup', desc: 'Email list opt-in widget', active: true,
 fields: [
 { label: 'Email Address', type: 'Email', required: true },
 { label: 'First Name', type: 'Text', required: false },
 ],
 leadsCount: 356, convRate: 42,
 submissions: [
 { id: 4, name: 'Clara Webb', email: 'clara@growthco.com', date: 'Jul 6, 08:45' },
 { id: 5, name: 'Marcus Hill', email: 'marcus@b2bgroup.io', date: 'Jul 5, 16:20' },
 ]
 },
 {
 id: 3, name: 'Trade Show Demo Request', desc: 'Event-specific capture form', active: false,
 fields: [
 { label: 'Name', type: 'Text', required: true },
 { label: 'Business Email', type: 'Email', required: true },
 { label: 'Company Size', type: 'Dropdown', required: true },
 { label: 'Preferred Time Slot', type: 'Dropdown', required: true },
 ],
 leadsCount: 28, convRate: 65,
 submissions: [
 { id: 6, name: 'Sofia Reyes', email: 'sofia@innovation.co', date: 'Jun 30, 11:00' },
 ]
 },
 {
 id: 4, name: 'Enterprise Pricing Request', desc: 'Detailed corporate pricing inquiry', active: true,
 fields: [
 { label: 'Full Name', type: 'Text', required: true },
 { label: 'Work Email', type: 'Email', required: true },
 { label: 'Company Size', type: 'Dropdown', required: true },
 { label: 'Budget Range', type: 'Dropdown', required: true },
 { label: 'Message Details', type: 'Text', required: false },
 ],
 leadsCount: 89, convRate: 24,
 submissions: [
 { id: 7, name: 'Ethan Hunt', email: 'ethan@impossible.org', date: 'Jul 6, 12:40' },
 { id: 8, name: 'Diana Prince', email: 'diana@themyscira.gov', date: 'Jul 5, 09:15' },
 ]
 },
 {
 id: 5, name: 'Partner Program Application', desc: 'Affiliate and reseller signup form', active: true,
 fields: [
 { label: 'Company Name', type: 'Text', required: true },
 { label: 'Contact Person', type: 'Text', required: true },
 { label: 'Contact Email', type: 'Email', required: true },
 { label: 'Partner Type', type: 'Dropdown', required: true },
 ],
 leadsCount: 45, convRate: 15,
 submissions: [
 { id: 9, name: 'Bruce Wayne', email: 'bruce@waynecorp.com', date: 'Jul 5, 23:50' },
 ]
 },
 {
 id: 6, name: 'Product Feedback Survey', desc: 'Beta tester insights and requests', active: true,
 fields: [
 { label: 'Rating (1-5)', type: 'Dropdown', required: true },
 { label: 'Primary Use Case', type: 'Text', required: true },
 { label: 'Email (Optional)', type: 'Email', required: false },
 ],
 leadsCount: 112, convRate: 38,
 submissions: [
 { id: 10, name: 'Clark Kent', email: 'clark@dailyplanet.com', date: 'Jul 6, 10:30' },
 ]
 },
]);

const formKpis = computed(() => [
 { label: 'Total Forms', value: activeWebforms.value.length, change: `${activeWebforms.value.filter(f => f.active).length} active`, positive: true },
 { label: 'Total Leads', value: activeWebforms.value.reduce((a, f) => a + f.leadsCount, 0), change: '+23 this week', positive: true },
 { label: 'Avg. Conversion', value: (activeWebforms.value.reduce((a, f) => a + f.convRate, 0) / activeWebforms.value.length).toFixed(1) + '%', change: '↑ 4.2% vs last month', positive: true },
 { label: 'AI-Generated', value: activeWebforms.value.filter(f => f.desc.includes('AI') || f.name.includes('Enterprise')).length, change: 'From training files', positive: true },
]);

const embedModal = ref({ show: false, formId: 0, formName: '' });
const showCreateFormModal = ref(false);
const newFormName = ref('');
const newFormDesc = ref('');
const newFormRedirect = ref('');
const newFormAgent = ref('Round Robin (All)');
let formIdCounter = 10;

function showFormEmbedCode(form: WebForm) {
 embedModal.value = { show: true, formId: form.id, formName: form.name };
}
function copyEmbedSnippet() {
 addToast('Code Copied', 'Form embed script copied to clipboard.', 'success');
 embedModal.value.show = false;
}

function createWebForm() {
 const newForm: WebForm = {
 id: ++formIdCounter, name: newFormName.value, desc: newFormDesc.value || 'Custom lead capture form',
 active: true, fields: [
 { label: 'Full Name', type: 'Text', required: true },
 { label: 'Email Address', type: 'Email', required: true },
 ],
 leadsCount: 0, convRate: 0, submissions: []
 };
 activeWebforms.value.push(newForm);
 showCreateFormModal.value = false;
 newFormName.value = ''; newFormDesc.value = ''; newFormRedirect.value = '';
 addToast('Form Created', `"${newForm.name}" is now ready.`, 'success');
}
function duplicateForm(form: WebForm) {
 const copy: WebForm = { ...form, id: ++formIdCounter, name: `${form.name} (Copy)`, leadsCount: 0, submissions: [], fields: form.fields.map(f => ({ ...f })) };
 activeWebforms.value.push(copy);
 addToast('Form Duplicated', `"${copy.name}" created successfully.`, 'success');
}
function removeWebform(id: number) {
 activeWebforms.value = activeWebforms.value.filter(f => f.id !== id);
 addToast('Form Deleted', 'Web form removed.', 'warning');
}
</script>

<style scoped>
.scrollbar-none::-webkit-scrollbar { display: none; }
.scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }

.custom-settings-scrollbar::-webkit-scrollbar {
 width: 4px;
}
.custom-settings-scrollbar::-webkit-scrollbar-track {
 background: transparent;
}
.custom-settings-scrollbar::-webkit-scrollbar-thumb {
  background: var(--border);
 border-radius: 4px;
}
.custom-settings-scrollbar::-webkit-scrollbar-thumb:hover {
  background: var(--muted-foreground);
}
</style>
