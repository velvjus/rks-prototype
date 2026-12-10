<template>
  <transition
    enter-active-class="transition ease-out duration-200"
    enter-from-class="opacity-0 -translate-x-4"
    enter-to-class="opacity-100 translate-x-0"
    leave-active-class="transition ease-in duration-150"
    leave-from-class="opacity-100 translate-x-0"
    leave-to-class="opacity-0 -translate-x-4"
  >
    <aside
      v-if="isOpen"
      class="absolute top-0 bottom-0 bg-sidebar border-r border-sidebar-border flex flex-col z-40 shadow-2xl transition-all duration-200"
      :class="ui.isSidebarCollapsed ? 'left-[58px]' : 'left-[210px]'"
      style="width: 220px"
    >
      <!-- Panel Header -->
      <div class="h-10 px-3 flex items-center justify-between border-b border-sidebar-border shrink-0">
        <h2 class="text-xs font-bold text-sidebar-foreground uppercase tracking-wider">{{ title }}</h2>
        <button
          @click="$emit('close')"
          class="p-1 text-rail-muted-foreground hover:text-sidebar-foreground rounded transition-colors"
          title="Close panel"
        >
          <Minus class="w-4 h-4" />
        </button>
      </div>

      <!-- Panel Content -->
      <div class="flex-1 overflow-y-auto p-1.5 custom-scrollbar">
        <div v-if="currentMenu" class="space-y-3.5">
          <div v-for="(group, groupName) in currentMenu.groups" :key="groupName" class="space-y-0.5">
            <!-- Group Header (if not default) -->
            <h3
              v-if="groupName !== 'Default'"
              class="px-2.5 py-1 text-[9px] font-bold text-rail-muted-foreground/70 uppercase tracking-widest flex items-center justify-between"
            >
              {{ groupName }}
              <span v-if="group.badge" class="bg-sidebar-accent text-rail-muted-foreground px-1.5 py-0.5 rounded text-[8px]">
                {{ group.badge }}
              </span>
            </h3>

            <!-- Group Items -->
            <button
              v-for="item in group.items"
              :key="item.label"
              @click="handleItemClick(item)"
              class="w-full flex items-center px-2.5 py-1 text-[13px] rounded-md transition-colors group text-left cursor-pointer"
              :class="[
                item.route && route.path === item.route
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-rail-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                item.undesigned ? 'opacity-80' : ''
              ]"
            >
              <component
                v-if="item.icon"
                :is="item.icon"
                :class="[
                  'w-[15px] h-[15px] mr-1.5 shrink-0',
                  item.route && route.path === item.route ? 'text-primary' : 'text-rail-muted-foreground group-hover:text-sidebar-accent-foreground'
                ]"
              />
              <span class="flex-1 truncate">{{ item.label }}</span>
              <span v-if="item.badge" class="ml-2 bg-sidebar-accent text-rail-muted-foreground px-1.5 py-0.5 rounded text-[8px]">
                {{ item.badge }}
              </span>
            </button>
          </div>
        </div>

        <!-- No content state -->
        <div v-else class="p-4 text-rail-muted-foreground text-sm italic">
          No submenu configuration for {{ title }}.
        </div>
      </div>
    </aside>
  </transition>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUIStore } from '@/stores/ui';
import { usePartnerStore } from '@/stores/partner';
import {
  Minus, Mail, MessageSquare, Instagram, Globe,
  Calendar, Layout, Clock, Settings as SettingsIcon,
  BarChart2, PieChart, User, Users, Inbox, Tag, Bot,
  Megaphone, Plus, Cpu,
  Book, Grid, LayoutGrid,
  Briefcase, CreditCard, Contact, Shield, MessageSquareQuote, FileText, Terminal, Zap, Clipboard, History,
  Scan, UserCheck, Sparkles, Award, UserPlus, Coins, HandCoins, Banknote, Bookmark, Package,
} from 'lucide-vue-next';

const ui = useUIStore();
const partnerStore = usePartnerStore();
const router = useRouter();
const route = useRoute();

const props = defineProps<{
  isOpen: boolean;
  title?: string;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

interface MenuItem {
  label: string;
  icon?: Component;
  badge?: string;
  route?: string;
  undesigned?: boolean;
}

interface MenuGroup {
  badge?: string;
  items: MenuItem[];
}

interface MenuConfig {
  groups: Record<string, MenuGroup>;
}

const menuConfigs: Record<string, MenuConfig> = {
  'Web Forms': {
    groups: {
      'Default': {
        items: [
          { label: 'All Web Forms', icon: FileText, route: '/web-forms' },
          { label: 'Form Templates', icon: Layout, route: '/web-forms/templates' },
          { label: 'Form Submissions', icon: Inbox, route: '/web-forms/submissions' },
        ],
      },
    },
  },
  'Contacts': {
    groups: {
      'Default': {
        items: [
          { label: 'All Contacts', icon: UserCheck, route: '/contacts' },
          { label: 'Scan Name Card Simulation', icon: Scan, route: '/contacts/scan-namecard' },
        ],
      },
    },
  },
  'Conversations': {
    groups: {
      'Default': {
        items: [
          { label: 'All Conversations', route: '/omnichannel' },
          { label: 'Assigned to Me' },
          { label: 'Unassigned' },
          { label: 'Mentions' },
        ],
      },
      'Channels': {
        badge: '23',
        items: [
          { label: 'Support Email', icon: Mail },
          { label: 'WhatsApp Business', icon: MessageSquare },
          { label: 'Instagram Direct', icon: Instagram },
          { label: 'Website Chat', icon: Globe },
        ],
      },
    },
  },
  'Appointments': {
    groups: {
      'Default': {
        items: [
          { label: 'Calendar', icon: Calendar, route: '/appointments/calendar' },
          { label: 'Booking Pages', icon: Layout, route: '/appointments/booking-pages' },
          { label: 'AI Booking Sim', icon: Bot, route: '/appointments/booking-simulation' },
          { label: 'Availability', icon: Clock },
          { label: 'Settings', icon: SettingsIcon, route: '/appointments/settings' },
        ],
      },
    },
  },
  'Reports': {
    groups: {
      'Default': {
        items: [
          { label: 'Overview', icon: BarChart2 },
          { label: 'Sales', icon: PieChart },
          { label: 'Conversations', icon: MessageSquare },
          { label: 'Tickets', icon: Inbox },
          { label: 'Campaigns', icon: Megaphone },
          { label: 'Agents', icon: User },
          { label: 'Teams', icon: Users },
          { label: 'Inboxes', icon: Inbox },
          { label: 'Labels', icon: Tag },
          { label: 'SLA', icon: Clock },
          { label: 'CSAT', icon: MessageSquareQuote },
          { label: 'Bots', icon: Bot },
        ],
      },
    },
  },
  'Campaigns': {
    groups: {
      'Overview': {
        items: [{ label: 'All Campaigns', icon: Megaphone, route: '/campaigns' }],
      },
      'Create': {
        items: [
          { label: 'New WhatsApp Campaign', icon: Plus, route: '/campaigns?create=whatsapp' },
          { label: 'New Email Campaign', icon: Plus, route: '/campaigns?create=email' },
        ],
      },
      'Messaging': {
        items: [
          { label: 'Live Chat', icon: MessageSquare },
          { label: 'WhatsApp', icon: MessageSquare, route: '/campaigns?channel=whatsapp' },
          { label: 'SMS', icon: MessageSquare },
        ],
      },
      'Email': {
        items: [
          { label: 'Email Campaigns', icon: Mail, route: '/campaigns?channel=email' },
          { label: 'Email Templates', icon: FileText },
          { label: 'Email Providers', icon: Globe },
        ],
      },
      'Artificial Intelligence': {
        items: [
          { label: 'AI Campaigns', icon: Cpu },
          { label: 'Create AI Campaign', icon: Plus },
        ],
      },
    },
  },
  'Help Center': {
    groups: {
      'Default': {
        items: [
          { label: 'Articles', icon: Book },
          { label: 'Categories', icon: Grid },
          { label: 'Locales', icon: Globe },
          { label: 'Help Center Settings', icon: SettingsIcon },
        ],
      },
    },
  },
  'Hidden': {
    groups: {
      'Default': {
        items: [
          { label: 'AI Assistants', icon: Bot, route: '/settings/ai-assistants', badge: 'New' },
          { label: 'Setup Wizard', icon: Sparkles, route: '/setup-wizard', badge: 'Wizard' },
          { label: 'Partner Registration', icon: Award, route: '/partner/register', badge: 'New' },
          { label: 'Onboarding Wizard v2', icon: Sparkles, route: '/onboarding-v2', badge: 'v2' },
          { label: 'Onboarding Wizard v1', icon: Sparkles, route: '/onboarding-v1', badge: 'v1' },
          { label: 'Auth & Signup Flow', icon: UserCheck, route: '/auth', badge: 'New' },
          { label: 'Design System', icon: LayoutGrid, route: '/design-system' },
          { label: 'Guidelines', icon: FileText, route: '/guidelines' },
        ],
      },
    },
  },
  'hidden': {
    groups: {
      'Default': {
        items: [
          { label: 'AI Assistants', icon: Bot, route: '/settings/ai-assistants', badge: 'New' },
          { label: 'Setup Wizard', icon: Sparkles, route: '/setup-wizard', badge: 'Wizard' },
          { label: 'Partner Registration', icon: Award, route: '/partner/register', badge: 'New' },
          { label: 'Onboarding Wizard v2', icon: Sparkles, route: '/onboarding-v2', badge: 'v2' },
          { label: 'Onboarding Wizard v1', icon: Sparkles, route: '/onboarding-v1', badge: 'v1' },
          { label: 'Auth & Signup Flow', icon: UserCheck, route: '/auth', badge: 'New' },
          { label: 'Design System', icon: LayoutGrid, route: '/design-system' },
          { label: 'Guidelines', icon: FileText, route: '/guidelines' },
        ],
      },
    },
  },
  'Settings': {
    groups: {
      'AI Assistant': {
        items: [
          { label: 'AI Assistants', icon: Bot, route: '/settings/ai-assistants', badge: 'New' },
          { label: 'AI Behaviour', icon: SettingsIcon, route: '/settings?tab=ai-behaviour' },
          { label: 'AI Inboxes', icon: Cpu, route: '/settings?tab=ai-inboxes' },
          { label: 'Playground', icon: Terminal, route: '/settings?tab=ai-playground' },
          { label: 'Knowledgebase', icon: Book, route: '/settings?tab=ai-training' },
        ],
      },
      'Team & Workspace': {
        items: [
          { label: 'Inboxes', icon: Inbox, route: '/settings?tab=inboxes' },
          { label: 'Teams', icon: Users, route: '/settings?tab=teams' },
          { label: 'Agents', icon: User, route: '/settings?tab=agents' },
          { label: 'Roles', icon: Shield, route: '/settings?tab=roles' },
        ],
      },
    },
  },
  'Partners': {
    groups: {
      'Dashboard': {
        items: [
          { label: 'Overview', icon: LayoutGrid, route: '/partner/overview' },
          { label: 'Partner Program', icon: Bookmark, route: '/partner/program', badge: 'Upgrade' },
          { label: 'My Referral', icon: UserPlus, route: '/partner/referrals' },
        ],
      },
      'Finance': {
        items: [
          { label: 'Commissions', icon: HandCoins, route: '/partner/commissions' },
          { label: 'Withdrawal', icon: Banknote, route: '/partner/withdrawal' },
        ],
      },
      'Resources': {
        items: [
          { label: 'Partner Kit', icon: Package, route: '/partner/kit', badge: 'New' },
        ],
      },
    },
  },
  'partners': {
    groups: {
      'Dashboard': {
        items: [
          { label: 'Overview', icon: LayoutGrid, route: '/partner/overview' },
          { label: 'Partner Program', icon: Bookmark, route: '/partner/program', badge: 'Upgrade' },
          { label: 'My Referral', icon: UserPlus, route: '/partner/referrals' },
        ],
      },
      'Finance': {
        items: [
          { label: 'Commissions', icon: HandCoins, route: '/partner/commissions' },
          { label: 'Withdrawal', icon: Banknote, route: '/partner/withdrawal' },
        ],
      },
      'Resources': {
        items: [
          { label: 'Partner Kit', icon: Package, route: '/partner/kit', badge: 'New' },
        ],
      },
    },
  },
};

function handleItemClick(item: MenuItem) {
  if (item.route) {
    if (item.route.startsWith('/partner')) {
      ui.setActiveParent('Partners', false);
    } else if (item.route.startsWith('/campaigns')) {
      ui.setActiveParent('Campaigns', false);
    } else {
      ui.setActiveParent(item.label, false);
    }
    router.push(item.route);
    ui.closeSecondaryPanel();
  }
}

const currentMenu = computed<MenuConfig | null>(() => {
  if (!props.title) return null;
  
  if (props.title.toLowerCase() === 'partners') {
    const isSales = partnerStore.activeTrack === 'sales';
    return {
      groups: {
        'Dashboard': {
          items: [
            { label: 'Overview', icon: LayoutGrid, route: '/partner/overview' },
            { label: 'Partner Program', icon: Bookmark, route: '/partner/program', badge: isSales ? 'Tier 2' : 'Upgrade' },
            { 
              label: isSales ? 'Deal Pipeline' : 'My Referral', 
              icon: isSales ? Briefcase : UserPlus, 
              route: '/partner/referrals',
              badge: isSales ? `${partnerStore.activeDeals.length} Deals` : undefined
            },
          ],
        },
        'Finance': {
          items: [
            { label: 'Commissions', icon: HandCoins, route: '/partner/commissions', badge: isSales ? 'MRR' : undefined },
            { label: 'Withdrawal', icon: Banknote, route: '/partner/withdrawal' },
          ],
        },
        'Resources': {
          items: [
            { label: 'Partner Kit', icon: Package, route: '/partner/kit', badge: isSales ? 'B2B' : 'New' },
          ],
        },
      },
    } as MenuConfig;
  }

  return menuConfigs[props.title] ?? null;
});

</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: var(--sidebar-border);
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: var(--sidebar-accent);
}
</style>
